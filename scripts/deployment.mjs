// Both Next's configuration and the running application enforce the same target.
export function deploymentTarget(env) {
  const mode = env.APP_MODE ?? "demo";
  if (mode === "clinical") {
    if (env.DEMO_DATA !== "off" || env.VERCEL_ENV === "preview" || !(env.DATABASE_URL || env.POSTGRES_URL))
      throw Error("Clinical requires DEMO_DATA=off and a dedicated PostgreSQL database outside preview.");
    return mode;
  }
  if (mode !== "demo" || env.DEMO_DATA === "off" || env.CLINICAL_RELEASE === "1")
    throw Error("Explicit APP_MODE=clinical required for clinical releases.");
  if (
    (env.VERCEL || env.DATABASE_URL || env.POSTGRES_URL || env.PREVIEW_DATABASE_URL) &&
    env.PILOT_LOGIN === "required" &&
    env.APP_MODE !== "demo"
  )
    throw Error("Hosted account deployments require an explicit APP_MODE.");
  // Platform integrations may inject database URLs into every build. A public
  // examples deployment never opts into the database just by inheriting one.
  if (env.VERCEL && !env.APP_MODE) {
    if (env.DEMO_DATA === "on") throw Error("Hosted demo seeding requires APP_MODE=demo.");
    return "examples";
  }
  if (env.VERCEL && env.APP_MODE === "demo") {
    const url = env.VERCEL_ENV === "preview" ? env.PREVIEW_DATABASE_URL : env.DATABASE_URL || env.POSTGRES_URL;
    if (!url) throw Error("Hosted APP_MODE=demo requires a dedicated database.");
  }
  return mode;
}
