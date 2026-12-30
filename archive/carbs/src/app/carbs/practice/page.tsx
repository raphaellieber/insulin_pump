import { PUMPS } from "@/lib/pumps";
import { Estimate } from "./estimate";

export const metadata = { title: "תרגול הערכת פחמימות" };

export default function PracticePage() {
  return <Estimate pumps={process.env.PAUSE_PRACTICE === "1" ? [] : PUMPS.map(({id, short}) => ({id, short}))} />;
}
