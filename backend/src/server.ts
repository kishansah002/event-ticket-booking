import mongoose from 'mongoose';
import { requireEnv } from './config/env';
import { createApp } from './app';

/** Entry point: connect to MongoDB, then start listening. */
async function main() {
  await mongoose.connect(requireEnv('MONGODB_URI'));
  console.log('Connected to MongoDB');

  const port = Number(process.env.PORT ?? 5050);
  createApp().listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
