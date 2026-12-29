import type { Db } from "./open";

type Operation = "feedback" | "record" | "access" | "login" | "questionnaire" | "observation";

// Driver errors can embed SQL parameters in both message and cause.
export function logFailure(operation: Operation) {
  const reference = crypto.randomUUID();
  console.error("Database operation failed", { operation, reference });
  return reference;
}

export async function writeRecord<T>(db: Db, operation: Operation, change: (tx: Db) => Promise<T>) {
  try {
    return await db.transaction(change);
  } catch {
    throw Error("Write failed (" + logFailure(operation) + ")");
  }
}
