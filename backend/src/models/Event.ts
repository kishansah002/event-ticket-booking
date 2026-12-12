import { Schema, model, type HydratedDocument, type InferSchemaType } from 'mongoose';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'other'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

const eventSchema = new Schema(
  {
    /** Human-friendly unique code, stored upper-case (e.g. ROCK-2027). */
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: EVENT_CATEGORIES },
    dateTime: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'seatsAvailable must be a whole number' },
    },
    description: { type: String, default: '', trim: true },
    /** When the poster image was last set (null = no image); also busts image caches. */
    imageUpdatedAt: { type: Date, default: null },
    /** Photo credit for the poster, e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons". */
    imageCredit: { type: String, default: null, trim: true },
    imageCreditUrl: { type: String, default: null, trim: true },
  },
  { timestamps: true },
);

// Supports the default "upcoming events, soonest first" listing.
eventSchema.index({ dateTime: 1 });

export type Event = InferSchemaType<typeof eventSchema>;
export type EventDocument = HydratedDocument<Event>;
export const EventModel = model('Event', eventSchema);

/** The JSON shape of an event returned by the API. */
export interface PublicEvent {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  price: number;
  seatsAvailable: number;
  description: string;
  /** Relative URL of the poster image, or null when there is none. */
  imageUrl: string | null;
  imageCredit: string | null;
  imageCreditUrl: string | null;
}

export function toPublicEvent(event: EventDocument): PublicEvent {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category as EventCategory,
    dateTime: event.dateTime.toISOString(),
    price: event.price,
    seatsAvailable: event.seatsAvailable,
    description: event.description ?? '',
    imageUrl: event.imageUpdatedAt ? `/api/events/${event.id}/image?v=${event.imageUpdatedAt.getTime()}` : null,
    imageCredit: event.imageCredit ?? null,
    imageCreditUrl: event.imageCreditUrl ?? null,
  };
}
