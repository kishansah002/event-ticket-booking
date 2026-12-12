/**
 * Adds (or refreshes) the real past shows with their photos in the database
 * configured in backend/.env. Safe to run more than once.
 *
 * Run with: npm run seed:past
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { requireEnv } from '../config/env';
import { PAST_SHOWS } from './data/pastShows';
import { loadShowcaseEvents } from './showcase';

const IMAGE_DIR = path.resolve(__dirname, '../../seed-images/past-shows');

async function main() {
  await mongoose.connect(requireEnv('MONGODB_URI'));
  console.log(`Connected to database "${mongoose.connection.name}"`);
  await loadShowcaseEvents(PAST_SHOWS, (file) => readFile(path.join(IMAGE_DIR, file)));
  console.log(`Loaded ${PAST_SHOWS.length} past shows with photos`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
