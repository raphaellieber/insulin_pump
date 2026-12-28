import { Paused } from "@/components/paused";
import Link from "next/link";
import { PUMPS } from "@/lib/pumps";
import { PageIntro, SectionTitle } from "@/components/coast";
import { DeviceArt } from "@/components/device-art";
import { Icon } from "@/components/icon";
import { SizeLineup } from "@/components/pump-shape";
export const metadata = { title: "מידע על המשאבות" };
export default function Directory() {
  if (process.env.PAUSE_GUIDES === "1") return <Paused />;
  return (
    <div className="wrap grid gap-8">
      <header className="directory-header">
        <PageIntro label="מדריכי המשאבות">
          <h1>הכירו את המשאבות</h1>
          <p>בחרו דגם כדי לראות איך הוא משתלב בחיי היום־יום, או נסו אותו בעצמכם בתרגול מאויר.</p>
        </PageIntro>
        <Link href="/compare" className="btn btn-quiet">
          <Icon name="compare" />
          להשוואת משאבות
        </Link>
      </header>
      <Link className="btn btn-main justify-self-start" href="/lab">תרגול משותף בארבע משאבות</Link>
      <div className="model-grid">
        {PUMPS.map((p) => (
          <article key={p.id} className="model">
            <Link href={"/pumps/" + p.id} className="model-cover">
              <DeviceArt pump={p} />
              <h2>
                <bdi>{p.short}</bdi>
              </h2>
            </Link>
            <p>{p.tagline}</p>
            <div className="model-tools">
              <Link className="action-link" href={"/pumps/" + p.id}>
                להיכרות <Icon name="left" size={18} />
              </Link>
              <Link className="btn btn-quiet" href={"/pumps/" + p.id + "/practice"}>
                תרגול עם הדרכה
              </Link>
            </div>
            <Link className="model-simulator" href={"/pumps/" + p.id + "/practice#simple"}>
              <Icon name="play" size={18} />
              תרגול עצמאי · <bdi>{p.short}</bdi>
            </Link>
          </article>
        ))}
      </div>
      <section className="panel grid gap-5 scale-panel">
        <SectionTitle>
          <h2>הגדלים זה לצד זה</h2>
        </SectionTitle>
        <SizeLineup pumps={PUMPS} />
        <Link className="btn btn-quiet justify-self-center" href="/compare?topic=size">
          להשוואת גודל ומשקל
        </Link>
      </section>
    </div>
  );
}
