import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { BadRequestError, NotFoundError } from '../utils/errors';

const locationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

export const updateStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const { isOnline } = z.object({ isOnline: z.boolean() }).parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId },
    });

    if (!driver) {
      throw new NotFoundError('Driver profile not found');
    }

    const updatedDriver = await prisma.driver.update({
      where: { id: driver.id },
      data: { isOnline },
    });

    res.status(200).json({
      success: true,
      data: {
        driver: updatedDriver,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const { lat, lng } = locationSchema.parse(req.body);

    const driver = await prisma.driver.findUnique({
      where: { userId },
    });

    if (!driver) {
      throw new NotFoundError('Driver profile not found');
    }

    const updatedDriver = await prisma.driver.update({
      where: { id: driver.id },
      data: {
        currentLat: lat,
        currentLng: lng,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        driver: updatedDriver,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateBattery = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const { batteryLevel } = z.object({ batteryLevel: z.number().min(0).max(100) }).parse(req.body);

    const driver = await prisma.driver.findUnique({ where: { userId } });
    if (!driver) throw new NotFoundError('Driver profile not found');

    const updatedDriver = await prisma.driver.update({
      where: { id: driver.id },
      data: { batteryLevel }
    });

    res.status(200).json({
      success: true,
      data: { driver: updatedDriver }
    });
  } catch (error) {
    next(error);
  }
};

export const getNearbyDrivers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // In a real app, use PostGIS or Haversine formula to filter by radius.
    // For now, we return all online drivers.
    const drivers = await prisma.driver.findMany({
      where: { isOnline: true },
      include: {
        user: { select: { name: true, phone: true } },
        vehicle: true,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        drivers,
      },
    });
  } catch (error) {
    next(error);
  }
};
