/**
 * Seeds the database configured in backend/.env:
 *  - creates the users, events and bookings collections with their indexes
 *  - creates (or promotes) the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
 *  - adds a few sample upcoming events if there are none yet
 *
 * Run with: npm run seed
 */
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { requireEnv } from '../config/env';
import { BookingModel } from '../models/Booking';
import { EventModel } from '../models/Event';
import { EventImageModel } from '../models/EventImage';
import { UserModel } from '../models/User';

const inDays = (days: number, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const sampleEvents = [
  { code: 'ROCK-NIGHT', name: 'Rock Night Live', venue: 'Riverside Arena', category: 'concert', dateTime: inDays(7), price: 1499, seatsAvailable: 250, description: 'An evening of loud guitars and big choruses.' },
  { code: 'DEVCONF-27', name: 'DevConf 2027', venue: 'Expo Centre, Hall 2', category: 'conference', dateTime: inDays(21, 9), price: 4999, seatsAvailable: 400, description: 'Two tracks of talks on web, cloud and AI.' },
  { code: 'CITY-DERBY', name: 'City Derby', venue: 'Northgate Stadium', category: 'sports', dateTime: inDays(12, 16), price: 799, seatsAvailable: 1200, description: 'The local rivalry, back for another season.' },
  { code: 'HAMLET-RT', name: 'Hamlet', venue: 'Royal Theatre', category: 'theatre', dateTime: inDays(16), price: 999, seatsAvailable: 180, description: 'A modern staging of the classic tragedy.' },
  { code: 'LAUGH-LATE', name: 'Laugh Late', venue: 'The Basement Club', category: 'comedy', dateTime: inDays(4, 21), price: 499, seatsAvailable: 3, description: 'Stand-up showcase. Almost sold out!' },
  { code: 'SUMMER-FEST', name: 'Summer Sounds Festival', venue: 'Meadow Park', category: 'festival', dateTime: inDays(45, 12), price: 2999, seatsAvailable: 0, description: 'Three stages, one weekend. Currently sold out.' },
];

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
    await EventModel.insertMany(sampleEvents);
    console.log(`Inserted ${sampleEvents.length} sample events`);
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
