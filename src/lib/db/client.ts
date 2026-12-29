import "server-only";
import type { Db } from "./open";
import { releaseAvailable } from "../release";
import { openDb } from "./open";

export type { Db };

// Kept on globalThis so reloading code in development does not open the local database twice.
const store = globalThis as typeof globalThis & { __db?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!releaseAvailable()) throw Error("Deployment on hold");
  store.__db ??= openDb().catch((error) => {
    store.__db = undefined;
    throw error;
  });
  return store.__db;
}
