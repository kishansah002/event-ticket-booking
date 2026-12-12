import { isValidObjectId } from 'mongoose';
import { EventImageModel } from '../models/EventImage';
import { BookingModel } from '../models/Booking';
import { EventModel, toPublicEvent, type EventDocument, type PublicEvent } from '../models/Event';
import { AppError } from '../utils/AppError';
import type { CreateEventInput, SearchEventsInput, UpdateEventInput } from '../validation/eventSchemas';

const duplicateCode = (code: string) => AppError.conflict(`An event with code ${code} already exists`);

/** MongoDB reports a unique-index violation with error code 11000. */
const isDuplicateKeyError = (err: unknown) => (err as { code?: number })?.code === 11000;

/** Loads an event or throws 404. Malformed ids are treated as "not found". */
export async function findEventOrThrow(id: string): Promise<EventDocument> {
  const event = isValidObjectId(id) ? await EventModel.findById(id) : null;
  if (!event) throw AppError.notFound('Event not found');
  return event;
}

export async function createEvent(input: CreateEventInput): Promise<PublicEvent> {
  if (await EventModel.exists({ code: input.code })) throw duplicateCode(input.code);
  try {
    return toPublicEvent(await EventModel.create(input));
  } catch (err) {
    // Two admins racing with the same code: the unique index is the final guard.
    if (isDuplicateKeyError(err)) throw duplicateCode(input.code);
    throw err;
  }
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<PublicEvent> {
  const event = await findEventOrThrow(id);
  if (input.code && input.code !== event.code && (await EventModel.exists({ code: input.code }))) {
    throw duplicateCode(input.code);
  }
  event.set(input);
  try {
    return toPublicEvent(await event.save());
  } catch (err) {
    if (isDuplicateKeyError(err)) throw duplicateCode(input.code!);
    throw err;
  }
}

/**
 * Deletes an event. Its confirmed bookings are marked cancelled (not deleted)
 * so users still see them in their booking history.
 */
export async function deleteEvent(id: string): Promise<void> {
  const event = await findEventOrThrow(id);
  await BookingModel.updateMany(
    { event: event._id, status: 'confirmed' },
    { status: 'cancelled', cancelledAt: new Date() },
  );
  await EventImageModel.deleteOne({ event: event._id });
  await event.deleteOne();
}

/** Escapes user text so it is matched literally inside a regular expression. */
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const containsIgnoreCase = (text: string) => ({ $regex: escapeRegex(text), $options: 'i' });

export async function getEvent(id: string): Promise<PublicEvent> {
  return toPublicEvent(await findEventOrThrow(id));
}

/** Events that have not started yet, soonest first. */
export async function listUpcomingEvents(): Promise<PublicEvent[]> {
  return searchEvents({});
}

const PAST_EVENTS_LIMIT = 50;

/** Events that have already happened, most recent first (for the "Past shows" archive). */
export async function listPastEvents(): Promise<PublicEvent[]> {
  const events = await EventModel.find({ dateTime: { $lt: new Date() } })
    .sort({ dateTime: -1 })
    .limit(PAST_EVENTS_LIMIT);
  return events.map(toPublicEvent);
}

/**
 * Filters events. Without a `from` date only upcoming events are returned,
 * so the default search matches what the dashboard shows.
 */
export async function searchEvents(query: SearchEventsInput): Promise<PublicEvent[]> {
  const filter: Record<string, unknown> = {};
  if (query.name) filter.name = containsIgnoreCase(query.name);
  if (query.venue) filter.venue = containsIgnoreCase(query.venue);
  if (query.category) filter.category = query.category;

  filter.dateTime = { $gte: query.from ?? new Date(), ...(query.to && { $lte: query.to }) };

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {
      ...(query.minPrice !== undefined && { $gte: query.minPrice }),
      ...(query.maxPrice !== undefined && { $lte: query.maxPrice }),
    };
  }

  const events = await EventModel.find(filter).sort({ dateTime: 1 });
  return events.map(toPublicEvent);
}
