import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { AnswerList } from "@/components/answer-list";
import { Icon } from "@/components/icon";
import { PrintButton } from "@/components/print-button";
import { getDb } from "@/lib/db/client";
import { clinics } from "@/lib/db/schema";
import { currentPatient } from "@/lib/invites";
import { leave } from "../actions";

export const metadata: Metadata = { title: "השאלון נשלח" };

export default async function Done() {
  const patient = await currentPatient();
  if (!patient?.submittedAt) redirect("/questionnaire");
  const [clinic] = await (await getDb()).select().from(clinics).where(eq(clinics.id, patient.clinicId));
  return (
    <div className="wrap grid max-w-xl gap-6">
      <div className="grid gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-mint text-brand"><Icon name="check" size={34}/></span>
        <h1>תודה, השאלון נשלח</h1>
        <p className="text-lg">צוות המרפאה יעבור על התשובות ויתאם איתכם שיחה. את המשאבה תבחרו יחד, לפי מה שחשוב לכם ולפי המצב הרפואי.</p>
        <p>יש לכם שאלות? {clinic?.name}, <a href={`tel:${clinic?.phone}`} className="link"><bdi>{clinic?.phone}</bdi></a></p>
      </div>
      <AnswerList answers={patient.answers} />
      <div className="no-print flex flex-wrap gap-3">
        <PrintButton label="הדפסת התשובות" />
        <Link href="/compare" className="btn btn-quiet">להשוואה בין המשאבות</Link>
        <form action={leave}><button className="btn btn-quiet">יציאה</button></form>
      </div>
    </div>
  );
}
