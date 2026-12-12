/**
 * Seeds the database configured in backend/.env:
 *  - creates the users, events and bookings collections with their indexes
 *  - creates (or promotes) the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
 *  - adds a few sample upcoming events, with photos, if there are none yet
 *
 * Run with: npm run seed
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { requireEnv } from '../config/env';
import { BookingModel } from '../models/Booking';
import { EventModel } from '../models/Event';
import { EventImageModel } from '../models/EventImage';
import { UserModel } from '../models/User';
import { SAMPLE_EVENT_PHOTOS } from './data/sampleEventPhotos';
import { SAMPLE_EVENTS } from './data/sampleEvents';
import { attachEventPhotos } from './eventPhotos';

const PHOTO_DIR = path.resolve(__dirname, '../../seed-images/current-events');

async function seed() {
  await mongoose.connect(requireEnv('MONGODB_URI'));
  console.log(`Connected to database "${mongoose.connection.name}"`);

  // Create every collection and its indexes (unique email, unique event code, ...).
  for (const model of [UserModel, EventModel, BookingModel, EventImageModel]) {
    await model.createCollection();
    await model.syncIndexes();
    console.log(`Collection ready: ${model.collection.collectionName}`);
  }

  const email = requireEnv('ADMIN_EMAIL').toLowerCase();
  const passwordHash = await bcrypt.hash(requireEnv('ADMIN_PASSWORD'), 10);
  await UserModel.updateOne(
    { email },
    { $set: { role: 'admin', passwordHash }, $setOnInsert: { name: 'Admin', email } },
    { upsert: true },
  );
  console.log(`Admin account ready: ${email}`);

  if ((await EventModel.countDocuments()) === 0) {
    await EventModel.insertMany(SAMPLE_EVENTS);
    await attachEventPhotos(SAMPLE_EVENT_PHOTOS, (file) => readFile(path.join(PHOTO_DIR, file)));
    console.log(`Inserted ${SAMPLE_EVENTS.length} sample events with photos`);
  } else {
    console.log('Events already exist; sample events skipped');
  }

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
