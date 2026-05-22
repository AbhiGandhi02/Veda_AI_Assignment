import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { isOriginAllowed } from '../config/cors';

let io: SocketIOServer;

export function initSocketIO(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: (origin, cb) => {
        if (isOriginAllowed(origin)) cb(null, true);
        else cb(new Error(`CORS: origin "${origin}" not allowed`));
      },
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Client subscribes to updates for a specific assignment
    socket.on('subscribe', (assignmentId: string) => {
      socket.join(assignmentId);
      console.log(`📡 Client ${socket.id} subscribed to assignment ${assignmentId}`);
    });

    socket.on('unsubscribe', (assignmentId: string) => {
      socket.leave(assignmentId);
      console.log(`📡 Client ${socket.id} unsubscribed from assignment ${assignmentId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  console.log('🔌 Socket.IO server initialized');
  return io;
}

export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO not initialized. Call initSocketIO first.');
  }
  return io;
}
