import nextEnv from "@next/env";
import { databaseUrl, openDb } from "../src/lib/db/open";
import { provision, retireDemo } from "../src/lib/db/isolation";
import { hashPassword } from "../src/lib/crypto";
import { deploymentTarget } from "./deployment.mjs";
import { z } from "zod";
nextEnv.loadEnvConfig(process.cwd());
const mode = deploymentTarget(process.env);
const operation = process.argv[2];
if (mode === "examples") {
  if (operation) throw Error("Database operations require an explicit deployment mode.");
  console.log("Public examples only. Database access and feedback are disabled.");
  process.exit(0);
}
if (
  operation &&
  operation !== "--grant-runtime" &&
  !(mode === "demo" && operation === "--retire-demo") &&
  !(mode === "clinical" && operation === "--provision")
)
  throw Error("Invalid operation for deployment target");
if (databaseUrl()) {
  const db = await openDb({ prepare: true, grantRuntime: operation === "--grant-runtime", seedDemo: !operation });
  if (operation === "--retire-demo" && mode === "demo") {
    await retireDemo(db);
  } else if (operation === "--provision" && mode === "clinical") {
    const text = z.string().trim().min(1);
    let fields: unknown;
    try {
      fields = JSON.parse(process.env.INITIAL_STAFF_JSON ?? "{}");
    } catch {
      throw Error("Invalid INITIAL_STAFF_JSON");
    }
    const input = z
      .object({
        region: text,
        clinic: text,
        phone: text,
        name: text,
        username: text,
        email: z.email(),
        password: z.string().min(16),
      })
      .safeParse(fields);
    if (!input.success) throw Error("Missing or invalid INITIAL_STAFF_JSON");
    const { password, ...details } = input.data;
    await provision(db, { ...details, passwordHash: await hashPassword(password) }).catch(() => {
      throw Error("Provisioning failed. Check for a fresh database and valid input.");
    });
  } else {
    await openDb(); // Verify the runtime identity independently of the migration role.
    console.log("Database is ready.");
  }
} else if (operation) throw Error("No dedicated database configured");
else console.warn("No database. Only public examples are available.");
process.exit(0);
