import { Schema, model } from 'mongoose';

/**
 * An event's poster image. Kept in its own collection so listing events
 * never loads image bytes. One image per event.
 */
const eventImageSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, unique: true },
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true, enum: ['image/jpeg', 'image/png', 'image/webp'] },
    size: { type: Number, required: true },
  },
  { timestamps: true },
);

export const EventImageModel = model('EventImage', eventImageSchema);
