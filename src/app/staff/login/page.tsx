import { openPilot } from "@/lib/pilot";
import { Access } from "@/components/access";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { databaseUrl } from "@/lib/db/open";
import { currentStaff } from "@/lib/staff-auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "כניסת צוות" };
export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  if (openPilot()) redirect("/staff");
  if (process.env.VERCEL && !databaseUrl()) {
    return (
      <div className="wrap grid max-w-md gap-3">
        <h1>אזור הצוות עדיין לא פעיל</h1>
        <p>צריך לחבר מסד נתונים לפרויקט. בינתיים אפשר לצפות בסרטון ולעיין בהשוואה.</p>
      </div>
    );
  }
  if (await currentStaff()) redirect("/staff");
  return (
    <Access staff>
      <h1>כניסת צוות</h1>
      <LoginForm section={(await searchParams).section} />
      {process.env.NODE_ENV === "development" && (
        <p className="text-sm text-soft">בגרסת ההדגמה המקומית, שמות המשתמש והסיסמה נמצאים בקובץ <bdi>src/lib/db/seed.ts</bdi>.</p>
      )}
    </Access>
  );
}
