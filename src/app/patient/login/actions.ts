"use server";
import { openPilot } from "@/lib/pilot";
import { redirect } from "next/navigation";
import { activate, patientLogin, currentPatient } from "@/lib/invites";
import { recordStep } from "@/lib/patients";

export async function authenticate(token: string | null, _: string | null, data: FormData) {
  if (openPilot()) redirect("/questionnaire");
  const username = String(data.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(data.get("password") ?? "");
  if (password.length > 256 || username.length > 64) return "בדקו את פרטי הכניסה.";
  if (token) {
    if (password.trim().length < 12 || data.get("confirm") !== password) return "בחרו סיסמה של 12 תווים לפחות והקלידו אותה שוב.";
    if (!(await activate(token, username, password)))
      return "בדקו את שם המשתמש. אם הקישור כבר לא פעיל, פנו למרפאה לקבלת קישור חדש.";
    redirect("/patient/login?activated=1");
  }
  if (!(await patientLogin(username, password)))
    return "לא הצלחנו להיכנס. בדקו את הפרטים. אחרי כמה ניסיונות שגויים צריך להמתין 15 דקות.";
  const patient = await currentPatient();
  if (patient) await recordStep(patient.id, "opened");
  redirect("/questionnaire");
}
