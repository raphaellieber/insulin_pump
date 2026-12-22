import type { Metadata } from "next";
import { OpenQuestionnaire } from "./open-questionnaire";

export const metadata: Metadata = { title: "שאלון" };

export default function Open() {
  return <OpenQuestionnaire />;
}
