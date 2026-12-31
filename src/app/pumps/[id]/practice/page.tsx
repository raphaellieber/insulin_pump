import { Paused } from "@/components/paused";
import { notFound } from "next/navigation";
import { findPump, PUMPS } from "@/lib/pumps";
import { demosFor } from "@/lib/demos";
import { recordedScenes } from "@/lib/recording";
import recordings from "@/lib/recordings.json";
import { Simulator } from "./simulator";

// Demonstration steps whose recording says exactly what is on screen: public/audio/demos/<pump>/<step>.mp3
const voiced = Object.fromEntries(
  PUMPS.map((p) => [p.id, recordedScenes(demosFor(p.id).flatMap((d) => d.steps), "demos/" + p.id + "/", recordings)]),
);

export const generateStaticParams = () => PUMPS.map((p) => ({ id: p.id }));
export const dynamicParams = false;
export const metadata = { title: "סימולטור והדגמות" };
export default async function Practice({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.PAUSE_PRACTICE === "1") return <Paused />;
  const pump = findPump((await params).id) ?? notFound();
  return (
    <article className="wrap grid max-w-5xl gap-5 practice">
      <Simulator initial={pump.id} pumps={PUMPS} voiced={voiced} />
    </article>
  );
}
