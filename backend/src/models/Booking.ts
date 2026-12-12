import { Schema, model, type HydratedDocument, type InferSchemaType } from 'mongoose';

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const bookingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  /**
   * Copy of the event's key details at booking time, so the booking history
   * still makes sense if the event is later edited or deleted.
   */
  eventSnapshot: {
    code: { type: String, required: true },
    name: { type: String, required: true },
    venue: { type: String, required: true },
    dateTime: { type: Date, required: true },
  },
  tickets: { type: Number, required: true, min: 1 },
  /** Ticket price at the time of booking. */
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed', required: true },
  bookedAt: { type: Date, required: true, default: () => new Date() },
  cancelledAt: { type: Date, default: null },
});

export type Booking = InferSchemaType<typeof bookingSchema>;
export type BookingDocument = HydratedDocument<Booking>;
export const BookingModel = model('Booking', bookingSchema);

