// Deletes the local demo database. Stop the dev server first; it is rebuilt on the next start.
import { rmSync } from "node:fs";
rmSync(".data/pg", { recursive: true, force: true });
console.log("Local demo database removed.");
