import { isValidObjectId } from 'mongoose';
import { EventModel, toPublicEvent, type EventDocument, type PublicEvent } from '../models/Event';
import { AppError } from '../utils/AppError';
import type { CreateEventInput, UpdateEventInput } from '../validation/eventSchemas';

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

export async function deleteEvent(id: string): Promise<void> {
  const event = await findEventOrThrow(id);
  await event.deleteOne();
}
