import { Paused } from "@/components/paused";
import { Visit } from "./visit";
export const metadata = { title: "דף לפגישה" };
export default function Page() {
  return process.env.PAUSE_GUIDES === "1" ? <Paused /> : <Visit />;
}
