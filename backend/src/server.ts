import http from 'http';
import app from './app';
import { env } from './config/env';
import { initSocket } from './sockets';

const server = http.createServer(app);

initSocket(server);

const PORT = env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`[Server] running in ${env.NODE_ENV} mode on port ${PORT}`);
});
