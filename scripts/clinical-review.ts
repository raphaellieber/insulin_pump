import { reviewDigest, ruleDigest } from "./review-build.mjs";
import { claims } from "../src/lib/review-register";
import { deploymentTarget } from "./deployment.mjs";
import nextEnv from "@next/env";
nextEnv.loadEnvConfig(process.cwd());
const digest = reviewDigest();
const all = claims(digest, ruleDigest());
const pending = all.filter((item) => item.status !== "approved");
console.log("Review revision", digest, "pending", pending.length);
for (const queue of new Set(all.map((c) => c.queue))) console.log(queue, all.filter((c) => c.queue === queue).length);
const inspect = process.argv.find((arg) => arg.startsWith("--inspect="))?.slice("--inspect=".length);
if (inspect) {
  const item = all.find((c) => c.id === inspect);
  if (!item) throw Error("Unknown review ID " + inspect);
  console.log(JSON.stringify(item, null, 2));
} else if (process.argv.includes("--list")) for (const c of pending) console.log(c.id, c.queue, c.status);
if (
  (deploymentTarget(process.env) === "clinical" || process.argv.includes("--require")) &&
  (pending.length || !all.length)
) {
  throw Error("Clinical release held. See /staff/evidence for unresolved decisions.");
}
if (process.argv.includes("--expiry")) console.log("APPROVED_UNTIL=" + all.map((c) => c.entry!.next).sort()[0]);
