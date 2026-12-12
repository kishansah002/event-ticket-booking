import { EventImageModel } from '../models/EventImage';
import { EventModel } from '../models/Event';
import { detectImageType, MAX_IMAGE_BYTES } from '../services/eventImageService';

/** A freely licensed photo for an existing event, matched by event code. */
export interface EventPhoto {
  code: string;
  /** File name inside the images folder. */
  file: string;
  /** Author, licence and source, shown under the photo. */
  credit: string;
  /** The photo's page on Wikimedia Commons. */
  creditUrl: string;
}

export interface AttachResult {
  /** Events that received their photo. */
  attached: string[];
  /** Codes with no matching event. */
  missing: string[];
  /** Events that already had an image, which was left as it is. */
  kept: string[];
}

/**
 * Adds each photo to the existing event with its code, touching nothing else.
 * Events that already have an image (for example one an admin uploaded) keep it,
 * so this is safe to run repeatedly. `readImage` loads a file's bytes.
 */
export async function attachEventPhotos(photos: EventPhoto[], readImage: (file: string) => Promise<Buffer>): Promise<AttachResult> {
  const result: AttachResult = { attached: [], missing: [], kept: [] };
  for (const photo of photos) {
    const code = photo.code.toUpperCase();
    const event = await EventModel.findOne({ code });
    if (!event) {
      result.missing.push(code);
      continue;
    }
    if (event.imageUpdatedAt || (await EventImageModel.exists({ event: event._id }))) {
      result.kept.push(code);
      continue;
    }

    const data = await readImage(photo.file);
    const contentType = detectImageType(data);
    if (!contentType) throw new Error(`${photo.file} is not a JPEG, PNG or WebP image`);
    if (data.length > MAX_IMAGE_BYTES) throw new Error(`${photo.file} is larger than 2 MB`);

    await EventImageModel.create({ event: event._id, data, contentType, size: data.length });
    await EventModel.updateOne(
      { _id: event._id },
      { imageUpdatedAt: new Date(), imageCredit: photo.credit, imageCreditUrl: photo.creditUrl },
    );
    result.attached.push(code);
  }
  return result;
}
