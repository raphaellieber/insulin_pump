import { deploymentTarget } from "../../scripts/deployment.mjs";
import { clinicDate } from "./dates";

// An expired approval or a configuration change withdraws the deployed build.
export function releaseAvailable(
  env: Record<string, string | undefined> = process.env,
  built = process.env.BUILT_TARGET,
  expiry = process.env.APPROVED_UNTIL,
  now = new Date(),
) {
  try {
    return (
      deploymentTarget(env) === built &&
      (built === "examples" ||
        built === "demo" ||
        (!!expiry && /^\d{4}-\d{2}-\d{2}$/.test(expiry) && clinicDate(now) < expiry))
    );
  } catch {
    return false;
  }
}
