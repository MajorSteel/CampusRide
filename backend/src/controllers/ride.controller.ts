import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { BadRequestError, NotFoundError, ForbiddenError } from '../utils/errors';
import { RideStatus, Role } from '@prisma/client';

const requestRideSchema = z.object({
  pickupLat: z.number(),
  pickupLng: z.number(),
  pickupAddress: z.string(),
  dropoffLat: z.number(),
  dropoffLng: z.number(),
  dropoffAddress: z.string(),
  isEmergency: z.boolean().optional().default(false),
  isPooled: z.boolean().optional().default(false),
});

export const requestRide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const passengerId = req.user!.id;
    const data = requestRideSchema.parse(req.body);

    const activeRide = await prisma.ride.findFirst({
      where: {
        passengerId,
        status: {
          in: [RideStatus.REQUESTED, RideStatus.ACCEPTED, RideStatus.IN_PROGRESS],
        },
      },
    });

    if (activeRide) {
      throw new BadRequestError('You already have an active ride');
    }

    // 10. Ride Queue Prediction Simulation
    // If not emergency, add 2-5 mins
    const estimatedWaitTime = data.isEmergency ? 60 : Math.floor(Math.random() * 300) + 120; // in seconds

    const ride = await prisma.$transaction(async (tx) => {
      const newRide = await tx.ride.create({
        data: {
          passengerId,
          ...data,
          status: RideStatus.REQUESTED,
          estimatedWaitTime,
        },
      });

      await tx.rideStatusHistory.create({
        data: {
          rideId: newRide.id,
          status: RideStatus.REQUESTED,
        },
      });

      // 14. SOS Safety Feature & 5. Emergency Ride Priority System
      if (data.isEmergency) {
        // In real-time (Phase 4), this triggers a broadcast to campus security and all drivers
        console.log(`[SOS ALERT] Emergency Ride Requested by Passenger ${passengerId}`);
      }

      return newRide;
    });

    res.status(201).json({
      success: true,
      data: { ride },
    });
  } catch (error) {
    next(error);
  }
};

export const getRide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const ride = await prisma.ride.findUnique({
      where: { id },
      include: {
        passenger: { select: { id: true, name: true, phone: true } },
        driver: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
            vehicle: true,
          },
        },
      },
    });

    if (!ride) {
      throw new NotFoundError('Ride not found');
    }

    res.status(200).json({
      success: true,
      data: { ride },
    });
  } catch (error) {
    next(error);
  }
};

export const acceptRide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const driver = await prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new ForbiddenError('Driver profile required');

    const ride = await prisma.ride.findUnique({ where: { id } });
    if (!ride) throw new NotFoundError('Ride not found');

    if (ride.status !== RideStatus.REQUESTED) {
      throw new BadRequestError('Ride is no longer available');
    }

    const activeDriverRidesCount = await prisma.ride.count({
      where: {
        driverId: driver.id,
        status: { in: [RideStatus.ACCEPTED, RideStatus.IN_PROGRESS] },
      },
    });

    // 4. Campus Shuttle Pooling Check
    // If pooling, allow up to 4 concurrent passengers (based on vehicle capacity)
    // If not pooling, strict 1 passenger limit
    if (!ride.isPooled && activeDriverRidesCount > 0) {
       throw new BadRequestError('You cannot accept non-pooled rides while busy');
    }

    if (ride.isPooled && activeDriverRidesCount >= 4) {
       throw new BadRequestError('Vehicle capacity reached for pooled rides');
    }

    const updatedRide = await prisma.$transaction(async (tx) => {
      const uRide = await tx.ride.update({
        where: { id },
        data: {
          driverId: driver.id,
          status: RideStatus.ACCEPTED,
        },
      });

      await tx.rideStatusHistory.create({
        data: { rideId: id, status: RideStatus.ACCEPTED },
      });

      await tx.driver.update({
        where: { id: driver.id },
        data: { currentWorkload: activeDriverRidesCount + 1 }
      });

      return uRide;
    });

    res.status(200).json({
      success: true,
      data: { ride: updatedRide },
    });
  } catch (error) {
    next(error);
  }
};

export const updateRideStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, distance } = z.object({ 
      status: z.nativeEnum(RideStatus),
      distance: z.number().optional() // received on completion
    }).parse(req.body);

    const ride = await prisma.ride.findUnique({ where: { id }, include: { driver: true } });
    if (!ride) throw new NotFoundError('Ride not found');

    let carbonSaved = null;

    const updatedRide = await prisma.$transaction(async (tx) => {
      let dataToUpdate: any = { status };

      if (status === RideStatus.COMPLETED && distance) {
        dataToUpdate.distance = distance;
        // 8. Campus Carbon Savings Calculation
        // Approx 0.12 kg CO2 saved per km compared to standard auto
        carbonSaved = distance * 0.12; 
        dataToUpdate.carbonSaved = carbonSaved;
      }

      const uRide = await tx.ride.update({
        where: { id },
        data: dataToUpdate,
      });

      await tx.rideStatusHistory.create({
        data: { rideId: id, status },
      });

      if ((status === RideStatus.COMPLETED || status === RideStatus.CANCELLED) && ride.driverId) {
        // Decrement workload
        await tx.driver.update({
          where: { id: ride.driverId },
          data: { currentWorkload: { decrement: 1 } }
        });
      }

      return uRide;
    });

    res.status(200).json({
      success: true,
      data: { ride: updatedRide },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelRide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const ride = await prisma.ride.findUnique({ where: { id } });
    if (!ride) throw new NotFoundError('Ride not found');

    if ([RideStatus.COMPLETED, RideStatus.CANCELLED].includes(ride.status)) {
      throw new BadRequestError('Ride cannot be cancelled');
    }

    const updatedRide = await prisma.$transaction(async (tx) => {
      const uRide = await tx.ride.update({
        where: { id },
        data: { status: RideStatus.CANCELLED },
      });

      await tx.rideStatusHistory.create({
        data: { rideId: id, status: RideStatus.CANCELLED },
      });

      if (ride.driverId) {
        await tx.driver.update({
          where: { id: ride.driverId },
          data: { currentWorkload: { decrement: 1 } }
        });
      }

      return uRide;
    });

    res.status(200).json({
      success: true,
      data: { ride: updatedRide },
    });
  } catch (error) {
    next(error);
  }
};
