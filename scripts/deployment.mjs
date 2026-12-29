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
  return mode;
}
