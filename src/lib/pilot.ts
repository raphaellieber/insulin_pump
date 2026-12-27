import "server-only";

// Credential-free routes only use public materials and a tab-local example.
// Never grant a clinic identity or accept a client-selected access mode.
export function openPilot() {
  return process.env.DEMO_DATA !== "off" && process.env.PILOT_LOGIN !== "required";
}
