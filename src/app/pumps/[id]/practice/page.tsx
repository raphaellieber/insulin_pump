import { Paused } from "@/components/paused";
import { notFound } from "next/navigation";
import { findPump, PUMPS } from "@/lib/pumps";
import { Simulator } from "./simulator";
import { practiceMeals } from "@/lib/carb-examples";

export const generateStaticParams = () => PUMPS.map((p) => ({ id: p.id }));
export const dynamicParams = false;
export const metadata = { title: "סימולטור והדגמות" };
export default async function Practice({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.PAUSE_PRACTICE === "1") return <Paused />;
  const pump = findPump((await params).id) ?? notFound();
  return (
    <article className="wrap grid max-w-5xl gap-5 practice">
      <Simulator initial={pump.id} pumps={PUMPS} meals={practiceMeals} />
    </article>
  );
}
