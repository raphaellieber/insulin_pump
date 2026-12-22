import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { Icon } from "@/components/icon";
import { PrintButton } from "@/components/print-button";
import { getDb } from "@/lib/db/client";
import { clinics } from "@/lib/db/schema";
import { currentPatient } from "@/lib/invites";
import { QUESTIONS, answerLabel } from "@/lib/questions";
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
      <section className="panel" aria-labelledby="mine">
        <h2 id="mine" className="mb-2">התשובות שלכם</h2>
        <dl className="divide-y divide-line">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="py-2.5"><dt className="text-sm text-soft">{q.title}</dt><dd className="font-medium whitespace-pre-wrap">{answerLabel(q, patient.answers[q.id])}</dd></div>
          ))}
        </dl>
      </section>
      <div className="no-print flex flex-wrap gap-3">
        <PrintButton label="הדפסת התשובות" />
        <Link href="/compare" className="btn btn-quiet">להשוואה בין המשאבות</Link>
        <form action={leave}><button className="btn btn-quiet">יציאה</button></form>
      </div>
    </div>
  );
}
