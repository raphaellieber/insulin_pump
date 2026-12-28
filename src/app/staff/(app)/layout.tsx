import "../../staff-guide.css";
import { openPilot } from "@/lib/pilot";
import { StaffTabs } from "@/components/staff-tabs";
import { requireStaff } from "@/lib/staff-auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const me = openPilot() ? null : await requireStaff();
  return (
    <div className="wrap grid gap-8 workspace">
      <nav
        aria-label="אזור הצוות"
        className="staff-nav no-print flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line py-1"
      >
        <StaffTabs pilot={openPilot()} library={process.env.PAUSE_STAFF_LIBRARY!=="1"}/>
        {me ? (
          <>
            <span className="ms-auto text-sm text-soft">
              {me.name}, {me.title}
            </span>
            <form action={logout}>
              <button className="link min-h-11">יציאה</button>
            </form>
          </>
        ) : (
          <span className="ms-auto text-sm text-soft">תצוגת צוות · הדגמה</span>
        )}
      </nav>
      {children}
    </div>
  );
}
