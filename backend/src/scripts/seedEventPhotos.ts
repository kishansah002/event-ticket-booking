/**
 * Adds a freely licensed photo to each sample event in the database configured
 * in backend/.env. Events that already have an image keep it. Safe to run more
 * than once.
 *
 * Run with: npm run seed:photos
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { requireEnv } from '../config/env';
import { SAMPLE_EVENT_PHOTOS } from './data/sampleEventPhotos';
import { attachEventPhotos } from './eventPhotos';

const SAMPLE_PHOTO_DIR = path.resolve(__dirname, '../../seed-images/current-events');

async function main() {
  await mongoose.connect(requireEnv('MONGODB_URI'));
  console.log(`Connected to database "${mongoose.connection.name}"`);
  const result = await attachEventPhotos(SAMPLE_EVENT_PHOTOS, (file) => readFile(path.join(SAMPLE_PHOTO_DIR, file)));
  console.log(`Photos added: ${result.attached.join(', ') || 'none'}`);
  if (result.kept.length) console.log(`Already had an image (kept): ${result.kept.join(', ')}`);
  if (result.missing.length) console.log(`No event with code: ${result.missing.join(', ')}`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
