import type { Metadata } from "next";
import Link from "next/link";
import { LessonPlayer } from "@/components/lesson-player";
import { TOPICS } from "@/lib/lesson";

export const metadata: Metadata = { title: "איך משאבת אינסולין עובדת" };

export default function Learn() {
  return (
    <div className="wrap grid max-w-3xl gap-10">
      <div className="grid gap-3">
        <h1>איך משאבת אינסולין עובדת</h1>
        <p className="text-lg text-soft">סרטון של קצת יותר מדקה, עם קריינות ועם טקסט על המסך.</p>
      </div>
      <LessonPlayer />
      <section aria-labelledby="daily">
        <h2 id="daily" className="mb-4">חיי היום־יום עם משאבה</h2>
        <div className="grid gap-3">
          {TOPICS.map((t) => (
            <details key={t.title} className="panel group !p-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {t.title}<span aria-hidden="true" className="text-2xl leading-none text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="grid gap-2 px-4 pb-4">{t.text.map((p) => <p key={p}>{p}</p>)}</div>
            </details>
          ))}
        </div>
      </section>
      <Link href="/compare" className="btn btn-main justify-self-start">להשוואה בין המשאבות</Link>
    </div>
  );
}
