import { EventImageModel } from '../models/EventImage';
import { EventModel, type EventCategory } from '../models/Event';
import { detectImageType, MAX_IMAGE_BYTES } from '../services/eventImageService';

/** A real event that has already taken place, with a freely licensed photo. */
export interface ShowcaseEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  /** ISO date-time with offset, e.g. 2024-03-16T19:30:00+05:30. */
  dateTime: string;
  description: string;
  image: {
    /** File name inside the showcase images folder. */
    file: string;
    /** Author, licence and source, shown under the photo. */
    credit: string;
    /** The photo's page on Wikimedia Commons. */
    creditUrl: string;
  };
}

/**
 * Inserts or updates each show (matched by code) as an ended event with its
 * photo. Safe to run repeatedly. `readImage` loads a file's bytes.
 */
export async function loadShowcaseEvents(shows: ShowcaseEvent[], readImage: (file: string) => Promise<Buffer>): Promise<void> {
  for (const show of shows) {
    const dateTime = new Date(show.dateTime);
    if (Number.isNaN(dateTime.getTime())) throw new Error(`${show.code} has an invalid date`);
    if (dateTime.getTime() > Date.now()) throw new Error(`${show.code} has not happened yet, so it is not a past show`);

    const data = await readImage(show.image.file);
    const contentType = detectImageType(data);
    if (!contentType) throw new Error(`${show.image.file} is not a JPEG, PNG or WebP image`);
    if (data.length > MAX_IMAGE_BYTES) throw new Error(`${show.image.file} is larger than 2 MB`);

    const event = await EventModel.findOneAndUpdate(
      { code: show.code.toUpperCase() },
      {
        code: show.code.toUpperCase(),
        name: show.name,
        venue: show.venue,
        category: show.category,
        dateTime,
        // Past shows can't be booked; the UI shows "Event ended" instead of a price.
        price: 0,
        seatsAvailable: 0,
        description: show.description,
        imageUpdatedAt: new Date(),
        imageCredit: show.image.credit,
        imageCreditUrl: show.image.creditUrl,
      },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    await EventImageModel.findOneAndUpdate(
      { event: event._id },
      { data, contentType, size: data.length },
      { upsert: true, runValidators: true },
    );
  }
}
