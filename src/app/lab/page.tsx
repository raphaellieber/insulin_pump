import { redirect } from "next/navigation";
import { Paused } from "@/components/paused";
import { Lab } from "./lab";
import "./lab.css";

export const metadata = { title: "ארבע משאבות בתרגול אחד" };
/** A teaching aid for staff. Patients practise on one pump at a time. */
export default async function Page({ searchParams }: { searchParams: Promise<{ staff?: string }> }) {
  if (process.env.PAUSE_PRACTICE === "1" || process.env.PAUSE_GUIDES === "1") return <Paused />;
  if ((await searchParams).staff !== "1" || process.env.PAUSE_STAFF_LIBRARY === "1") redirect("/pumps");
  return <Lab professional />;
}
