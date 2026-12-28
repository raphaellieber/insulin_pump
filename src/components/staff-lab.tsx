"use client";
import { useMemo, useLayoutEffect, useRef, useState } from "react";
import type { StaffGuide } from "@/lib/staff-knowledge";
import type { PumpId } from "@/lib/pump-types";
import { withPatient } from "@/lib/simulation";
import { atStep, walkthrough } from "@/lib/staff-walkthrough";
import type { Instrument } from "@/lib/instrument";
import { findPump } from "@/lib/pumps";
import { DeviceConsole } from "@/app/pumps/[id]/practice/console";
import { MealComparison } from "./virtual-patient";
import { PracticeMode } from "./practice-mode";
import { InstrumentView } from "./instrument";
import { Icon } from "./icon";

type Props = {
  topic: string;
  title: string;
  models: StaffGuide["models"];
  device: PumpId;
  choose: (id: PumpId) => void;
};
type Session = { complete?: boolean; s: Instrument; step: number; mistake: boolean; demo: boolean };
type Mode = "learn" | "practice";

export function StaffLab({ topic, title, models, device, choose }: Props) {
  const [mode, setMode] = useState<Mode>("learn");
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const key = device + mode;
  const plan = useMemo(() => walkthrough(device, topic), [device, topic]);
  const guided = mode === "learn";
  const initial = {
    s: { ...(guided ? plan.start : withPatient(plan.start)), learning: guided, speed: 1 },
    step: 0,
    mistake: false,
    demo: false,
  };
  const session = sessions[key] ?? initial;
  const { s, step, mistake, demo } = session;
  const current = plan.steps[step];
  const [hints, setHints] = useState(true);
  const hint = guided && hints ? current?.control : "";
  const model = models.find((m) => m.id === device)!;
  const bench = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const input =
    device === "minimed-780g"
      ? "נווטו בחצים ובחרו בכפתור המרכזי."
      : device === "omnipod-5"
        ? "געו במסך השלט."
        : device === "tandem-mobi"
          ? "געו במסך האפליקציה."
          : "געו במסך המשאבה.";
  function update(next: Session) {
    setSessions((prev) => ({ ...prev, [key]: { ...next, complete: !next.demo && next.step === plan.steps.length } }));
  }
  function press(next: Instrument) {
    if (!current) {
      update({ ...session, s: next });
      return;
    }
    if (guided) {
      if (!atStep(next, current.after)) {
        update({ ...session, mistake: true });
        return;
      }
      update({ s: next, step: step + 1, mistake: false, demo });
    } else {
      // In freestyle the lesson is an optional observation. Other controls always run.
      update({ s: next, step: atStep(next, current.after) ? step + 1 : step, mistake: false, demo });
    }
  }
  // Reveal the active row within the controller itself. Never move the lesson page.
  useLayoutEffect(() => {
    if (!guided) return;
    const button = bench.current?.querySelector<HTMLElement>("[data-glow=true]");
    const menu = button?.closest<HTMLElement>(".device-list");
    if (button && menu) {
      const rect = button.getBoundingClientRect(),
        frame = menu.getBoundingClientRect();
      if (rect.top < frame.top + 3 || rect.bottom > frame.bottom - 3)
        menu.scrollTop += rect.top - frame.top - (frame.height - rect.height) / 2;
    }
    const row = list.current?.querySelector<HTMLElement>("[aria-current=step]");
    if (row && list.current)
      list.current.scrollTop = Math.max(0, row.offsetTop - list.current.clientHeight / 2 + row.offsetHeight / 2);
  }, [step, device, mode, hint]);
  return (
    <section className="staff-lab live-lab" aria-label="תרגול בפרק" data-topic={topic} data-mode={mode} data-complete={!current}>
      <header className="lab-heading">
        <div>
          <h2>תרגול על המכשיר</h2>
          <p>הדמיה מקוצרת בלבד. המסכים, הערכים וזמני ההתראות בדויים. אין לבצע במקביל על משאבה טיפולית.</p>
          <p>
            {title} · <bdi>{model.short}</bdi>
          </p>
        </div>
        <PracticeMode free={!guided} change={(free) => setMode(free ? "practice" : "learn")} />
      </header>
      {models.length > 1 && (
        <div className="lab-models" role="group" aria-label="דגם לתרגול">
          {models.map((m) => (
            <button key={m.id} aria-pressed={m.id === device} onClick={() => choose(m.id)}>
              <bdi>{m.short}</bdi>
              {sessions[m.id + mode]?.complete && <Icon name="check" size={15} />}
            </button>
          ))}
        </div>
      )}
      {!guided ? (
        <div className="staff-free">
          <div className="lab-cue" aria-live="polite">
            <small>{current ? "משימת הפרק לבחירה · כל הפקדים זמינים" : "המשימה הושלמה"}</small>
            <strong>{current ? plan.goal : plan.check}</strong>
          </div>
          <div className="lab-actions">
            <button onClick={() => update(initial)}>התחלה מחדש של תרחיש הפרק</button>
            <button onClick={() => setMode("learn")}>חזרה להדרכה</button>
          </div>
          <DeviceConsole key={key} pump={findPump(device)!} state={s} update={press} reset={() => update(initial)} />
          {plan.outside && (
            <p className="lab-outside">
              <strong>בהדרכה המעשית · </strong>
              {plan.outside}
            </p>
          )}
        </div>
      ) : (
        <div className="lab-work">
          <div className="lab-goal">
            <strong>{plan.goal}</strong> {input}
          </div>
          <div className="lab-cue" aria-live="polite" aria-atomic>
            {current ? (
              <>
                <small>
                  שלב {step + 1} מתוך {plan.steps.length}
                </small>
                <strong>
                  {hints || mistake ? (
                    <>
                      {" "}
                      {mistake && "נסו שוב · "}לחצו על <bdi>{current.label.replace(/ · —$/, "")}</bdi>
                    </>
                  ) : (
                    "נסו את הצעד הבא במכשיר"
                  )}
                </strong>
                <progress max={plan.steps.length} value={step} aria-label="התקדמות במשימה" />
              </>
            ) : (
              <>
                <small>{demo ? "ההדגמה הסתיימה" : "המשימה הושלמה"}</small>
                <strong>{plan.check}</strong>
              </>
            )}
          </div>
          <div className="bench" ref={bench}>
            <InstrumentView key={key} state={s} update={press} hint={hint} />
          </div>
          <div className="lab-actions">
            <button onClick={() => update(initial)}>איפוס</button>
            {step > 0 && (
              <button
                onClick={() =>
                  update({ s: step === 1 ? initial.s : plan.steps[step - 2]!.after, step: step - 1, mistake: false, demo })
                }
              >
                צעד אחורה
              </button>
            )}
            {current && (
              <button aria-pressed={hints} onClick={() => setHints(!hints)}>
                {hints ? "הסתרת רמזים" : "הצגת רמזים"}
              </button>
            )}
            {current && (
              <button onClick={() => update({ s: current.after, step: step + 1, mistake: false, demo: true })}>הדגמת הצעד</button>
            )}
            {!current && <button onClick={() => setMode("practice")}>נסו בלי הכוונה</button>}
          </div>
          <div className="lab-explanation">
            {!current && topic === "meal" && <MealComparison />}
            {s.notice && <p role="status">{s.notice}</p>}
            {hints && (
              <ol ref={list} className="lab-steps" aria-label="שלבי התרגול">
                {plan.steps.map((item, i) => (
                  <li key={i} aria-current={step === i ? "step" : undefined} data-done={i < step}>
                    <span>{i < step ? <Icon name="check" size={14} /> : i + 1}</span>
                    <bdi>{item.label.replace(/ · —$/, "")}</bdi>
                  </li>
                ))}
              </ol>
            )}
            {plan.outside && (
              <p className="lab-outside">
                <strong>בהדרכה המעשית · </strong>
                {plan.outside}
              </p>
            )}
          </div>
        </div>
      )}
      <p className="lab-note">
        הדמיה עם נתונים בדויים · <bdi>{model.system.edition}</bdi>. המסכים והשלבים מקוצרים ועשויים להשתנות לפי גרסה. אין חיבור
        למשאבה, חישוב מינון או מתן אינסולין.
      </p>
    </section>
  );
}
