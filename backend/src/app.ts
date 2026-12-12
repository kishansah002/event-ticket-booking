import express from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { authRouter } from './routes/authRoutes';
import { bookingRouter } from './routes/bookingRoutes';
import { eventImageRouter } from './routes/eventImageRoutes';
import { eventRouter } from './routes/eventRoutes';

/**
 * Builds the Express application without starting a server or connecting
 * to a database, so tests can drive it directly with Supertest.
 */
export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventImageRouter);
  app.use('/api/events', eventRouter);
  app.use('/api/bookings', bookingRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
