import { Server, Socket } from 'socket.io';
import prisma from '../../utils/prisma';

export const registerDriverHandlers = (io: Server, socket: Socket) => {
  const user = (socket as any).user;

  // 1. Driver Location Updates -> Broadcast to Admins & Active Ride Passengers
  socket.on('driver:location_update', async (data: { lat: number; lng: number; heading?: number }) => {
    try {
      // Find driver profile
      const driver = await prisma.driver.findUnique({ where: { userId: user.id } });
      if (!driver) return;

      // Update DB (can be throttled in production to save DB writes)
      await prisma.driver.update({
        where: { id: driver.id },
        data: { currentLat: data.lat, currentLng: data.lng }
      });

      // Broadcast to Admin Heatmap Room
      io.to('role:ADMIN').emit('admin:driver_location_update', {
        driverId: driver.id,
        lat: data.lat,
        lng: data.lng
      });

      // Find active rides for this driver to broadcast to specific passengers
      const activeRides = await prisma.ride.findMany({
        where: {
          driverId: driver.id,
          status: { in: ['ACCEPTED', 'IN_PROGRESS'] }
        }
      });

      activeRides.forEach(ride => {
        io.to(`ride:${ride.id}`).emit('ride:driver_location', {
          lat: data.lat,
          lng: data.lng,
          heading: data.heading
        });
      });

    } catch (error) {
      console.error('[Socket Error - Location Update]:', error);
    }
  });

  // 2. Battery Status Update -> Admin & Dispatch Engine awareness
  socket.on('driver:battery_update', async (data: { batteryLevel: number }) => {
    try {
      const driver = await prisma.driver.findUnique({ where: { userId: user.id } });
      if (!driver) return;

      await prisma.driver.update({
        where: { id: driver.id },
        data: { batteryLevel: data.batteryLevel }
      });
      
      // Emit to Admin
      io.to('role:ADMIN').emit('admin:driver_battery_update', {
        driverId: driver.id,
        batteryLevel: data.batteryLevel
      });
    } catch (error) {
      console.error('[Socket Error - Battery Update]:', error);
    }
  });

  // 3. Driver Status Update (Online/Offline)
  socket.on('driver:status_update', async (data: { isOnline: boolean }) => {
    try {
      const driver = await prisma.driver.findUnique({ where: { userId: user.id } });
      if (!driver) return;

      await prisma.driver.update({
        where: { id: driver.id },
        data: { isOnline: data.isOnline }
      });

      io.to('role:ADMIN').emit('admin:driver_status_update', {
        driverId: driver.id,
        isOnline: data.isOnline
      });
    } catch (error) {
      console.error('[Socket Error - Status Update]:', error);
    }
  });
};
