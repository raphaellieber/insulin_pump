import { Paused } from "@/components/paused";
import { Lab } from "./lab";
import "./lab.css";

export const metadata = { title: "ארבע משאבות בתרגול אחד" };
export default function Page() {
  if (process.env.PAUSE_PRACTICE === "1" || process.env.PAUSE_GUIDES === "1") return <Paused />;
  return <Lab professional={process.env.PAUSE_STAFF_LIBRARY !== "1"} />;
}
