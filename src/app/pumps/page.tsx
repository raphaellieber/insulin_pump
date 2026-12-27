import { Paused } from "@/components/paused";
import Link from "next/link";
import { PUMPS } from "@/lib/pumps";
import { PumpPortrait, SizeLineup } from "@/components/pump-shape";
export const metadata = { title: "מידע על המשאבות" };
export default function Directory() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-8">
      <header className="grid gap-3">
        <h1>מידע על המשאבות</h1>
        <p className="text-lg text-soft">בחרו משאבה להיכרות קצרה עם חיי היום־יום איתה, או נסו בעצמכם איך היא פועלת.</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {PUMPS.map((p, i) => (
          <article key={p.id} className="panel grid grid-cols-[5rem_1fr] items-center gap-4 sm:grid-cols-[9rem_1fr]">
            <Link
              href={"/pumps/" + p.id}
              aria-label={p.short}
              className={"grid place-items-center self-stretch rounded-2xl p-3 " + (i % 3 === 0 ? "bg-mint" : "bg-paper")}
            >
              <PumpPortrait pump={p} className="h-32 w-full drop-shadow-md" />
            </Link>
            <div className="grid gap-3">
              <h2 className="!text-xl">
                <bdi>{p.short}</bdi>
              </h2>
              <p>{p.tagline}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link className="btn btn-main" href={"/pumps/" + p.id}>
                  להיכרות
                </Link>
                <Link className="link" href={"/pumps/" + p.id + "/practice"}>
                  להתנסות
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <section className="panel grid gap-5">
        <h2>הגדלים זה לצד זה</h2>
        <SizeLineup pumps={PUMPS} />
        <Link className="btn btn-quiet justify-self-center" href="/compare">
          השוואת משאבות
        </Link>
      </section>
    </div>
  );
}
