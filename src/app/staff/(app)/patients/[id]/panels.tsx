"use client";
import { startTransition, useActionState, useState, useTransition } from "react";
import {
  choosePump,
  disablePatient,
  sendLink,
  updateClinical,
  type DecisionContext,
  type Sent,
} from "@/app/staff/actions";
import { CRITERIA, PREGNANCY, DIABETES_TYPES, type ClinicalFacts } from "@/lib/clinical";
import { ChoiceGroup } from "../../choices";
import { ClinicalFields } from "../../clinical-fields";

export function SendPanel({
  patientId,
  hasPhone,
  hasEmail,
  active,
}: {
  active: boolean;
  patientId: string;
  hasPhone: boolean;
  hasEmail: boolean;
}) {
  const [sent, setSent] = useState<Sent | null>(null);
  const [pending, start] = useTransition();
  const send = (channel: "qr" | "sms" | "email") => {
    if (
      (sent || active) &&
      !window.confirm("להנפיק קישור חדש? הסיסמה והקישור הקודמים יבוטלו וכל החיבורים לחשבון ייסגרו.")
    )
      return;
    start(async () => setSent(await sendLink(patientId, channel)));
  };
  return (
    <section className="panel no-print grid gap-4" aria-labelledby="send">
      <div>
        <h2 id="send">גישה לחשבון המטופל</h2>
        <p className="text-soft">
          {active ? "החשבון פעיל. " : ""}אחרי אימות הזהות, מסרו את שם המשתמש בנפרד מהקישור. הקישור חד־פעמי ותקף לשעה.
          קישור חדש מאפס את הסיסמה ומנתק את החשבון.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-main" disabled={pending} onClick={() => send("qr")}>
          הצגת קוד QR
        </button>
        <button className="btn btn-quiet" disabled={pending || !hasPhone} onClick={() => send("sms")}>
          הדמיית SMS
        </button>
        <button className="btn btn-quiet" disabled={pending || !hasEmail} onClick={() => send("email")}>
          הדמיית אימייל
        </button>
        <button
          className="link text-alert"
          disabled={pending}
          onClick={() => {
            if (window.confirm("לבטל את הגישה ולנתק את החשבון?"))
              start(async () => {
                const saved = await disablePatient(patientId);
                setSent(saved ? null : { error: "ביטול הגישה לא אושר. בדקו שוב את מצב החשבון." });
              });
          }}
        >
          ביטול גישה
        </button>
      </div>
      <div aria-live="polite">
        {sent && "error" in sent && <p className="text-alert">{sent.error}</p>}
        {sent && !("error" in sent) && (
          <div className="grid justify-items-start gap-3 rounded-xl bg-paper p-4">
            <p>
              שם משתמש למסירה בנפרד <strong dir="ltr">{sent.username}</strong>
            </p>
            {sent.qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <>
                <img src={sent.qr} alt="קוד QR להפעלת החשבון" className="w-64 max-w-full rounded-lg" />
                <p>סרקו את הקוד עם מצלמת הטלפון.</p>
              </>
            ) : (
              <>
                <p className="text-sm text-soft">
                  כך תיראה ההודעה אל <bdi>{sent.to}</bdi>. באתר ההדגמה היא לא נשלחת.
                </p>
                <p className="whitespace-pre-wrap break-words">{sent.body}</p>
              </>
            )}
            <a className="link break-all text-sm" dir="ltr" href={sent.url} target="_blank" rel="noreferrer">
              {sent.url}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export function ClinicalForm({
  patientId,
  revision,
  value,
}: {
  patientId: string;
  revision: number;
  value: ClinicalFacts;
}) {
  const [state, action, pending] = useActionState(updateClinical.bind(null, patientId, revision), null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      key={JSON.stringify(value)}
      className="grid gap-4"
    >
      <ClinicalFields value={value} />
      {state && typeof state === "object" ? (
        <div role="alert" className="panel">
          <strong>התיק השתנה. העריכה שלכם נשארה בטופס ולא נשמרה. השוו ורעננו לפני עריכה נוספת.</strong>
          <p>
            בתיק כעת · {DIABETES_TYPES[state.current.diabetesType]} · {PREGNANCY[state.current.pregnancy]}
            {" · "}
            {state.current.dailyUnits ?? "—"} יחידות ביום · {state.current.weightKg ?? "—"} ק״ג
          </p>
          <p>
            אינסולין קצר טווח {state.current.rapidInsulin6m ? "כן" : "לא אושר"} · זכאות לניטור{" "}
            {state.current.cgmEntitlement ? "כן" : "לא אושרה"}
            {" · "}המלצת מומחה {state.current.diabetesRecommendation ? "כן" : "לא אושרה"}
          </p>
          <p>תנאים שסומנו · {state.current.criteria.map((k) => CRITERIA[k]).join(", ") || "אין"}</p>
        </div>
      ) : (
        <Result state={state} />
      )}
      <button className="btn btn-main justify-self-start" disabled={pending}>
        {pending ? "שומרים…" : "שמירה"}
      </button>
    </form>
  );
}

export function ChooseForm({
  seen,
  legacy,
  patientId,
  options,
  chosen,
  reason,
}: {
  patientId: string;
  seen: DecisionContext;
  legacy: boolean;
  options: { id: string; name: string }[];
  chosen: string | null;
  reason: string | null;
}) {
  const [state, action, pending] = useActionState(choosePump.bind(null, patientId, seen), null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      key={`${chosen}|${reason}`}
      className="grid gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
        <ChoiceGroup label="משאבה" name="pump" options={options} value={chosen ?? ""} required />
        <label className="field">
          <span>למה בחרתם בה?</span>
          <input name="reason" maxLength={500} defaultValue={reason ?? ""} />
        </label>
      </div>
      {legacy && (
        <label>
          <input type="checkbox" name="legacy" required /> בדקתי ידנית את השאלון הישן ללא דוח ותיעדתי את הנימוק
        </label>
      )}
      {chosen && (
        <label>
          <input type="checkbox" name="switch" /> במעבר לדגם אחר יש לפתוח תקופת מעקב חדשה. תיקון הנימוק באותו דגם שומר
          את המעקב.
        </label>
      )}
      <Result state={state} />
      <button className="btn btn-main justify-self-start" disabled={pending}>
        {pending ? "שומרים…" : chosen ? "עדכון הבחירה" : "שמירת הבחירה"}
      </button>
    </form>
  );
}

function Result({ state }: { state: string | null }) {
  if (!state) return null;
  return state === "saved" ? (
    <p role="status" className="text-brand">
      נשמר.
    </p>
  ) : (
    <p role="alert" className="text-alert">
      {state}
    </p>
  );
}
