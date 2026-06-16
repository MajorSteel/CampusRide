import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import { registerDriverHandlers } from './handlers/driver.handler';
import { registerRideHandlers } from './handlers/ride.handler';
import { registerAdminHandlers } from './handlers/admin.handler';
import { Role } from '@prisma/client';

export let io: Server;

// In-memory state for tracking connected users (Replace with Redis in prod)
export const connectedUsers = new Map<string, { socketId: string; role: Role }>();

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*', // For development
      methods: ['GET', 'POST'],
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const payload = verifyToken(token);
      (socket as any).user = payload;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    console.log(`[Socket] User connected: ${user.id} (${user.role})`);

    // Add to connected users map
    connectedUsers.set(user.id, { socketId: socket.id, role: user.role });

    // Join role-based room
    socket.join(`role:${user.role}`);
    
    // Join personal room for direct messages
    socket.join(`user:${user.id}`);

    // Register handlers
    if (user.role === Role.DRIVER) {
      registerDriverHandlers(io, socket);
    } else if (user.role === Role.PASSENGER) {
      registerRideHandlers(io, socket);
    } else if (user.role === Role.ADMIN) {
      registerAdminHandlers(io, socket);
    }

    // Disconnect handling
    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${user.id}`);
      connectedUsers.delete(user.id);
      
      // If driver, we could mark them offline in DB here if desired, 
      // but for reliability they should explicitly go offline.
    });
  });
};
