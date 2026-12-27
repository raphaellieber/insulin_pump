import { openPilot } from "@/lib/pilot";
import {redirect} from "next/navigation";
import { Access } from "@/components/access";
import { Paused } from "@/components/paused";
import Link from "next/link";
import { Credentials } from "./form";
export const dynamic = "force-dynamic";
export const metadata = { title: "כניסה למטופלים" };
export default async function Login({ searchParams }: { searchParams: Promise<{ activated?: string }> }) {
  if (openPilot()) redirect("/questionnaire");
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return <Paused access />;
  return (
    <Access>
      <h1>כניסה למטופלים</h1>
      <p>
        {(await searchParams).activated === "1"
          ? "הסיסמה נשמרה. עכשיו אפשר להיכנס לחשבון."
          : "השאלון והתוצאות האישיות זמינים למי שקיבלו גישה מהמרפאה."}
      </p>
      <Credentials />
      <p>זו הכניסה הראשונה שלכם? שכחתם סיסמה? בקשו מצוות המרפאה שם משתמש וקישור חד־פעמי להגדרת סיסמה.</p>
      <Link className="link" href="/pumps">
        למידע על המשאבות בלי כניסה לחשבון
      </Link>
    </Access>
  );
}
