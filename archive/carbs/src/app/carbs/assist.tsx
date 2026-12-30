import { useEffect, useRef, useState } from "react";
import { catalog, describe, display, searchFoods, serving, type Ingredient } from "@/lib/carbs";
import { labelCandidates, parseMeal, type Suggestion } from "@/lib/meal-input";
import { FoodPhoto, PortionEditor } from "./portion";
import s from "./carbs.module.css";

interface Speech {
  lang: string;
  onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start(): void;
  abort(): void;
}
type SpeechConstructor = new () => Speech;
export type Method = "voice" | "plate" | "label";
export const blankLabel: Ingredient = { kind: "label", amount: 0, carbs: NaN, name: "" };

function Dictate({ suggest }: { suggest: (items: Suggestion[]) => void }) {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const active = useRef<Speech | null>(null);
  useEffect(() => () => { active.current?.abort(); active.current = null; }, []);

  function listen() {
    if (active.current) {
      active.current.abort();
      active.current = null;
      setListening(false);
      return;
    }
    const browser = window as Window & { SpeechRecognition?: SpeechConstructor; webkitSpeechRecognition?: SpeechConstructor };
    const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Recognizer) {
      setMessage("הדפדפן אינו תומך בהכתבה. אפשר להקליד או להשתמש במיקרופון שבמקלדת.");
      return;
    }
    setMessage("");
    const failed = () => {
      setMessage("לא הצלחנו לקלוט את ההכתבה. בדקו את הרשאת המיקרופון או הקלידו את הארוחה.");
      setListening(false);
      active.current = null;
    };
    try {
      const speech = new Recognizer();
      active.current = speech;
      speech.lang = "he-IL";
      speech.onresult = event => {
        if (active.current !== speech) return;
        const result = event.results[0]?.[0]?.transcript;
        if (!result) return failed();
        setText(result.slice(0, 400));
        suggest(parseMeal(result.slice(0, 400)));
      };
      speech.onerror = () => { if (active.current === speech) failed(); };
      speech.onend = () => { if (active.current === speech) { setListening(false); active.current = null; } };
      setListening(true);
      speech.start();
    } catch { failed(); }
  }

  return <>
    <label className="field"><span>מה אכלתם?</span>
      <textarea placeholder="שתי פרוסות לחם, גבינה ובננה" rows={2} maxLength={400} value={text}
        onChange={event => { setText(event.target.value); suggest([]); }} />
    </label>
    <p className={s.safety}>הפרידו בין מזונות בפסיקים. בהכתבה, הדפדפן עשוי לשלוח את הקול לשירות הזיהוי שלו. אל תציינו פרטים אישיים.</p>
    <div className={s.commands}>
      <button className="btn btn-quiet" onClick={listen}>{listening ? "עצירת ההכתבה" : "הכתבה בעברית"}</button>
      <button className="btn btn-main" disabled={listening || !text.trim()} onClick={() => suggest(parseMeal(text))}>זיהוי מזונות</button>
    </div>
    {message && <p role="status">{message}</p>}
  </>;
}

