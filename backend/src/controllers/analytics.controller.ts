import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

export const getDemandPrediction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 3. AI Demand Prediction (Simulation)
    // In a real system, this would call an ML microservice (Prophet/XGBoost).
    // Here we simulate the prediction logic for the Hackathon Demo based on current active rides.
    
    // Hardcoded Zones for IIT Roorkee
    const zones = ['Library', 'Main Gate', 'Hostel Area', 'Lec-Tut Complex', 'Multi Activity Centre'];
    
    const predictions = zones.map(zone => {
      // Base demand simulation
      const currentDemand = Math.floor(Math.random() * 10);
      
      // Simulate XGBoost prediction logic (Trend + Random noise)
      let predictedDemand = Math.floor(currentDemand * 1.5) + Math.floor(Math.random() * 5);
      
      // If zone is Library, assume high demand due to exams
      if (zone === 'Library') predictedDemand += 8;

      return {
        location: zone,
        currentDemand,
        predictedDemand,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        predictions,
        model: 'XGBoost-lite (Simulated)'
      }
    });

  } catch (error) {
    next(error);
  }
};

export const getCampusEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await prisma.campusEvent.findMany({
      where: {
        endTime: { gte: new Date() }
      },
      orderBy: { startTime: 'asc' }
    });

    res.status(200).json({
      success: true,
      data: { events }
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminHeatmapData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 13. Real-Time Operations Control Center - Fetching Live Data
    const activeDrivers = await prisma.driver.findMany({
      where: { isOnline: true },
      select: { id: true, currentLat: true, currentLng: true, batteryLevel: true }
    });

    const activeRides = await prisma.ride.findMany({
      where: { status: { in: ['REQUESTED', 'ACCEPTED', 'IN_PROGRESS'] } },
      select: { id: true, pickupLat: true, pickupLng: true, status: true, isEmergency: true }
    });

    res.status(200).json({
      success: true,
      data: {
        heatmapPoints: activeRides.map(r => ({ lat: r.pickupLat, lng: r.pickupLng, weight: r.isEmergency ? 10 : 1 })),
        activeDrivers,
        activeRides,
        stats: {
          onlineDriversCount: activeDrivers.length,
          pendingRequestsCount: activeRides.filter(r => r.status === 'REQUESTED').length,
          activeRidesCount: activeRides.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
