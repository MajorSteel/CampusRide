import { Server, Socket } from 'socket.io';
import prisma from '../../utils/prisma';
import { connectedUsers } from '../index';
import { RideStatus, ReputationTier } from '@prisma/client';

export const registerRideHandlers = (io: Server, socket: Socket) => {
  const user = (socket as any).user;

  // Passenger joins ride specific room
  socket.on('ride:join_room', (data: { rideId: string }) => {
    socket.join(`ride:${data.rideId}`);
    console.log(`[Socket] User ${user.id} joined room ride:${data.rideId}`);
  });

  // Smart Auto-Dispatch Engine Call
  socket.on('ride:request_dispatch', async (data: { rideId: string }) => {
    try {
      const ride = await prisma.ride.findUnique({ where: { id: data.rideId } });
      if (!ride || ride.status !== RideStatus.REQUESTED) return;

      // 1. Fetch all online drivers
      const onlineDrivers = await prisma.driver.findMany({
        where: { isOnline: true },
        include: { user: true, vehicle: true }
      });

      if (onlineDrivers.length === 0) {
        io.to(`user:${user.id}`).emit('ride:dispatch_failed', { message: 'No drivers available at the moment' });
        return;
      }

      // 2. Score and Sort Drivers
      // Scoring weights: Distance (lower is better), Battery (>20 is good), Reputation (Gold > Silver > Bronze)
      const scoredDrivers = onlineDrivers.map(driver => {
        let score = 100;
        
        // Mock distance calculation (in a real app, use Haversine based on driver.currentLat/Lng and ride.pickupLat/Lng)
        // For simulation, randomize a small distance penalty
        const mockDistance = Math.random() * 5; // 0 to 5 km
        score -= mockDistance * 10;

        // Battery logic
        if (driver.batteryLevel < 20) score -= 50;
        
        // Reputation logic
        if (driver.reputationTier === ReputationTier.GOLD) score += 20;
        else if (driver.reputationTier === ReputationTier.SILVER) score += 10;

        // Workload/Pooling logic
        if (driver.currentWorkload >= (driver.vehicle?.capacity || 4)) {
          score -= 1000; // Unassignable if full
        } else if (ride.isPooled && driver.currentWorkload > 0) {
          score += 15; // Favor drivers already doing pooled rides to group them
        }

        // Acceptance rate
        score += (driver.acceptanceRate / 10);

        return { driver, score };
      });

      scoredDrivers.sort((a, b) => b.score - a.score);
      const bestDriver = scoredDrivers[0]?.driver;

      if (!bestDriver || scoredDrivers[0].score < -500) {
        io.to(`user:${user.id}`).emit('ride:dispatch_failed', { message: 'All drivers are currently full or unable to accept rides.' });
        return;
      }

      // 3. Dispatch to best driver
      const driverConnection = connectedUsers.get(bestDriver.userId);
      if (driverConnection) {
        // We do not immediately assign. We emit an assignment offer to the driver.
        io.to(driverConnection.socketId).emit('driver:ride_offer', {
          rideId: ride.id,
          pickupLat: ride.pickupLat,
          pickupLng: ride.pickupLng,
          dropoffLat: ride.dropoffLat,
          dropoffLng: ride.dropoffLng,
          isEmergency: ride.isEmergency,
          isPooled: ride.isPooled,
          fare: ride.fare
        });

        // Notify passenger we are finding a driver
        io.to(`user:${user.id}`).emit('ride:dispatching', { message: 'Matching you with the best driver...' });
      }

      // Notify admin
      io.to('role:ADMIN').emit('admin:dispatch_attempt', { rideId: ride.id, targetDriverId: bestDriver.id });

    } catch (error) {
      console.error('[Socket Error - Dispatch]:', error);
    }
  });

  // SOS Trigger
  socket.on('ride:trigger_sos', async (data: { rideId: string, lat: number, lng: number }) => {
    try {
      // Broadcast SOS to Admin Control Center
      io.to('role:ADMIN').emit('admin:sos_alert', {
        rideId: data.rideId,
        passengerId: user.id,
        lat: data.lat,
        lng: data.lng,
        timestamp: new Date()
      });

      // Broadcast to nearby drivers (simplified to all online drivers here)
      io.to('role:DRIVER').emit('driver:sos_alert', {
        message: 'EMERGENCY: A passenger has triggered SOS nearby!',
        lat: data.lat,
        lng: data.lng
      });
      
    } catch (error) {
      console.error('[Socket Error - SOS]:', error);
    }
  });
};
