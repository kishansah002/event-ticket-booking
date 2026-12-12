import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import * as eventService from '../services/eventService';
import { createEventSchema, updateEventSchema } from '../validation/eventSchemas';

/** All event routes require a logged-in user; changes require an admin. */
export const eventRouter = Router();
eventRouter.use(authenticate);

const adminOnly = requireRole('admin');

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
