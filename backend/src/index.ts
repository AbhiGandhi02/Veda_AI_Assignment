import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';
import path from 'path';
import fs from 'fs';
import { env } from './config/env';
import { connectDB } from './config/db';
import { corsOrigin } from './config/cors';
import { initSocketIO } from './websocket/socket';
import { startWorker } from './queues/questionWorker';
import { questionQueue } from './queues/questionQueue';
import { redis } from './config/redis';
import assignmentRoutes from './routes/assignment.routes';
import { errorHandler } from './middleware/errorHandler';

async function main() {
  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Connect to MongoDB
  await connectDB();

  // Create Express app
  const app = express();
  const httpServer = createServer(app);

  // Middleware
  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Static files (uploads)
  app.use('/uploads', express.static(uploadsDir));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use('/api/assignments', assignmentRoutes);

  // Error handler
  app.use(errorHandler);

  // Initialize WebSocket
  const io = initSocketIO(httpServer);

  // Start BullMQ Worker
  const worker = startWorker();

  // Start server
  httpServer.listen(env.PORT, () => {
    console.log(`\n🚀 VedaAI Backend running on http://localhost:${env.PORT}`);
    console.log(`📡 WebSocket server ready`);
    console.log(`🔗 Frontend URL: ${env.FRONTEND_URL}\n`);
  });

  // Graceful shutdown
  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n🛑 ${signal} received — shutting down gracefully...`);

    const forceExit = setTimeout(() => {
      console.error('⏰ Forced exit after 15s timeout');
      process.exit(1);
    }, 15000);
    forceExit.unref();

    try {
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
      io.close();
      await worker.close();
      await questionQueue.close();
      await mongoose.disconnect();
      redis.disconnect();
      console.log('✅ Shutdown complete');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error during shutdown:', err);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  console.error('💥 Failed to start server:', err);
  process.exit(1);
});
