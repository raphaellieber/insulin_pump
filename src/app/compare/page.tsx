import type { Metadata } from "next";
import { CompareTable } from "@/components/compare-table";
import { SizeLineup } from "@/components/pump-shape";
import { PUMPS, REVIEWED } from "@/lib/pumps";

export const metadata: Metadata = { title: "השוואה בין משאבות אינסולין" };

export default function Compare() {
  return (
    <div className="wrap grid gap-7 !pt-8">
      <div className="flex items-center justify-between gap-4">
        <div className="grid max-w-2xl gap-3">
          <h1>השוואה בין המשאבות</h1>
          <p className="text-lg text-soft">
            ארבע מערכות היברידיות שבהסכם עם מכבי. לכל משאבה יש עמוד משלה, עם פרטים ומקורות.
          </p>
        </div>
        <span className="spot spot-pumps hidden !w-24 sm:block" aria-hidden="true"/>
      </div>
      <CompareTable pumps={PUMPS} />
      <section aria-labelledby="scale" className="panel">
        <h2 id="scale" className="mb-6">הגדלים זה לצד זה</h2>
        <SizeLineup pumps={PUMPS} />
      </section>
      <p className="text-sm text-soft">הנתונים נאספו ב־{REVIEWED} מאתרי היצרנים ומדף הזכאות של מכבי. הצוות הרפואי עדיין לא אישר אותם.</p>
    </div>
  );
}
