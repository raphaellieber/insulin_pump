import { Paused } from "./paused";
import { PilotSession } from "./pilot-session";

export function PilotWorkspace({ staff = false }: { staff?: boolean }) {
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return <Paused access />;
  return <PilotSession staff={staff} showResults={process.env.HIDE_RESULTS !== "1"} />;
}
