import Link from "next/link";
import { requireStaff } from "@/lib/staff-auth";
import { logout } from "../actions";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  return (
    <div className="wrap grid gap-8">
      <nav aria-label="אזור הצוות" className="staff-nav no-print flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line py-1">
        <Link href="/staff" className="py-2 font-medium hover:underline">מטופלים</Link>
        <Link href="/staff/knowledge" className="py-2 font-medium hover:underline">מרכז ידע</Link>
        <Link href="/staff/rules" className="py-2 font-medium hover:underline">כללי ההתאמה</Link>
        <span className="ms-auto text-sm text-soft">{me.name}, {me.title}</span>
        <form action={logout}><button className="link py-2">יציאה</button></form>
      </nav>
      {children}
    </div>
  );
}
