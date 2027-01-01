import {Care} from "../../care";
import {planLabel} from "@/lib/follow-up";
import { RecordDialog } from "../../record-dialog";
import { staffGuide } from "@/lib/staff-knowledge";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { AnswerRows } from "@/components/answer-list";
import { DIABETES_TYPES, PREGNANCY, pregnancyConflict, reconcilePregnancy, ageOn } from "@/lib/clinical";
import { formatBirth, formatDayTime } from "@/lib/dates";
import { RULES_VERSION, matchPumps, talkingPoints, type Match } from "@/lib/matching";
import { audit, findPatient, patientHistory } from "@/lib/patients";
import { activeHistory, nextManualStep, STEPS, stepLabel, trialDaysLeft } from "@/lib/progress";
import { SENSOR_PAIRING, findPump } from "@/lib/pumps";
import { summaryQuestions, answerLabel } from "@/lib/questions";
import { requireStaff } from "@/lib/staff-auth";
import { Results } from "@/components/results";
import { resultHistory } from "@/lib/results";
import { isCurrent } from "@/lib/report";
import { accounts, decisions } from "@/lib/db/schema";
import { getDb } from "@/lib/db/client";
import { eq, desc } from "drizzle-orm";
import { markStep, reassess } from "@/app/staff/actions";
import { ChooseForm, ClinicalForm, SendPanel } from "./panels";

export const metadata: Metadata = { title: "תיק" };

const LEVEL = {
  fits: { label: "לא נמצאה מגבלה בכללי הטיוטה", tag: "tag" },
  check: { label: "צריך לברר", tag: "tag tag-warn" },
  blocked: { label: "לא מתאימה כרגע", tag: "tag tag-stop" },
} as const;

