import { openPilot } from "@/lib/pilot";
import {redirect} from "next/navigation";
import { Access } from "@/components/access";
import { Paused } from "@/components/paused";
import type { Metadata } from "next";
import { findInvite } from "@/lib/invites";
import { Credentials } from "../../patient/login/form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "כניסה לשאלון" };

export default async function OpenLink({ params }: { params: Promise<{ token: string }> }) {
  if (openPilot()) redirect("/questionnaire");
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return <Paused access />;
  const { token } = await params;
  if (!(await findInvite(token))) {
    return (
      <div className="wrap grid max-w-lg gap-3">
        <h1>הקישור הזה כבר לא פעיל</h1>
        <p>אפשר לבקש מצוות המרפאה קישור חדש.</p>
      </div>
    );
  }
  return (
    <Access>
      <div className="grid gap-3">
        <h1>ברוכים הבאים</h1>
        <p className="text-lg">בחרו סיסמה לחשבון האישי. הקישור תקף לשעה ואפשר להשתמש בו פעם אחת בלבד.</p>
      </div>
      <Credentials token={token} />
    </Access>
  );
}
