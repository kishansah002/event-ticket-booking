import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import * as bookingService from '../services/bookingService';
import * as eventService from '../services/eventService';
import { addSeatsSchema, bookTicketsSchema } from '../validation/bookingSchemas';
import { createEventSchema, searchEventsSchema, updateEventSchema } from '../validation/eventSchemas';

/** All event routes require a logged-in user; changes require an admin. */
export const eventRouter = Router();
eventRouter.use(authenticate);

const adminOnly = requireRole('admin');

eventRouter.get('/', async (_req, res) => {
  res.json({ events: await eventService.listUpcomingEvents() });
});

// These must be registered before '/:id' so "past" and "search" are not read as ids.
eventRouter.get('/past', async (_req, res) => {
  res.json({ events: await eventService.listPastEvents() });
});

eventRouter.get('/search', async (req, res) => {
  const query = searchEventsSchema.parse(req.query);
  res.json({ events: await eventService.searchEvents(query) });
});

eventRouter.get('/:id', async (req, res) => {
  res.json({ event: await eventService.getEvent(req.params.id as string) });
});

eventRouter.post('/', adminOnly, async (req, res) => {
  const input = createEventSchema.parse(req.body);
  res.status(201).json({ event: await eventService.createEvent(input) });
});

eventRouter.put('/:id', adminOnly, async (req, res) => {
  const input = updateEventSchema.parse(req.body);
  res.json({ event: await eventService.updateEvent(req.params.id as string, input) });
});

eventRouter.delete('/:id', adminOnly, async (req, res) => {
  await eventService.deleteEvent(req.params.id as string);
  res.status(204).end();
});

eventRouter.post('/:id/book', async (req, res) => {
  const { tickets } = bookTicketsSchema.parse(req.body);
  res.status(201).json({ booking: await bookingService.bookTickets(req.user!.id, req.params.id as string, tickets) });
});

eventRouter.post('/:id/add-seats', adminOnly, async (req, res) => {
  const { seats } = addSeatsSchema.parse(req.body);
  res.json({ event: await bookingService.addSeats(req.params.id as string, seats) });
});
