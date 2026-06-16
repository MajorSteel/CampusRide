import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { BadRequestError, NotFoundError } from '../utils/errors';
import { RideStatus } from '@prisma/client';

const ratingSchema = z.object({
  score: z.number().min(1).max(5),
  feedback: z.string().optional(),
});

export const rateRide = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: rideId } = req.params;
    const raterId = req.user!.id;
    const { score, feedback } = ratingSchema.parse(req.body);

    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    
    if (!ride) {
      throw new NotFoundError('Ride not found');
    }

    if (ride.status !== RideStatus.COMPLETED) {
      throw new BadRequestError('You can only rate completed rides');
    }

    // Determine the ratee (if rater is passenger, ratee is driver's user account, and vice versa)
    let rateeId = '';
    if (ride.passengerId === raterId) {
      if (!ride.driverId) throw new BadRequestError('No driver assigned to this ride');
      const driver = await prisma.driver.findUnique({ where: { id: ride.driverId } });
      if (!driver) throw new NotFoundError('Driver not found');
      rateeId = driver.userId;
    } else {
      // Driver is rating the passenger
      const driver = await prisma.driver.findUnique({ where: { userId: raterId } });
      if (!driver || driver.id !== ride.driverId) {
        throw new BadRequestError('You are not the driver for this ride');
      }
      rateeId = ride.passengerId;
    }

    const existingRating = await prisma.rating.findUnique({
      where: { rideId },
    });

    if (existingRating) {
      throw new BadRequestError('Ride has already been rated');
    }

    const rating = await prisma.rating.create({
      data: {
        rideId,
        raterId,
        rateeId,
        score,
        feedback,
      },
    });

    res.status(201).json({
      success: true,
      data: { rating },
    });
  } catch (error) {
    next(error);
  }
};
