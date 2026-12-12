import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import * as bookingService from '../services/bookingService';

export const bookingRouter = Router();
bookingRouter.use(authenticate);

bookingRouter.get('/me', async (req, res) => {
  res.json({ bookings: await bookingService.listUserBookings(req.user!.id) });
});

bookingRouter.post('/:id/cancel', async (req, res) => {
  res.json({ booking: await bookingService.cancelBooking(req.user!.id, req.params.id as string) });
});
