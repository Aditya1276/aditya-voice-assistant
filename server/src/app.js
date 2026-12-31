import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // One reverse proxy in front of the app in production (Render/Railway/etc.).
  // This lets express-rate-limit read the real client IP from X-Forwarded-For safely.
  app.set('trust proxy', 1);

  const allowedOrigins = config.clientOrigin.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'));
    },
  }));
  app.use(express.json({ limit: '64kb' }));
  app.use(rateLimit({ windowMs: 60_000, max: 60, standardHeaders: true, legacyHeaders: false }));

  app.use('/api', healthRoutes);
  app.use('/api', chatRoutes);

  app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use(errorHandler);
  return app;
}
