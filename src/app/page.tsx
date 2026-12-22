import Link from "next/link";
import { SizeLineup } from "@/components/pump-shape";
import { PUMPS } from "@/lib/pumps";

const STEPS = [
  { title: "לומדים איך זה עובד", text: "סרטון קצר עם קריינות ותשובות לשאלות מחיי היום־יום.", href: "/learn", link: "לסרטון" },
  { title: "משווים", text: "ארבע משאבות זו לצד זו: גודל, חיישן, מים, טלפון ועוד.", href: "/compare", link: "להשוואה" },
  { title: "עונים על השאלון", text: "13 שאלות קצרות. אפשר לענות דרך הקישור שקיבלתם מהמרפאה, או כאן באתר, גם בלי קישור.", href: "/questionnaire", link: "לשאלון" },
];

export default function Home() {
  return (
    <div className="wrap grid gap-12">
      <section className="grid max-w-2xl gap-5">
        <h1>איזו משאבת אינסולין מתאימה לחיים שלכם?</h1>
        <p className="text-lg text-soft">
          משאבה מחליפים רק פעם בכמה שנים, ולכן כדאי לבחור בנחת. כאן תוכלו להכיר את האפשרויות ולהבין מה חשוב לכם, עוד לפני הפגישה עם הצוות.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/learn" className="btn btn-main">איך משאבה עובדת</Link>
          <Link href="/compare" className="btn btn-quiet">השוואה בין המשאבות</Link>
        </div>
      </section>
      <section aria-labelledby="sizes" className="panel">
        <h2 id="sizes" className="mb-6">מה הגודל של כל משאבה?</h2>
        <SizeLineup pumps={PUMPS} />
      </section>
      <section aria-labelledby="steps">
        <h2 id="steps" className="mb-5">שלושה צעדים לפני הפגישה</h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-4 border-brand pt-4">
              <h3 className="text-lg">{i + 1}. {s.title}</h3>
              <p className="mt-1 text-soft">{s.text}</p>
              <Link href={s.href} className="link mt-2 inline-block py-1">{s.link}</Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
