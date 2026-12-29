import { plans, ratings, timeline, experiences, planLabel } from "@/lib/follow-up";
import { recordCare } from "../actions";
import { formatDayTime } from "@/lib/dates";
import type { patientHistory } from "@/lib/patients";
type Props = { episode: number; id: string; chosen: boolean; events: Awaited<ReturnType<typeof patientHistory>>["events"] };
export function Care({ episode, id, chosen, events }: Props) {
  const save = recordCare.bind(null, id, episode);
  const slots = timeline(events);
  return (
    <section className="panel grid gap-4 no-print" aria-label="תוכנית ומעקב">
      <h2>תוכנית ומעקב</h2>
      <p>אפשר לסכם את השיחה גם בלי לבחור דגם. סיום בירור סוגר גם בקשות עזרה והדרכה פתוחות.</p>
      <form action={save} className="flex items-end gap-3 flex-wrap">
        <label>
          המשך הטיפול בתיק
          <select name="care" required defaultValue="">
            <option value="" disabled>
              בחירת פעולה
            </option>
            {Object.entries(plans)
              .filter(([k]) => !chosen || !["current", "later"].includes(k))
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </label>
        <button className="btn btn-quiet">שמירת תוכנית</button>
      </form>
      {slots.length ? (
        <>
          <h3>שיחות אחרי החיבור</h3>
          <p>מועדים מוצעים בלבד. יש לוודא בנפרד את מועד ההחזרה מול הספק. תיעוד צורך בעזרה מוסיף משימה לצוות.</p>
          {slots.map((slot) => (
            <details key={slot.code}>
              <summary className="cursor-pointer min-h-11 font-semibold">
                {slot.title} · <bdi>{slot.date}</bdi> · {slot.done ? "תועד" : slot.due ? "הגיע המועד" : "מתוכנן"}
              </summary>
              {slot.done ? (
                <p>{events.find((e) => e.type === slot.code)?.detail}</p>
              ) : (
                <form className="grid gap-3 pb-4" action={save}>
                  <input type="hidden" name="care" value={slot.code} />
                  {Object.entries(experiences).map(([key, label]) => (
                    <label className="grid sm:grid-cols-2" key={key}>
                      {label}
                      <select name={key} required defaultValue="">
                        <option value="" disabled>
                          בחירה
                        </option>
                        {Object.entries(ratings).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <button className="btn btn-main justify-self-start">תיעוד שיחה</button>
                </form>
              )}
            </details>
          ))}
        </>
      ) : (
        <p>לאחר החיבור יופיעו כאן חמש שיחות מעקב, מהימים הראשונים ועד שלושה חודשים.</p>
      )}
      <div role="status">
        {events
          .filter((e) => e.type.startsWith("plan-"))
          .slice(-5)
          .reverse()
          .map((e, i) => (
            <p key={i}>
              {formatDayTime(e.at)} · {planLabel(e.type)} · {e.by}
            </p>
          ))}
      </div>
    </section>
  );
}
