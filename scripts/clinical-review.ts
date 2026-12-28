import { reviewDigest } from "./review-build.mjs";
import { claims } from "../src/lib/review-register";
const digest = reviewDigest();
const pending = claims(digest).filter((item) => item.status !== "approved");
console.log("Review revision", digest, "pending", pending.length);
if (process.argv.includes("--list")) for (const c of pending) console.log(c.id, c.status);
if (pending.length && (process.env.CLINICAL_RELEASE === "1" || process.argv.includes("--require"))) {
  throw Error("Clinical release held. See /staff/evidence for unresolved decisions.");
}