function Scan({ label, suggest, select }: {
  label: boolean; suggest: (items: Suggestion[]) => void; select: (item: Ingredient) => void;
}) {
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => request.current?.abort(), []);

  async function scan(file: File) {
    if (busy) return;
    setText("");
    setPreview("");
    setNotice("");
    suggest([]);
    if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) {
      setNotice("בחרו תמונה בגודל עד 15 מ״ב.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    const timeout = setTimeout(() => {
      controller.abort();
      setBusy(false);
      setNotice("הזיהוי התארך. נסו שוב או הזינו את הנתונים ידנית.");
    }, 90000);
    try {
      const { readLabel, readPlate } = await import("./photo");
      const signal = controller.signal;
      signal.throwIfAborted();
      if (label) {
        const result = await readLabel(file, signal);
        signal.throwIfAborted();
        setText(result);
        if (!labelCandidates(result).length) setNotice("לא נמצאה שורת פחמימות ברורה. נסו צילום קרוב או הזינו ידנית.");
      } else {
        const result = await readPlate(file, signal);
        signal.throwIfAborted();
        suggest(result);
        if (!result.length) setNotice("לא נמצאה התאמה ברורה. נסו תמונה מקרוב או חפשו לפי שם.");
      }
    } catch {
      if (!controller.signal.aborted) setNotice("הזיהוי לא הצליח. בדקו את החיבור או נסו תמונה אחרת בפורמט JPEG או PNG.");
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <>
    <p>{label ? "צלמו מקרוב את הטבלה, כולל הכותרת ל־100 גרם ושורת הפחמימות." :
      "צלמו את הצלחת מלמעלה. לזיהוי מדויק יותר נסו צילום נפרד לכל מזון."}</p>
    <p className={s.safety}>התמונה נשארת במכשיר. בפעם הראשונה ייטענו קובצי זיהוי
      {label ? " (כ־8 מ״ב)." : " (כ־20 מ״ב, כולל מודל מ־Hugging Face)."}</p>
    <label className="field"><span>צילום או בחירת תמונה</span>
      <input type="file" accept="image/*" disabled={busy} onChange={e => {
        const file = e.currentTarget.files?.[0];
        if (file) void scan(file);
        e.currentTarget.value = "";
      }} />
    </label>
    {preview && <img className={s.previewPhoto} src={preview} alt={label ? "תווית לבדיקה" : "הצלחת שבחרתם"} />}
    {busy && <p role="status">טוענים את כלי הזיהוי ומנתחים את התמונה…</p>}
    {notice && <p role="status" className={s.hint}>{notice}</p>}
    {label && text && <>
      <details><summary className="link">הטקסט שזוהה</summary><p dir="auto" className="whitespace-pre-wrap">{text}</p></details>
      {labelCandidates(text).length > 0 && <>
        <p className={s.hint}>הזיהוי עלול לטעות בספרות ובסדר העמודות. השוו לצילום ובחרו את סך הפחמימות ל־100 גרם בלבד.</p>
        <div className={s.commands}>{labelCandidates(text).map(n => <button className="btn btn-quiet" key={n}
          onClick={() => select({ ...blankLabel, kind: "label", name: "", carbs: n })}>{n} גרם</button>)}</div>
      </>}
    </>}
    {label && <button className="link" onClick={() => select(blankLabel)}>הזנה ידנית</button>}
  </>;
}

export function Assist({ method, add, close }: { method: Method; add: (item: Ingredient) => void; close: () => void }) {
  const [suggestions, suggest] = useState<Suggestion[]>([]);
  const [selected, select] = useState<Ingredient>();
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => { view.current?.closest("dialog")?.scrollTo(0, 0); }, [selected]);
  const results: Suggestion[] = search.trim() ? searchFoods(search, "").slice(0, 8).map(food =>
    ({ text: food.name, item: serving(food) })) : suggestions;
  return <div className={s.stack} ref={view}>
    {selected && <>
      <button className="link" onClick={() => select(undefined)}>חזרה לזיהוי</button>
      <h3>{selected.kind === "label" ? "בדיקת נתוני התווית" : describe(selected).name}</h3>
      <PortionEditor initial={selected} editing={false} action="אישור והוספה לארוחה" submit={item => {
        add(item);
        if (method === "label") return close();
        setAdded(previous => [...previous, describe(item).name]);
        select(undefined);
        setSearch("");
      }} />
    </>}
    <div className={s.stack} hidden={!!selected}>
      {added.length > 0 && <div className={s.preview} role="status">נוסף לארוחה · {added.join(", ")}
        <button className="link" onClick={close}>סיום</button></div>}
      {method === "voice" ? <Dictate suggest={items => { suggest(items); setSearch(""); }} />
        : <Scan label={method === "label"} suggest={items => { suggest(items); setSearch(""); }} select={select} />}
      {method !== "label" && <>
        <p className={s.hint}>אלו הצעות בלבד. בדקו כל מזון וכמות בנפרד. {method === "plate" && "גודל המנה אינו נמדד בתמונה."}</p>
        <input aria-label="תיקון בחירת המזון" type="search" value={search} placeholder="חיפוש מזון אחר" onChange={e => setSearch(e.target.value)} />
        {search && !results.length && <p>לא נמצאו התאמות</p>}
        {results.map(({text, item, warning}, i) => {
          if (!item || item.kind !== "catalog") return <p key={i}>לא נמצאה התאמה חד־משמעית · {text}. חפשו ובחרו מזון וכמות מחדש.</p>;
          const { name, grams } = describe(item);
          return <button key={i} className={s.suggestion} onClick={() => select(item)}>
            <FoodPhoto index={catalog.get(item.id)!.photo} />
            <span>{text !== name && <small>{text}</small>}
              <strong>{name} {grams > 0 && <>· {display(grams)} גרם</>}</strong>
              <small>{warning || "בדיקת הכמות"}</small></span>
          </button>;
        })}
      </>}
    </div>
  </div>;
}
