import mongoose, { isValidObjectId } from 'mongoose';
import { BookingModel, type BookingDocument, type BookingStatus } from '../models/Booking';
import { EventModel, toPublicEvent, type EventDocument, type PublicEvent } from '../models/Event';
import { AppError } from '../utils/AppError';
import { findEventOrThrow } from './eventService';

/** The JSON shape of a booking returned by the API. */
export interface PublicBooking {
  id: string;
  event: { id: string; code: string; name: string; venue: string; dateTime: string };
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  /** True while the booking is confirmed and the event has not started. */
  canCancel: boolean;
}

/** Rounds to whole cents to avoid floating-point noise such as 76.50000001. */
const toCents = (amount: number) => Math.round(amount * 100) / 100;

const hasStarted = (dateTime: Date) => dateTime.getTime() <= Date.now();

/**
 * Builds the API view of a booking. Live event details are preferred, so a
 * rescheduled event shows its new date; the snapshot is used once the event
 * has been deleted.
 */
function toPublicBooking(booking: BookingDocument, liveEvent: EventDocument | null): PublicBooking {
  // eventSnapshot is a required sub-document, so it is always present.
  const source = liveEvent ?? booking.eventSnapshot!;
  const status = booking.status as BookingStatus;
  return {
    id: booking.id,
    event: {
      id: booking.event.toString(),
      code: source.code,
      name: source.name,
      venue: source.venue,
      dateTime: source.dateTime.toISOString(),
    },
    tickets: booking.tickets,
    unitPrice: booking.unitPrice,
    totalPrice: booking.totalPrice,
    status,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt ? booking.cancelledAt.toISOString() : null,
    canCancel: status === 'confirmed' && liveEvent !== null && !hasStarted(liveEvent.dateTime),
  };
}

/** Explains why a booking could not take seats, using the event's current state. */
function bookingRejection(event: EventDocument | null, tickets: number): AppError {
  if (!event) return AppError.notFound('Event not found');
  if (hasStarted(event.dateTime)) {
    return AppError.badRequest('This event has already started and can no longer be booked');
  }
  if (event.seatsAvailable === 0) return AppError.badRequest('This event is sold out');
  const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
  return AppError.badRequest(`Only ${seats} available for this event`, { requested: tickets });
}

/**
 * Books tickets. Seats are taken with a single conditional update
 * ("only if the event is upcoming and has enough seats"), so concurrent
 * requests can never oversell. The seat change and the booking record are
 * written in one transaction, so neither can exist without the other.
 */
export async function bookTickets(userId: string, eventId: string, tickets: number): Promise<PublicBooking> {
  await findEventOrThrow(eventId);

  const session = await mongoose.startSession();
  try {
    let result!: PublicBooking;
    await session.withTransaction(async () => {
      const event = await EventModel.findOneAndUpdate(
        { _id: eventId, dateTime: { $gt: new Date() }, seatsAvailable: { $gte: tickets } },
        { $inc: { seatsAvailable: -tickets } },
        { new: true, session },
      );
      if (!event) {
        throw bookingRejection(await EventModel.findById(eventId).session(session), tickets);
      }

      const [booking] = await BookingModel.create(
        [
          {
            user: userId,
            event: event._id,
            eventSnapshot: { code: event.code, name: event.name, venue: event.venue, dateTime: event.dateTime },
            tickets,
            unitPrice: event.price,
            totalPrice: toCents(event.price * tickets),
            status: 'confirmed',
          },
        ],
        { session },
      );
      result = toPublicBooking(booking, event);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

/** Admin: adds seats to an event (e.g. a bigger room became available). */
export async function addSeats(eventId: string, seats: number): Promise<PublicEvent> {
  await findEventOrThrow(eventId);
  const event = await EventModel.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: seats } }, { new: true });
  if (!event) throw AppError.notFound('Event not found');
  return toPublicEvent(event);
}

/** The user's bookings, newest first, including cancelled ones. */
export async function listUserBookings(userId: string): Promise<PublicBooking[]> {
  const bookings = await BookingModel.find({ user: userId }).sort({ bookedAt: -1, _id: -1 });
  const events = await EventModel.find({ _id: { $in: bookings.map((b) => b.event) } });
  const eventsById = new Map(events.map((e) => [e.id as string, e]));
  return bookings.map((b) => toPublicBooking(b, eventsById.get(b.event.toString()) ?? null));
}

/**
 * Cancels a booking and returns its tickets to the event. Only the owner may
 * cancel, only before the event starts, and only once: the status change is
 * conditional on the booking still being confirmed, so concurrent cancel
 * requests return the seats exactly once.
 */
export async function cancelBooking(userId: string, bookingId: string): Promise<PublicBooking> {
  const booking = isValidObjectId(bookingId) ? await BookingModel.findById(bookingId) : null;
  if (!booking) throw AppError.notFound('Booking not found');
  if (booking.user.toString() !== userId) throw AppError.forbidden('You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw AppError.conflict('This booking is already cancelled');

  const event = await EventModel.findById(booking.event);
  if (!event || hasStarted(event.dateTime)) {
    throw AppError.badRequest('Bookings cannot be cancelled after the event has started');
  }

  const session = await mongoose.startSession();
  try {
    let result!: PublicBooking;
    await session.withTransaction(async () => {
      const cancelled = await BookingModel.findOneAndUpdate(
        { _id: booking._id, status: 'confirmed' },
        { status: 'cancelled', cancelledAt: new Date() },
        { new: true, session },
      );
      if (!cancelled) throw AppError.conflict('This booking is already cancelled');

      const updatedEvent = await EventModel.findByIdAndUpdate(
        booking.event,
        { $inc: { seatsAvailable: booking.tickets } },
        { new: true, session },
      );
      result = toPublicBooking(cancelled, updatedEvent);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
