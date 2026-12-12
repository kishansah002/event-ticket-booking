import mongoose, { type ClientSession } from 'mongoose';

/**
 * Runs `work` inside a MongoDB transaction and returns its result.
 * `withTransaction` retries automatically on transient write conflicts,
 * which happen when many requests change the same event at once.
 */
export async function inTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
