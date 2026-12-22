// Runs before each hosted build: applies migrations and adds the invented patients to an empty database.
import { databaseUrl, openDb } from "../src/lib/db/open";

if (databaseUrl()) {
  await openDb({ prepare: true });
  console.log("Database is ready.");
} else {
  console.warn("No DATABASE_URL: the public pages will work, the staff and patient areas will not.");
}
process.exit(0);
