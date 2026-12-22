// Prints the pilot users' comments, newest first. Reads DATABASE_URL, or the local demo database without it.
import { desc } from "drizzle-orm";
import { openDb } from "../src/lib/db/open";
import { feedback } from "../src/lib/db/schema";

const rows = await (await openDb()).select().from(feedback).orderBy(desc(feedback.createdAt));
for (const r of rows) console.log(`${r.createdAt.toISOString().slice(0, 16)}  ${r.page}\n  ${r.text.replace(/\n/g, "\n  ")}\n`);
console.log(`${rows.length} comments`);
process.exit(0);
