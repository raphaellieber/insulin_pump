import { Icon } from "@/components/icon";
import { Paused } from "@/components/paused";
import { notFound } from "next/navigation";
import Link from "next/link";
import { findPump, PUMPS } from "@/lib/pumps";
import { Simulator } from "./simulator";

export const generateStaticParams = () => PUMPS.map((p) => ({ id: p.id }));
export const dynamicParams = false;
export const metadata = { title: "התנסות במשאבה" };
export default async function Practice({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.PAUSE_PRACTICE === "1") return <Paused />;
  const pump = findPump((await params).id) ?? notFound();
  return (
    <article className="wrap grid max-w-5xl gap-5 practice">
      <Link className="action-link justify-self-start" href={"/pumps/" + pump.id}>
        <Icon name="right" size={18} /> חזרה למדריך · <bdi>{pump.short}</bdi>
      </Link>
      <h1>איך זה עובד ביום־יום?</h1>
      <p className="max-w-3xl text-lg text-soft">תרגול עם מצבים דמיוניים ומסכים מאוירים. אין חיבור למכשיר, חישוב מינונים או העברת אינסולין. התרגול לא מחליף הדרכה.</p>
      <Simulator initial={pump.id} pumps={PUMPS} />
    </article>
  );
}
