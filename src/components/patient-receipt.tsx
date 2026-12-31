import Link from "next/link";
import type { patients } from "@/lib/db/schema";
import { getDb } from "@/lib/db/client";
import { Ranking } from "@/components/ranking";
import { resultHistory } from "@/lib/results";
import { isCurrent } from "@/lib/report";
import { AnswerList } from "@/components/answer-list";
import { Icon } from "@/components/icon";
import { PreferenceSummary, PrintSummary } from "./preference-summary";

type Patient = Pick<typeof patients.$inferSelect, "id" | "revision" | "answers" | "questionnaireVersion">;

export async function PatientReceipt({
  patient,
  clinic,
  children,
}: {
  patient: Patient;
  clinic?: { name: string; phone: string };
  children?: React.ReactNode;
}) {
  const showResults = process.env.DEMO_DATA !== "off" && process.env.HIDE_RESULTS !== "1";
  const [result] = showResults ? await resultHistory(await getDb(), patient.id).limit(1) : [];
  return (
    <div className="wrap grid max-w-5xl gap-6 receipt">
      <div className="grid gap-3">
        <span className="grid size-16 place-items-center rounded-full bg-mint text-brand">
          <Icon name="check" size={34} />
        </span>
        <h1>תודה, השאלון נשלח</h1>
        <p className="text-lg">
          צוות המרפאה יעבור על התשובות ויתאם איתכם שיחה. את המשאבה תבחרו יחד, לפי מה שחשוב לכם ולפי המצב הרפואי.
        </p>
        {clinic && (
          <p>
            יש לכם שאלות? {clinic.name},{" "}
            <a href={`tel:${clinic.phone}`} className="link">
              <bdi>{clinic.phone}</bdi>
            </a>
          </p>
        )}
      </div>
      <PreferenceSummary answers={patient.answers} />
      {result && isCurrent(result, patient.revision) ? (
        <Ranking report={result.report} />
      ) : (
        <p className="panel">את תוצאות ההתאמה תוכלו לברר עם צוות המרפאה.</p>
      )}
      <AnswerList version={patient.questionnaireVersion} answers={patient.answers} />
      <PrintSummary />
      <div className="no-print flex flex-wrap gap-3">
        <Link href="/compare" className="btn btn-quiet">
          להשוואה בין המשאבות
        </Link>
        {children}
      </div>
    </div>
  );
}
