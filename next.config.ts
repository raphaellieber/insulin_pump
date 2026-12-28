import { reviewDigest, ruleDigest } from "./scripts/review-build.mjs";
import type { NextConfig } from "next";

const config: NextConfig = {
  env: { REVIEW_DIGEST: reviewDigest(), RULE_DIGEST: ruleDigest() },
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
