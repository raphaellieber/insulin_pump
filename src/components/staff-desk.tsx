"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { StaffGuide } from "@/lib/staff-knowledge";
import {
  lessons,
  sections,
  curriculumVersion,
  topicSources,
  relatedTopics,
  type Unit,
  type Section,
} from "@/lib/staff-curriculum";
import { findPump } from "@/lib/pumps";
import { FACTS } from "@/lib/pump-types";
import { PumpPortrait } from "./pump-shape";
import { Icon } from "./icon";
import { exercises, recordChoice, type Attempts } from "@/lib/staff-assessment";
import { EVIDENCE_VERSION } from "@/lib/report";

const StaffLab = dynamic(() => import("./staff-lab").then((m) => m.StaffLab), {
  loading: () => (
    <div className="lab-loading no-print" role="status">
      טוענים את הסימולטור…
    </div>
  ),
});

type Model = StaffGuide["models"][number];
const groups = Object.keys(sections) as Section[];
const symbols: Record<Section, string> = {
  teach: "M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14",
  daily: "M12 2a10 10 0 1 0 .01 0 M12 6v6l4 2",
  settings:
    "M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10 M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M6 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  trouble: "M10 4q2-3 4 0l8 14q1 3-2 3H4q-3 0-2-3z M12 9v4m0 4v.1",
  complex: "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M19 6v8 M15 10h8",
  safety: "M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6",
  reports: "M3 3v17h18M6 14l4-5 4 3 6-7",
  cases: "M8 4H5q-2 0-2 2v14q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8z M8 13l3 3 5-5",
};
function Glyph({ path }: { path: string }) {
  return (
    <svg
      aria-hidden
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}
function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[״"'׳:־+\-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function rank(u: Unit, term: string) {
  if (normalize(u.title).includes(term)) return 4;
  if (normalize(u.aliases ?? "").includes(term)) return 3;
  if (normalize(u.question).includes(term)) return 2;
  return u.quiz ? 0 : 1;
}
function words(m: Model, u: Unit) {
  const daily = u.daily && m.daily[u.daily];
  return [
    m.short,
    m.system.name,
    u.device?.[m.id],
    u.detail && m.data[u.detail],
    daily && [daily.short, ...daily.more].join(" "),
    ...(u.facts ?? []).map((k) => m.facts[k].text),
  ].join(" ");
}
function modelSections(m: Model, u: Unit, guide: StaffGuide) {
  const data: [string, string][] = [];
  if (u.device) data.push(["במכשיר", u.device[m.id]]);
  if (u.detail) data.push([guide.topics[u.detail], m.data[u.detail]]);
  if (["learn", "settings", "starting", "correction", "targets"].includes(u.id))
    data.push(["יעד סוכר או טווח יעד", m.system.regular]);
  if (u.id === "correction") data.push(["בשינה", m.data.sleep], ["בפעילות", m.data.activity]);
  if (u.id === "lost") data.push(["בחזרת הקשר", m.data.recovery]);
  if (u.id === "recovery") data.unshift(["בזמן הפער", m.data.lost]);
  if (u.id === "adapt") data.push(["זמן פעיל", m.data.duration], ["תיקון", m.data.correction]);

  return data;
}
function ModelChapter({
  m,
  unit: u,
  guide,
  solo,
  focus,
  rehearse,
}: {
  m: Model;
  unit: Unit;
  guide: StaffGuide;
  solo: boolean;
  focus: () => void;
  rehearse?: () => void;
}) {
  const day = u.daily && m.daily[u.daily];
  const narrative = modelSections(m, u, guide);
  const factKeys = u.facts ?? [];
  const sources = new Map<string, string>();
  for (const k of factKeys) sources.set(m.facts[k].source, FACTS[k]);
  if (day) day.sources.forEach((url, index) => sources.set(url, "הדרכה " + (index + 1)));
  const links = m.refs.filter(
    ([, , topics]) => !topics || topics.some((key) => key === u.id || key === u.reviewId || key === u.detail || key === u.group),
  );
  links.forEach(([label, url]) => sources.set(url, label));
  return (
    <section className="desk-model" data-model={m.id} data-device={m.id}>
      <header>
        <PumpPortrait pump={findPump(m.id)!} className="size-12 shrink-0" />
        <div>
          <h3>
            <bdi>{m.short}</bdi>
          </h3>
          <bdi>{m.system.name}</bdi>
        </div>
        {!solo && (
          <button className="focus-model no-print" onClick={focus} aria-label={"לדגם " + m.short}>
            לדגם <Icon name="left" size={15} />
          </button>
        )}
      </header>
      <div className="model-body">
        {narrative.map(([label, body]) => (
          <div key={label}>
            <h4>{label}</h4>
            <p>{body}</p>
          </div>
        ))}
        {factKeys.map((k) => (
          <div key={k}>
            <h4>{FACTS[k]}</h4>
            <p>{m.facts[k].text}</p>
            {m.facts[k].verify && <p className="verify">{m.facts[k].verify}</p>}
          </div>
        ))}
        {day && (
          <div>
            <h4>הסבר למטופל</h4>
            <p>{day.short}</p>
            <ul>
              {day.more.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            {day.verify && <p className="verify">{day.verify}</p>}
          </div>
        )}
        {rehearse && (
          <button className="training-link no-print" onClick={rehearse}>
            <Icon name="play" size={17} />
            תרגול בפרק · <bdi>{m.short}</bdi>
          </button>
        )}
      </div>
      <footer>
        <bdi>{m.system.edition}</bdi>
        <div>
          {[...sources].map(([url, label]) => (
            <a key={url} className="link" target="_blank" rel="noreferrer" href={url}>
              {url === m.system.source ? "מדריך היצרן · " + m.system.chapters : label}
            </a>
          ))}
        </div>
      </footer>
    </section>
  );
}
function TopicSources({ unit: u }: { unit: Unit }) {
  const refs = topicSources(u);
  return (
    <div className="desk-sources">
      <strong>להעמקה</strong>
      {refs.map(([label, url]) => (
        <a className="link" href={url} target="_blank" rel="noreferrer" key={url}>
          {label}
        </a>
      ))}
    </div>
  );
}
function CaseExercise({
  unit,
  choice,
  choose,
  review,
  next,
}: {
  unit: Unit;
  choice?: number;
  choose: (choice: number) => void;
  review: () => void;
  next?: () => void;
}) {
  if (!unit.quiz) return null;
  const { answers, correct } = unit.quiz;
  const answered = choice !== undefined;
  return (
    <section className="case-exercise">
      <h3>{unit.group === "safety" ? "בחרו את הצעד הראשון" : "איזה מידע יעזור יותר לברר את המקרה?"}</h3>
      <div className="case-answers">
        {answers.map((answer, i) => (
          <button key={answer} aria-pressed={choice === i} onClick={() => choose(i)}>
            {answer}
          </button>
        ))}
      </div>
      <div role="status">
        {answered && (
          <p className="case-reason" data-correct={choice === correct}>
            <strong>{choice === correct ? "נכון. " : "נסו שוב. "}</strong>
            {unit.group === "safety" && choice !== correct && <>{answers[correct]}. </>}
            {unit.check}
          </p>
        )}
      </div>
      <p className="print-answer">
        {answers[correct]} · {unit.check}
      </p>
      <p className={answered ? "mt-3" : "print-answer"}>
        <strong>המשך הבירור · </strong>
        {unit.steps[0]}
      </p>
      {answered && (
        <div className="assessment-actions no-print">
          <button className="link" onClick={review}>
            חזרה להסבר בפרק
          </button>
          {choice === correct && next && (
            <button className="link" onClick={next}>
              למקרה הבא ←
            </button>
          )}
        </div>
      )}
    </section>
  );
}
function StepList({ unit }: { unit: Unit }) {
  const [checked, set] = useState<number[]>([]);
  return (
    <div className="session-steps">
      <div className="steps-heading">
        <h3>{unit.group === "cases" ? "מה בודקים בדוח?" : "שלבי העבודה"}</h3>
        <span className="no-print" role="status">
          {checked.length} מתוך {unit.steps.length}
        </span>
        {!!checked.length && (
          <button className="link no-print" onClick={() => set([])}>
            איפוס
          </button>
        )}
      </div>
      <ol>
        {unit.steps.map((step, i) => (
          <li key={step}>
            <label>
              <input
                type="checkbox"
                className="no-print"
                checked={checked.includes(i)}
                onChange={(e) => set(e.target.checked ? [...checked, i] : checked.filter((x) => x !== i))}
              />
              <span>{step}</span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function StaffDesk({ guide, section = "" }: { guide: StaffGuide; section?: string }) {
  const { models } = guide;
  const all = [...lessons, ...exercises(guide)];
  const params = useSearchParams();
  const [q, search] = useState(params.get("q") ?? "");
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const model = models.find((m) => m.id === (params.get("model") ?? section));
  const visible = model ? [model] : models;
  const initial =
    section === "timeline" ? "lost" : section === "cases" ? "case-1" : section === "compare" ? "correction" : "intro";
  const unit =
    all.find((u) => u.id === hash) ?? all.find((u) => u.id === (params.get("topic") ?? initial)) ?? lessons[0]!;
  const related = all.filter((u) => u.group === unit.group);
  const onward = (relatedTopics[unit.id] ?? []).map((id) => lessons.find((lesson) => lesson.id === id)!);
  const challenge = all.find((u) => u.reviewId === unit.id && u.group === "safety");
  const idx = all.indexOf(unit);
  const root = useRef<HTMLElement>(null);
  const reading = useRef<HTMLDivElement>(null);
  const chapter = useRef<HTMLDivElement>(null);
  const pending = useRef<{ id: string; selected: string; index: boolean } | null>(null);
  const [device, setDevice] = useState(models[0]!.id);
  const lab = useRef<HTMLDivElement>(null);
  function rehearse(id: Model["id"]) {
    setDevice(id);
    lab.current?.focus({ preventScroll: true });
    lab.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const modelIntro = useRef<HTMLDivElement>(null);
  function pickTopic() {
    root.current?.focus({ preventScroll: true });
    root.current?.scrollIntoView({ behavior: "instant" });
  }
  function jumpToModels() {
    modelIntro.current?.focus({ preventScroll: true });
    modelIntro.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  const term = normalize(q);
  const matches = term
    ? all
        .filter((u) => {
          const haystack = normalize(
            [
              sections[u.group],
              u.title,
              u.question,
              ...u.steps,
              u.check,
              u.aliases,
              u.emphasis,
              ...visible.map((m) => words(m, u)),
            ].join(" "),
          );
          return term.split(" ").every((w) => haystack.includes(w));
        })
        .sort((a, b) => rank(b, term) - rank(a, term))
    : [];
  // Focus only after Next has committed the selected chapter and replaced search results.
  useLayoutEffect(() => {
    const target = pending.current;
    if (!target || target.id !== unit.id || target.selected !== (model?.id ?? "all") || term) return;
    pending.current = null;
    focusReading(target.index);
  });
  function focusReading(index: boolean) {
    const destination = index ? (window.innerWidth < 900 ? reading.current : root.current) : chapter.current;
    destination?.focus({ preventScroll: true });
    destination?.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function change(id: string, selected = model?.id ?? "all", scroll = true, index = false) {
    if (id === unit.id && selected === (model?.id ?? "all") && !term) {
      pending.current = null;
      if (scroll) focusReading(index);
      return;
    }
    pending.current = scroll ? { id, selected, index } : null;
    const next = new URLSearchParams();
    next.set("topic", id);
    next.set("model", selected);
    window.history.pushState(null, "", "?" + next);
    setHash("");
    if (scroll) search("");
  }
  const [done, mark] = useState<string[]>([]);
  const [attempts, updateAttempts] = useState<Attempts>({});
  const progressKey = "staff-lessons-" + EVIDENCE_VERSION + "-" + curriculumVersion;
  const attemptKey = progressKey + "-answers";
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(attemptKey) ?? "{}");
      if (saved && typeof saved === "object") updateAttempts(saved);
    } catch {}
  }, [attemptKey]);
  useEffect(() => {
    try {
      const raw = JSON.parse(sessionStorage.getItem(progressKey) ?? "[]");
      if (Array.isArray(raw)) mark(raw.filter((t) => typeof t === "string"));
    } catch {}
  }, [progressKey]);
  const scope = (model?.id ?? "all") + "/";
  function choose(answer: number) {
    const updated = recordChoice(attempts, scope + unit.id, answer);
    updateAttempts(updated);
    try {
      sessionStorage.setItem(attemptKey, JSON.stringify(updated));
    } catch {}
  }
  const finished = (u: Unit) =>
    u.quiz ? attempts[scope + u.id]?.latest === u.quiz.correct : done.includes(scope + u.id);
  const showLab = guide.practice && (unit.group !== "safety" || finished(unit));
  const answered = related.filter((u) => attempts[scope + u.id]);
  const firstCorrect = answered.filter((u) => attempts[scope + u.id]?.first === u.quiz?.correct);
  const retry = answered.find((u) => !finished(u));
  const nextCase = [...related.slice(related.indexOf(unit) + 1), ...related.slice(0, related.indexOf(unit))].find(
    (u) => !finished(u),
  );
  function toggle() {
    const next = finished(unit) ? done.filter((k) => k !== scope + unit.id) : [...done, scope + unit.id];
    mark(next);
    try {
      sessionStorage.setItem(progressKey, JSON.stringify(next));
    } catch {}
  }
  const completeCount = all.filter(finished).length;
  return (
    <article ref={root} className="staff-desk" tabIndex={-1} aria-label="מרכז ידע לצוות">
      <header className="desk-head">
        <div className="desk-title">
          <h1>מרכז ידע לצוות</h1>
          <p>טיוטה ללימוד בלבד · ללא אישור קליני</p>
        </div>
        <div className="desk-search no-print">
          <Glyph path="M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M15 15l6 6" />
          <input
            value={q}
            onChange={(e) => search(e.target.value)}
            type="search"
            placeholder="חיפוש נושא, הגדרה או תקלה"
            aria-label="חיפוש במרכז הידע"
            onKeyDown={(e) => {
              if (e.key === "Escape") search("");
              if (e.key === "Enter" && matches.length) change(matches[0]!.id);
            }}
          />
          {q && (
            <button aria-label="ניקוי חיפוש" onClick={() => search("")}>
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
        <button
          className="print-unit no-print"
          disabled={!!term}
          onClick={() => window.print()}
          aria-label="הדפסה של הפרק"
        >
          <Glyph path="M6 8V3h12v5 M6 17H3V8h18v9h-3 M6 14h12v7H6z M17 11h1" />
          הדפסה
        </button>
      </header>
      <nav className="safety-jumps no-print" aria-label="גישה מהירה לפרקי בטיחות">
        <strong>
          <Glyph path={symbols.trouble} /> בטיחות
        </strong>
        <button onClick={() => change("low")}>סוכר נמוך</button>
        <button onClick={() => change("delivery")}>סוכר גבוה או הפסקת מתן</button>
        <button onClick={() => change("duplicate")}>חשד למנה כפולה</button>
      </nav>
      <div className="model-bar no-print" role="group" aria-label="בחירת משאבה">
        <button aria-pressed={!model} onClick={() => change(unit.id, "all", false)}>
          <Icon name="compare" />
          <span>כל המשאבות</span>
        </button>
        {models.map((m) => (
          <button key={m.id} data-device={m.id} aria-pressed={model === m} onClick={() => change(unit.id, m.id, false)}>
            <PumpPortrait pump={findPump(m.id)!} className="size-10 shrink-0" />
            <span>
              <bdi>{m.short}</bdi>
              <small dir="ltr">{m.system.name}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="desk-layout">
        <aside className="desk-rail no-print">
          <nav aria-label="תחומי לימוד">
            {groups.map((g) => (
              <button
                key={g}
                aria-pressed={unit.group === g && !term}
                onClick={() => change(all.find((u) => u.group === g)!.id, undefined, true, true)}
              >
                <Glyph path={symbols[g]} />
                {sections[g]}
                <small>{all.filter((u) => u.group === g).length}</small>
              </button>
            ))}
          </nav>
          <div className="learning-meter">
            <div>
              <strong>התקדמות בלשונית</strong>
              <bdi>
                {completeCount} / {all.length}
              </bdi>
            </div>
            <progress value={completeCount} max={all.length} aria-label="פרקים שסומנו כנלמדו" />
            <p>{model ? <bdi>{model.short}</bdi> : "כל המשאבות"} · לימוד ותרגול עצמי</p>
          </div>
          <button
            className="link resume-lesson"
            onClick={() => change((all.find((u) => !finished(u)) ?? lessons[0]!).id)}
          >
            {completeCount === all.length ? "חזרה להתחלה" : "לפרק הראשון שטרם הושלם"} ←
          </button>
        </aside>
        <div className="desk-reading" tabIndex={-1} ref={reading}>
          {term ? (
            <section className="desk-results">
              <h2 role="status">{matches.length ? matches.length + " תוצאות" : "לא נמצאו תוצאות"}</h2>
              {model && (
                <p>
                  חיפוש בדגם <bdi>{model.short}</bdi> ·{" "}
                  <button className="link" onClick={() => change(unit.id, "all", false)}>
                    חיפוש בכל המשאבות
                  </button>
                </p>
              )}
              {!matches.length && <p>נסו שם של פעולה או הגדרה, כמו ״חסימה״ או AIT.</p>}
              {matches.map((u) => (
                <button key={u.id} onClick={() => change(u.id)}>
                  <span>{sections[u.group]}</span>
                  <strong>{u.title}</strong>
                  <p>{u.question}</p>
                </button>
              ))}
              <button className="link" onClick={() => search("")}>
                חזרה לפרק
              </button>
            </section>
          ) : (
            <>
              {unit.quiz && (
                <div className="assessment-summary no-print">
                  <strong>
                    {sections[unit.group]} · {model?.short ?? "כל המשאבות"}
                  </strong>
                  <span>
                    נענו {answered.length} מתוך {related.length} · נכון בניסיון ראשון {firstCorrect.length}
                  </span>
                  {retry && (
                    <button className="link" onClick={() => change(retry.id)}>
                      לחזרה על טעות
                    </button>
                  )}
                  <small>תרגול עצמי בלשונית זו בלבד. אינו מקנה הסמכה.</small>
                </div>
              )}
              <nav className={"unit-index no-print" + (unit.quiz ? " case-index" : "")} aria-label="פרקי הלימוד">
                {related.map((u) => (
                  <button
                    key={u.id}
                    aria-current={unit === u ? "step" : undefined}
                    onClick={() => change(u.id, undefined, false)}
                  >
                    {finished(u) && (
                      <span className="completed-unit">
                        <Icon name="check" size={16} />
                        <span className="sr-only">הושלם </span>
                      </span>
                    )}
                    {u.title}
                  </button>
                ))}
              </nav>
              <div className="chapter-sheet" data-lesson={unit.id} ref={chapter} tabIndex={-1} key={scope + unit.id}>
                <div className="chapter-lead">
                  <div className="chapter-kicker">
                    {sections[unit.group]}
                    <span aria-hidden /> <bdi>{model?.short ?? "כל המשאבות"}</bdi>
                    <button className="chapter-picker no-print" onClick={pickTopic}>
                      לנושאים ↑
                    </button>
                  </div>
                  <h2 aria-live="polite">{unit.title}</h2>
                  <p>{unit.question}</p>
                </div>
                {unit.emphasis && (
                  <p className="clinical-warning">
                    <strong>מתי פונים מיד לעזרה? </strong>
                    {unit.emphasis}
                  </p>
                )}
                {unit.quiz ? (
                  <CaseExercise
                    unit={unit}
                    choice={attempts[scope + unit.id]?.latest}
                    choose={choose}
                    review={() => change(unit.reviewId!)}
                    next={nextCase ? () => change(nextCase.id) : undefined}
                  />
                ) : (
                  <StepList unit={unit} />
                )}
                <div className="lesson-jumps no-print">
                  {showLab && (
                    <button className="jump-models" onClick={() => rehearse(model?.id ?? device)}>
                      <Icon name="play" size={16} />
                      תרגול על המכשיר
                    </button>
                  )}
                  <button className="jump-models" onClick={jumpToModels}>
                    לפרטים לפי משאבה <Icon name="left" size={16} />
                  </button>
                </div>
                {!unit.quiz && (
                  <div className="teach-back">
                    <Icon name="message" />
                    <div>
                      <h3>
                        {unit.group === "settings" ||
                        unit.group === "reports" ||
                        ["hospital", "distress", "handoff"].includes(unit.id)
                          ? "שאלה לדיון בצוות"
                          : "בקשו מהמטופל להסביר במילים שלו"}
                      </h3>
                      <p>{unit.check}</p>
                    </div>
                  </div>
                )}
              </div>
              {!unit.quiz && (onward.length > 0 || challenge) && (
                <nav className="related-topics no-print" aria-label="המשך הלימוד">
                  {onward.map((u) => (
                    <button key={u.id} onClick={() => change(u.id)}>
                      {u.title} ←
                    </button>
                  ))}
                  {challenge && (
                    <button className="test-yourself" onClick={() => change(challenge.id)}>
                      תרגול בטיחות · {challenge.title} ←
                    </button>
                  )}
                </nav>
              )}
              {guide.practice && !showLab && (
                <p className="no-print">בחרו תחילה את הפעולה הבטוחה. לאחר התשובה הנכונה ייפתח תרגול המכשיר לשלב שאחרי המענה הקליני.</p>
              )}
              {showLab && (
                <div className="inline-simulator no-print" tabIndex={-1} ref={lab}>
                  <StaffLab
                    key={scope + unit.id}
                    topic={unit.id}
                    title={unit.title}
                    models={visible}
                    device={model?.id ?? device}
                    choose={setDevice}
                  />
                </div>
              )}
              <div className="model-intro" ref={modelIntro} tabIndex={-1}>
                {!model && <h2>מה משתנה בין המשאבות?</h2>}
                <p>
                  טיוטה מקצועית · יש לאמת דגם, חיישן וגרסה מקומית לפני שימוש קליני. שינוי טיפול מחייב החלטה של הצוות
                  המטפל.
                </p>
              </div>
              <div className="model-grid" data-single={!!model}>
                {visible.map((m) => (
                  <ModelChapter
                    key={m.id}
                    m={m}
                    guide={guide}
                    solo={!!model}
                    unit={unit}
                    focus={() => change(unit.id, m.id)}
                    rehearse={showLab ? () => rehearse(m.id) : undefined}
                  />
                ))}
              </div>
              <TopicSources unit={unit} />
              <section className="observer-sheet">
                <h3>למדריך · תצפית בתרגול עצמאי</h3>
                <p>בקשו הדגמה ללא רמזים והסבר מתי לעצור ולפנות לעזרה. בדקו בתרחיש נוסף מי אחראי למעקב.</p>
                <p>ביצוע עצמאי □ נדרש רמז □ נדרשת הדרכה חוזרת □ התרגול נעצר מטעמי בטיחות □</p>
                <p>פעולה לחזרה ומועד הערכה נוספת ____________________________________</p>
                <p>יש לתעד במערכת ההדרכה המורשית בלבד. אין לרשום פרטי מטופלים.</p>
              </section>
              <small className="edition-stamp">
                גרסת לימוד <bdi>{curriculumVersion}</bdi> · להדרכה בלבד, בכפוף לאימות מקומי
              </small>
              <button className="back-index no-print" onClick={pickTopic}>
                חזרה לבחירת משאבה ונושא ↑
              </button>
              <div className="chapter-actions no-print">
                {idx > 0 && (
                  <button onClick={() => change(all[idx - 1]!.id)}>
                    <Icon name="right" size={16} />
                    הקודם
                  </button>
                )}
                {!unit.quiz && (
                  <button aria-pressed={finished(unit)} onClick={toggle}>
                    <Icon name="check" size={18} />
                    {finished(unit) ? "למדתי את הפרק" : "סימון כנלמד"}
                  </button>
                )}
                {idx < all.length - 1 && (
                  <button onClick={() => change(all[idx + 1]!.id)}>
                    הבא · {all[idx + 1]!.title}
                    <Icon name="left" size={16} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
