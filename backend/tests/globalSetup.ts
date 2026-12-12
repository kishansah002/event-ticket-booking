/**
 * Starts one throwaway MongoDB replica set (a real mongod binary via
 * mongodb-memory-server) for the whole test run. A replica set is used so that
 * multi-document transactions work, as they do on Atlas.
 * The app itself always connects to the persistent database in MONGODB_URI.
 */
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string;
  }
}

export default async function setup(project: TestProject) {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  project.provide('mongoUri', replSet.getUri());
  return async () => {
    await replSet.stop();
  };
}
