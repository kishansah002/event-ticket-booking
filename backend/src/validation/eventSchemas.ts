import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

const futureDate = z.coerce
  .date({ error: 'Enter a valid date and time' })
  .refine((d) => d.getTime() > Date.now(), 'Event date must be in the future');

const eventFields = {
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, 'Event code is required')
    .max(30)
    .regex(/^[A-Z0-9-]+$/, 'Use only letters, numbers and dashes'),
  name: z.string().trim().min(1, 'Name is required').max(150),
  venue: z.string().trim().min(1, 'Venue is required').max(150),
  category: z.enum(EVENT_CATEGORIES, { error: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}` }),
  dateTime: futureDate,
  price: z.number({ error: 'Price must be a number' }).nonnegative('Price cannot be negative'),
  seatsAvailable: z
    .number({ error: 'Seats must be a number' })
    .int('Seats must be a whole number')
    .nonnegative('Seats cannot be negative'),
  description: z.string().trim().max(2000).optional(),
  /** Who took the poster photo and under what licence (shown under the image). */
  imageCredit: z.string().trim().max(300).nullable().optional(),
  /** Link to the photo's source page; only http(s) so it is safe to render as a link. */
  imageCreditUrl: z.url({ protocol: /^https?$/, error: 'Enter a link starting with http:// or https://' }).max(500).nullable().optional(),
};

export const createEventSchema = z.object(eventFields);
export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Send at least one field to update');

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

const optionalText = z.string().trim().max(150).optional();
const optionalDate = z.coerce.date({ error: 'Enter a valid date' }).optional();
const optionalPrice = z.coerce.number({ error: 'Price must be a number' }).nonnegative().optional();

/** Query-string filters for GET /api/events/search. All are optional. */
export const searchEventsSchema = z
  .object({
    name: optionalText,
    venue: optionalText,
    category: z.enum(EVENT_CATEGORIES).optional(),
    from: optionalDate,
    to: optionalDate,
    minPrice: optionalPrice,
    maxPrice: optionalPrice,
  })
  .refine((q) => !(q.minPrice !== undefined && q.maxPrice !== undefined && q.minPrice > q.maxPrice), {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => !(q.from && q.to && q.from > q.to), {
    message: 'from cannot be after to',
    path: ['from'],
  });

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
