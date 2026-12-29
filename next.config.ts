import { reviewDigest, ruleDigest } from "./scripts/review-build.mjs";
import { deploymentTarget } from "./scripts/deployment.mjs";
import { execFileSync } from "node:child_process";
import type { NextConfig } from "next";

const target = deploymentTarget(process.env);
// Direct next builds must enforce the same hold as npm builds.
const approval =
  target === "clinical"
    ? execFileSync(process.execPath, ["--import", "tsx", "scripts/clinical-review.ts", "--require", "--expiry"], {
        encoding: "utf8",
      })
    : "";
const expiry = approval.match(/APPROVED_UNTIL=(\d{4}-\d{2}-\d{2})/)?.[1] ?? "";
if (target === "clinical" && !expiry) throw Error("Clinical release has no approval expiry");

const config: NextConfig = {
  env: { BUILT_TARGET: target, APPROVED_UNTIL: expiry, REVIEW_DIGEST: reviewDigest(), RULE_DIGEST: ruleDigest() },
  images: { qualities: [75, 92], imageSizes: [32, 48, 64, 96, 128, 256, 336, 384, 432, 528] },
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*"] },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Patient links carry a token in the address, so it must never leak to another site.
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/carbs",
        headers: [{ key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" }],
      },
    ];
  },
};

export default config;
