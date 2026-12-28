import Link from "next/link";
import { openPilot } from "@/lib/pilot";
import { visibleClinics } from "@/lib/patients";
import { requireStaff } from "@/lib/staff-auth";
import { empty } from "@/lib/usability";
import { readBoard } from "./storage";
import { Workspace } from "./workspace";

export const metadata = { title: "בדיקת שימושיות" };

export default async function UsabilityPage({ searchParams }: { searchParams: Promise<{ clinic?: string }> }) {
  if (openPilot()) return <Workspace initial={empty} />;
  const clinics = await visibleClinics(await requireStaff());
  const { clinic } = await searchParams;
  const current = clinic ? clinics.find(c => c.id === clinic) : clinics.length === 1 ? clinics[0] : undefined;
  if (!current) {
    return <section className="grid gap-4 justify-items-start">
      <h1>בדיקת שימושיות</h1>
      <p>{clinics.length ? "בחרו מרפאה כדי לתעד מפגש או לראות תוצאות." : "אין מרפאות זמינות בחשבון זה."}</p>
      {clinics.map(c => <Link key={c.id} className="btn btn-quiet" href={{ pathname: "/staff/usability", query: { clinic: c.id } }}>{c.name}</Link>)}
    </section>;
  }
  return <Workspace key={current.id} clinic={{ id: current.id, name: current.name, switchable: clinics.length > 1 }}
    initial={await readBoard(current.id)} />;
}
