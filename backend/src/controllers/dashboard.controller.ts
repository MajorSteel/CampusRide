import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { Role } from '@prisma/client';

export const getDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const role = req.user!.role;

    if (role === Role.DRIVER) {
      const driver = await prisma.driver.findUnique({ where: { userId } });
      if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

      const totalRides = await prisma.ride.count({ where: { driverId: driver.id, status: 'COMPLETED' } });
      const ratings = await prisma.rating.aggregate({
        where: { rateeId: userId },
        _avg: { score: true },
        _count: { score: true },
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const earningsToday = await prisma.ride.aggregate({
        where: {
          driverId: driver.id,
          status: 'COMPLETED',
          createdAt: { gte: today },
        },
        _sum: { fare: true },
      });

      return res.status(200).json({
        success: true,
        data: {
          totalRides,
          averageRating: ratings._avg.score || 0,
          totalRatings: ratings._count.score,
          earningsToday: earningsToday._sum.fare || 0,
        },
      });
    }

    // Passenger Dashboard
    const totalRides = await prisma.ride.count({ where: { passengerId: userId, status: 'COMPLETED' } });
    
    return res.status(200).json({
      success: true,
      data: {
        totalRides,
      },
    });

  } catch (error) {
    next(error);
  }
};
