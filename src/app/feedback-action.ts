"use server";
import { count, gt } from "drizzle-orm";
import { logFailure } from "@/lib/db/safe";
import { getDb } from "@/lib/db/client";
import { feedback } from "@/lib/db/schema";
import { MAX_LENGTH, pageLabel } from "@/lib/feedback";

/** Anyone can write here without signing in, so a flood stops at this many comments a day. */
const DAILY_LIMIT = 300;

export type FeedbackResult = { sent: true } | { sent: false; error: string } | null;

export async function sendFeedback(page: string, _: FeedbackResult, form: FormData): Promise<FeedbackResult> {
  const text = String(form.get("text") ?? "").trim();
  if (!text) return { sent: false, error: "עוד לא כתבתם הערה." };
  if (text.length > MAX_LENGTH) return { sent: false, error: "ההערה ארוכה מדי. נסו לקצר אותה." };
  try {
    const db = await getDb();
    const [today] = await db.select({ n: count() }).from(feedback).where(gt(feedback.createdAt, new Date(Date.now() - 86_400_000)));
    if (today!.n >= DAILY_LIMIT) return { sent: false, error: "קיבלנו היום הרבה הערות, ולכן ההערה שלכם לא נשמרה. נסו שוב מחר." };
    await db.insert(feedback).values({ page: pageLabel(String(page)), text });
    return { sent: true };
  } catch {
    logFailure("feedback");
    return { sent: false, error: "לא הצלחנו לשמור את ההערה. נסו שוב בעוד רגע." };
  }
}
