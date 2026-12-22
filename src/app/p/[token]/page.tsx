import type { Metadata } from "next";
import { findInvite } from "@/lib/invites";
import { OpenForm } from "./open-form";

export const metadata: Metadata = { title: "כניסה לשאלון" };

export default async function OpenLink({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!(await findInvite(token))) {
    return (
      <div className="wrap grid max-w-lg gap-3">
        <h1>הקישור הזה כבר לא פעיל</h1>
        <p>ייתכן שפג התוקף שלו, או שתאריך הלידה הוזן לא נכון כמה פעמים. אפשר לבקש מצוות המרפאה קישור חדש.</p>
      </div>
    );
  }
  return (
    <div className="wrap grid max-w-lg gap-6">
      <div className="grid gap-3">
        <h1>ברוכים הבאים</h1>
        <p className="text-lg">כדי לשמור על הפרטיות שלכם, הזינו את תאריך הלידה. אם אתם ממלאים בשביל ילד או ילדה, הזינו את תאריך הלידה שלהם.</p>
      </div>
      <OpenForm token={token} />
    </div>
  );
}
