import { EventImageModel } from '../models/EventImage';
import { toPublicEvent, type PublicEvent } from '../models/Event';
import { AppError } from '../utils/AppError';
import { findEventOrThrow } from './eventService';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type ImageType = 'image/jpeg' | 'image/png' | 'image/webp';

/** Works out the image type from the file's first bytes; the client's Content-Type is not trusted. */
export function detectImageType(data: Buffer): ImageType | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (data.length >= 12 && data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function setEventImage(eventId: string, data: unknown): Promise<PublicEvent> {
  const event = await findEventOrThrow(eventId);
  if (!Buffer.isBuffer(data) || data.length === 0) throw AppError.badRequest('Choose an image to upload');
  const contentType = detectImageType(data);
  if (!contentType) throw AppError.badRequest('Image must be a JPEG, PNG or WebP file');

  await EventImageModel.findOneAndUpdate(
    { event: event._id },
    { data, contentType, size: data.length },
    { upsert: true, runValidators: true },
  );
  event.imageUpdatedAt = new Date();
  await event.save();
  return toPublicEvent(event);
}

export async function getEventImage(eventId: string) {
  const event = await findEventOrThrow(eventId);
  const image = await EventImageModel.findOne({ event: event._id });
  if (!image) throw AppError.notFound('This event has no image');
  return { data: image.data, contentType: image.contentType };
}

export async function removeEventImage(eventId: string): Promise<PublicEvent> {
  const event = await findEventOrThrow(eventId);
  await EventImageModel.deleteOne({ event: event._id });
  event.imageUpdatedAt = null;
  event.imageCredit = null;
  event.imageCreditUrl = null;
  await event.save();
  return toPublicEvent(event);
}
