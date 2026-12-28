"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePilotView } from "./pilot-store";

export function StaffTabs({ pilot, library }: { pilot: boolean; library: boolean }) {
  const path = usePathname();
  const { showRecords } = usePilotView();
  const hub = path === "/staff" && pilot && library && !showRecords;
  const tabs: [string, string, boolean][] = [
    ["/staff/knowledge", "מרכז ידע", hub || path.startsWith("/staff/knowledge")],
    [
      pilot ? "/staff?view=patients" : "/staff",
      pilot ? "תיקי הדגמה" : "מטופלים",
      (!hub && path === "/staff") || path.startsWith("/staff/patients/"),
    ],
    ["/lab?staff=1", "ארבע משאבות", false],
    ["/staff/evidence", "בקרת תוכן", path==="/staff/evidence"],
    ["/staff/rules", "כללי התאמה", path === "/staff/rules"],
    ["/staff/usability", "בדיקת שימושיות", path === "/staff/usability"],
  ];
  return (
    <div className="staff-tabs">
      {tabs.map(([href, title, active]) => (
        <Link key={href} href={href} aria-current={active ? "location" : undefined}>
          {title}
        </Link>
      ))}
    </div>
  );
}