export default async function PatientPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireStaff();
  const found = await findPatient(me, (await params).id);
  if (!found) notFound();
  const { patient, clinic, responsible } = found;
  await audit(me.id, patient.id, "צפייה");
  const db = await getDb();
  const [{ events: allEvents, messages, audit: log }, history, [account], choices] = await Promise.all([
    patientHistory(patient.id),
    resultHistory(db, patient.id),
    db.select({ active: accounts.active }).from(accounts).where(eq(accounts.patientId, patient.id)),
    db.select({ id: decisions.id, createdAt: decisions.createdAt, pump: decisions.pump, reason: decisions.reason })
      .from(decisions).where(eq(decisions.patientId, patient.id)).orderBy(desc(decisions.createdAt)),
  ]);
  const events = activeHistory(allEvents,patient.episode);
  const active = new Set(events);
  const archived = allEvents.filter(e=>!active.has(e));
  const done = new Map(events.map((e) => [e.type, e]));
  const latest = history[0];
  const current = latest && isCurrent(latest, patient.revision);
  const guide = latest && process.env.PAUSE_STAFF_LIBRARY !== "1" ? staffGuide() : undefined;
  const matches = matchPumps(patient.clinical, patient.birthDate, patient.answers);
  const points = talkingPoints(patient.answers);
  const c = patient.clinical;
  const next = nextManualStep(done);
  const left = trialDaysLeft(done.get("connected")?.at);

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1>
            {patient.firstName} {patient.lastName}
          </h1>
          <p className="mt-1 text-soft">
            גיל {ageOn(patient.birthDate)} (<bdi>{formatBirth(patient.birthDate)}</bdi>). {clinic.name}, באחריות{" "}
            {responsible.name}
          </p>
          <p className="text-soft">
            {patient.phone && <bdi>{patient.phone}</bdi>} {patient.email && <bdi>{patient.email}</bdi>}
          </p>
        </div>
        <div className="no-print">
          <PrintButton label="הדפסת סיכום" />
        </div>
      </header>

      <section className="panel no-print" aria-labelledby="progress">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="progress">התקדמות</h2>
          {next && (
            <form action={markStep.bind(null, patient.id,patient.episode)}>
              <input type="hidden" name="step" value={next.type} />
              <button className="btn btn-quiet">סימון כבוצע: {next.label}</button>
            </form>
          )}
        </div>
        <ol className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-5">
          {STEPS.map((s) => {
            const e = done.get(s.type);
            return (
              <li key={s.type} className={`border-t-4 pt-2 ${e ? "border-brand" : "border-line text-soft"}`}>
                <span className="block font-medium">{s.label}</span>
                <span className="text-sm text-soft">{e ? formatDayTime(e.at) : "עוד לא"}</span>
              </li>
            );
          })}
        </ol>
        {left != null && (
          <p className="mt-4">
            <span className="tag tag-warn">ימים שנשארו להחזרת המשאבה בתקופת הניסיון: {left}</span>
          </p>
        )}
      </section>

      {archived.length>0 && <RecordDialog title="תקופות מעקב קודמות">
        {archived.map((e,i)=><p key={i}>תקופה {e.episode+1} · {formatDayTime(e.at)} · {planLabel(e.type) ?? stepLabel(e.type)} · {e.detail} · {e.by}</p>)}
      </RecordDialog>}
      <Care key={patient.episode} episode={patient.episode} id={patient.id} chosen={!!patient.chosenPump} events={events}/>
      <SendPanel active={!!account?.active} patientId={patient.id} hasPhone={!!patient.phone} hasEmail={!!patient.email} />

      <section aria-labelledby="matches" className="grid gap-4">
        <div>
          <h2 id="matches">התאמת המשאבות</h2>
          <p className="text-soft">
            {patient.submittedAt
              ? current
                ? "הדגמים מדורגים לפי ההעדפות בשאלון."
                : "הדירוג יופיע אחרי חישוב מחדש."
              : "השאלון עדיין לא התקבל, ולכן התמונה חלקית."}{" "}
            זו הצעה לשיחה, לא החלטה. הכללים ({RULES_VERSION}) עדיין לא אושרו.
          </p>
        </div>
        {pregnancyConflict(c) && <p role="alert">{reconcilePregnancy}</p>}
        {latest ? (
          <>
            {!current && (
              <div className="panel grid gap-3">
                <p role="alert">הנתונים או הכללים השתנו. התוצאה הקודמת מוסתרת מהמטופלים עד לבדיקה חוזרת.</p>
                <h3>תצוגה מקדימה לפי הנתונים החדשים</h3>
                <ul className="grid gap-3 md:grid-cols-2">
                  {matches.map((m) => (
                    <MatchCard key={m.pump.id} match={m} />
                  ))}
                </ul>
                {!pregnancyConflict(c) && <form action={reassess.bind(null, patient.id, patient.revision)}>
                  <button className="btn btn-main">חישוב מחדש לפי הנתונים המעודכנים</button>
                </form>}
              </div>
            )}
            {current && <Results guide={guide} report={latest.report} />}
            {history.slice(current ? 1 : 0).map((r) => (
              <RecordDialog key={r.id} title={"תוצאה קודמת · "+formatDayTime(r.createdAt)}>
                <Results guide={guide} report={r.report} />
              </RecordDialog>
            ))}
          </>
        ) : (
          <>
            <p className="text-soft">תצוגה מקדימה לצוות בלבד לפי הנתונים הזמינים כעת</p>
            <ul className="grid gap-4 md:grid-cols-2">
              {matches.map((m) => (
                <MatchCard key={m.pump.id} match={m} />
              ))}
            </ul>
          </>
        )}
        {points.length > 0 && (
          <div className="panel">
            <h3 className="mb-2 text-lg">נושאים לשיחה</h3>
            <ul className="list-disc space-y-1 ps-5">
              {points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="choice">
        <h2 id="choice" className="mb-3">
          בחירת המשאבה
        </h2>
        {choices.length > 1 && (
          <RecordDialog title="בחירות קודמות">
            {choices.slice(1).map((c) => (
              <p key={c.id}>
                {formatDayTime(c.createdAt)} · {findPump(c.pump)?.short} · {c.reason}
              </p>
            ))}
          </RecordDialog>
        )}
        {patient.chosenPump && (
          <p className="mb-4 text-lg">
            <strong>
              <bdi>{findPump(patient.chosenPump)?.short}</bdi>
            </strong>
            . {patient.chosenReason}
          </p>
        )}
        <div className="no-print">
          {patient.submittedAt && done.has("discussed") && !pregnancyConflict(c) &&
            (current || (!latest && patient.questionnaireVersion===1)) ? <ChooseForm
            key={`${patient.revision}|${latest?.id ?? "manual"}`}
            legacy={!latest}
            seen={{revision:patient.revision, episode:patient.episode,resultId:latest?.id ?? null,previousId:choices[0]?.id ?? null}}
            patientId={patient.id}
            options={matches.map((m) => ({ id: m.pump.id, name: m.pump.short }))}
            chosen={patient.chosenPump}
            reason={patient.chosenReason}
          /> : <p>לבחירה נדרשים שאלון שהוגש, תיעוד שיחה ובדיקת הנתונים העדכניים.</p>}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className="panel" aria-labelledby="answers">
          <h2 id="answers" className="mb-2">
            התשובות בשאלון
          </h2>
          {patient.previousDraft && (
            <RecordDialog title="טיוטה מהשאלון הקודם">
              {Object.entries(patient.previousDraft).map(([key, v]) => {
                const q = summaryQuestions({}, 1).find((x) => x.id === key);
                return q ? (
                  <p key={key}>
                    {q.title} {answerLabel(q, v)}
                  </p>
                ) : null;
              })}
            </RecordDialog>
          )}
          <AnswerRows answers={patient.answers} version={patient.questionnaireVersion} />
        </section>
        <section className="panel" aria-labelledby="clinical">
          <h2 id="clinical" className="mb-3">
            נתונים רפואיים
          </h2>
          <p className="mb-3">
            סוכרת {DIABETES_TYPES[c.diabetesType]}. {c.dailyUnits ? `${c.dailyUnits} יחידות ביום` : "לא הוזן מינון יומי"}.{" "}
            {c.weightKg ? `${c.weightKg} ק״ג` : "לא הוזן משקל"}. {c.pregnancy !== "no" && `${PREGNANCY[c.pregnancy]}.`}
          </p>
          <RecordDialog key={patient.revision} title="עריכה">
            <div className="pt-4">
              <ClinicalForm revision={patient.revision} patientId={patient.id} value={c} />
            </div>
          </RecordDialog>
        </section>
      </div>

      <RecordDialog title="הודעות ויומן גישה">
        <div className="grid gap-6 pt-4 lg:grid-cols-2">
          <div>
            <h3 className="mb-2">הודעות (הדמיה, לא נשלחו)</h3>
            <ul className="grid gap-3">
              {messages.map((m) => (
                <li key={m.id} className="rounded-lg bg-paper p-3 text-sm">
                  <p className="text-soft">
                    {formatDayTime(m.createdAt)}, אל <bdi>{m.recipient}</bdi>
                  </p>
                  {m.subject && <p className="font-medium">{m.subject}</p>}
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </li>
              ))}
              {!messages.length && <li className="text-soft">אין הודעות.</li>}
            </ul>
          </div>
          <div>
            <h3 className="mb-2">צפיות ושינויים</h3>
            <ul className="grid gap-1 text-sm">
              {log.map((a, i) => (
                <li key={i}>
                  {formatDayTime(a.at)}: {a.by}, {a.action}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </RecordDialog>
      <p className="no-print text-sm text-soft">השלב האחרון שנרשם: {planLabel(events.at(-1)?.type??"")??stepLabel(events.at(-1)?.type ?? "created")}</p>
    </div>
  );
}

function MatchCard({ match: { pump, level, findings } }: { match: Match }) {
  const group = (kind: string) => findings.filter((f) => f.kind === kind);
  const sections = [
    { title: "פוסל", items: group("block"), mark: "text-alert" },
    { title: "לברר", items: group("check"), mark: "text-sun-ink" },
    { title: "בעד", items: group("plus"), mark: "text-brand" },
    { title: "נגד", items: group("minus"), mark: "text-soft" },
  ].filter((s) => s.items.length);
  return (
    <li className="panel grid content-start gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl">
          <bdi>{pump.short}</bdi>
        </h3>
        <span className={LEVEL[level].tag}>{LEVEL[level].label}</span>
      </div>
      <p className="text-sm text-soft">
        חיישן: <bdi>{SENSOR_PAIRING[pump.id].join(" / ")}</bdi>
      </p>
      {sections.map((s) => (
        <div key={s.title} className="grid grid-cols-[3.2rem_1fr] gap-2">
          <span className={`font-semibold ${s.mark}`}>{s.title}</span>
          <ul className="grid gap-1">
            {s.items.map((f) => (
              <li key={f.rule}>{f.text}</li>
            ))}
          </ul>
        </div>
      ))}
      {!sections.length && <p className="text-soft">אין הערות.</p>}
    </li>
  );
}
