import { Server, Socket } from 'socket.io';

export const registerAdminHandlers = (io: Server, socket: Socket) => {
  const user = (socket as any).user;

  console.log(`[Socket] Admin ${user.id} registered for Operations Control Center`);
  
  // Admins are already joined to 'role:ADMIN' in index.ts, which receives all heatmap and SOS broadcasts.
  // We can add specific admin commands here if needed.
};
