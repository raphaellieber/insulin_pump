import { Paused } from "@/components/paused";
import { Family } from "./family";
export const metadata = { title: "משפחה ומלווים" };
export default function Page() {
  return process.env.PAUSE_GUIDES === "1" ? <Paused /> : <Family />;
}
