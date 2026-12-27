"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  ["/staff", "מטופלים"],
  ["/staff/knowledge", "מרכז ידע"],
  ["/staff/rules", "כללי ההתאמה"],
] as const;

export function StaffTabs() {
  const path = usePathname();
  return (
    <div className="staff-tabs">
      {tabs.map(([href, title]) => {
        const active = href === "/staff" ? path === href || path.startsWith("/staff/patients/") : path.startsWith(href);
        return <Link href={href} key={href} aria-current={active ? "location" : undefined}>{title}</Link>;
      })}
    </div>
  );
}
