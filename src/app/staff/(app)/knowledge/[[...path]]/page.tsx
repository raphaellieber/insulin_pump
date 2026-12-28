import { openPilot } from "@/lib/pilot";
import { Paused } from "@/components/paused";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/staff-auth";
import { findPump } from "@/lib/pumps";
import { StaffDesk } from "@/components/staff-desk";
import { staffGuide } from "@/lib/staff-knowledge";

export const metadata = { title: "מרכז ידע לצוות" };
export default async function Knowledge({ params }: { params: Promise<{ path?: string[] }> }) {
  if (!openPilot()) await requireStaff();
  if (process.env.PAUSE_STAFF_LIBRARY === "1") return <Paused />;
  const path = (await params).path ?? [];
  const section = path[0] ?? "";
  if (path.length > 1 || (!findPump(section) && !["", "cases", "timeline", "compare"].includes(section))) notFound();
  return <StaffDesk guide={staffGuide()} section={section} />;
}
