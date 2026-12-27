import { PageIntro } from "@/components/coast";
import { Paused } from "@/components/paused";
import { OUTCOMES } from "@/lib/systems";
import type { Metadata } from "next";
import { CompareTable } from "@/components/compare-table";
import { SizeLineup } from "@/components/pump-shape";
import { PUMPS, REVIEWED } from "@/lib/pumps";

export const metadata: Metadata = { title: "השוואה בין משאבות אינסולין" };

export default function Compare() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-7 comparison">
      <div className="flex items-center justify-between gap-4">
        <PageIntro label="השוואה לפי מאפיינים">
          <h1>השוואה בין המשאבות</h1>
          <p className="text-lg text-soft">
            ארבע מערכות היברידיות שבהסכם עם מכבי. לכל משאבה יש עמוד משלה, עם פרטים ומקורות.
          </p>
        </PageIntro>
        <span className="spot spot-pumps hidden !w-36 sm:block" aria-hidden="true"/>
      </div>
      <CompareTable pumps={PUMPS} />
      <section className="panel grid gap-3">
        <h2 id="outcomes">כמה זמן הסוכר נשאר בטווח?</h2>
        <p>זמן בטווח (TIR) הוא אחוז הזמן שבו הסוכר בטווח שהוגדר. במחקר ב־14 מרכזים נבדק טווח של 70 עד 180 מ״ג/ד״ל אצל 150 אנשים עם סוכרת מסוג 1, בני 16 עד 72.</p>
        <p>מחציתם התחילו להשתמש ב־MiniMed 780G ומחציתם ב־t:slim X2 עם Control-IQ. אחרי שלושה חודשים הזמן הממוצע בטווח בשתי הקבוצות יחד עלה מכ־62% לכ־76%. לא נמצא הבדל מובהק בשיפור בין הקבוצות.</p>
        <p>המחקר הזה לא כלל את Mobi או Omnipod 5. מדדים ממחקרים שונים לא מאפשרים לדרג את ארבע המשאבות או לחזות את התוצאות שלכם.</p>
        <a className="link" href={OUTCOMES} rel="noreferrer" target="_blank">למחקר ולשיטת ההשוואה</a>
        <details className="border-t border-line pt-3">
          <summary className="font-semibold">מחקר נוסף על שלוש מערכות, כולל Omnipod 5</summary>
          <div className="mt-3 grid gap-2">
            <p>במחקר תצפיתי במרכז אחד נבדקו 213 מבוגרים שעברו מזריקות או ממשאבה בלי אוטומציה. הזמן בטווח השתפר בכל שלוש הקבוצות.</p>
            <p>אחרי התאמה להבדלים בין הקבוצות, השיפור המוערך בנקודות אחוז היה 21.1 ב־780G, ‏10.1 ב־Control-IQ ו־15.2 ב־Omnipod 5. הקבוצות השתמשו בחיישנים שונים, ולכן אי אפשר להסיק מהנתונים שמערכת מסוימת עדיפה.</p>
            <a className="link" href="https://pubmed.ncbi.nlm.nih.gov/41677018/" target="_blank" rel="noreferrer">לשיטת המחקר, לטווחי אי־הוודאות ולגילוי הנאות</a>
          </div>
        </details>
        <details className="border-t border-line pt-3">
          <summary className="font-semibold">מחקר על Tandem Mobi עם Dexcom G7</summary>
          <div className="mt-3 grid gap-2">
            <p>במחקר נפרד נכללו 29,265 אנשים שהשתמשו במערכת לפחות 30 יום. משך השימוש החציוני היה 5.1 חודשים. חציון הזמן בטווח היה 70.8% אצל מבוגרים, 62.3% בגיל 6 עד 17 ו־59.5% בגיל שנתיים עד חמש.</p>
            <p>אלה אחוזי הזמן בטווח במהלך השימוש. במחקר הזה לא נערכה השוואה ישירה למשאבות האחרות.</p>
            <a className="link" href="https://pubmed.ncbi.nlm.nih.gov/42384573/" target="_blank" rel="noreferrer">למחקר על Mobi</a>
          </div>
        </details>
      </section>
      <section aria-labelledby="scale" className="panel">
        <h2 id="scale" className="mb-6">הגדלים זה לצד זה</h2>
        <SizeLineup pumps={PUMPS} />
      </section>
      <p className="text-sm text-soft">עדכון אחרון ב־{REVIEWED}. הנתונים מבוססים על מדריכי היצרנים, מידע מהספקים, דף הזכאות של מכבי ומחקרים. הצוות הרפואי עדיין לא אישר אותם.</p>
    </div>
  );
}
