"use server";
import { openPilot } from "@/lib/pilot";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, desc, eq, sql } from "drizzle-orm";
import QRCode from "qrcode";
import { z } from "zod";
import { clinicalSchema, pregnancyConflict, reconcilePregnancy, type ClinicalFacts } from "@/lib/clinical";
import { birthDateFrom } from "@/lib/dates";
import { writeRecord } from "@/lib/db/safe";
import { registry, type Filters } from "@/lib/db/registry";
import { getDb } from "@/lib/db/client";
import { isCurrent, makeReport } from "@/lib/report";
import { resultHistory } from "@/lib/results";
import { QUESTIONNAIRE_VERSION } from "@/lib/questions";
import { outbox, patients, decisions, results, events } from "@/lib/db/schema";
import { changeAccess } from "@/lib/invites";
import { assignableStaff, audit, findPatient, recordFirstStep } from "@/lib/patients";
import { experiences, plans, ratings, timeline } from "@/lib/follow-up";
import { activeHistory, nextManualStep } from "@/lib/progress";
import { findPump } from "@/lib/pumps";
import { requireStaff, signIn, signOut } from "@/lib/staff-auth";

export async function searchRegistry(filters: Filters) {
  const me = await requireStaff();
  return registry(await getDb(), me, filters).catch(() => null);
}

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (openPilot()) redirect("/staff");
  const result = await signIn(String(form.get("username") ?? ""), String(form.get("password") ?? ""));
  if (result === "locked") return "יותר מדי ניסיונות. אפשר לנסות שוב בעוד 15 דקות.";
  if (result === "wrong") return "שם המשתמש או הסיסמה שגויים.";
  const section = String(form.get("section") ?? "");
  if (section === "pumps") redirect("/staff/knowledge");
  if (section === "compare" || findPump(section)) redirect("/staff/knowledge/" + section);
  redirect("/staff");
}

export async function logout() {
  await signOut();
  redirect("/staff/login");
}

const clinicalFrom = (form: FormData) =>
  clinicalSchema.safeParse({
    diabetesType: form.get("diabetesType"),
    dailyUnits: form.get("dailyUnits"),
    weightKg: form.get("weightKg"),
    rapidInsulin6m: form.get("rapidInsulin6m") === "on",
    cgmEntitlement: form.get("cgmEntitlement") === "on",
    diabetesRecommendation: form.get("diabetesRecommendation") === "on",
    pregnancy: form.get("pregnancy"),
    criteria: form.getAll("criteria"),
  });

const CLINICAL_ERROR = "בדקו את הנתונים הרפואיים: המינון היומי צריך להיות בין 1 ל־400 יחידות, והמשקל בין 5 ל־350 ק״ג.";

const detailsSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[\d+\-\s]*$/),
  email: z.union([z.literal(""), z.email().max(120)]),
});

export async function addPatient(_: string | null, form: FormData): Promise<string | null> {
  const me = await requireStaff();
  const details = detailsSchema.safeParse(
    Object.fromEntries(["firstName", "lastName", "phone", "email"].map((k) => [k, String(form.get(k) ?? "").trim()])),
  );
  if (!details.success) return "בדקו את השם, הטלפון והאימייל.";
  const birthDate = birthDateFrom(form);
  if (!birthDate) return "תאריך הלידה לא תקין.";
  const clinical = clinicalFrom(form);
  if (!clinical.success)
    return clinical.error.issues.some((i) => i.path[0] === "pregnancy") ? reconcilePregnancy : CLINICAL_ERROR;
  if (form.get("consent") !== "on") return "צריך לאשר שהתקבלה הסכמה לשמירת הפרטים.";
  // The clinic follows from the person in charge, so nobody can file a patient into a clinic they cannot see.
  const owner = (await assignableStaff(me)).find((s) => s.id === form.get("responsibleId"));
  if (!owner?.clinicId) return "צריך לבחור באחריות מי התיק.";

  const { phone, email, ...names } = details.data;
  const clinicId = owner.clinicId;
  const patientId = await writeRecord(await getDb(), "record", async (tx) => {
    const [row] = await tx
      .insert(patients)
      .values({
        ...names,
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        phone: phone || null,
        email: email || null,
        birthDate,
        clinical: clinical.data,
        clinicId,
        responsibleId: owner.id,
      })
      .returning({ id: patients.id });
    await tx.insert(events).values({ patientId: row!.id, type: "created", staffId: me.id });
    await audit(me.id, row!.id, "פתיחת תיק", tx);
    return row!.id;
  });
  redirect(`/staff/patients/${patientId}`);
}

async function allowed(patientId: string) {
  const me = await requireStaff();
  const found = await findPatient(me, patientId);
  if (!found) redirect("/staff");
  return { me, ...found };
}

export type EditResult = string | null | { current: ClinicalFacts };
export async function updateClinical(
  patientId: string,
  revision: number,
  _: EditResult,
  form: FormData,
): Promise<EditResult> {
  const { me } = await allowed(patientId);
  const clinical = clinicalFrom(form);
  if (!clinical.success)
    return clinical.error.issues.some((i) => i.path[0] === "pregnancy") ? reconcilePregnancy : CLINICAL_ERROR;
  const conflict = await writeRecord(await getDb(), "record", async (tx) => {
    const [current] = await tx
      .select({ revision: patients.revision, clinical: patients.clinical })
      .from(patients)
      .where(eq(patients.id, patientId))
      .for("update");
    if (!current || current.revision !== revision) return current ? { current: current.clinical } : "התיק לא זמין";
    const [changed] = await tx
      .update(patients)
      .set({ clinical: clinical.data, revision: sql`${patients.revision}+1` })
      .where(
        and(
          eq(patients.id, patientId),
          eq(patients.revision, revision),
          sql`${patients.clinical} is distinct from ${JSON.stringify(clinical.data)}::jsonb`,
        ),
      )
      .returning({ id: patients.id });
    if (changed) await audit(me.id, patientId, "עדכון נתונים רפואיים", tx);
  });
  if (conflict) return conflict;
  revalidatePath(`/staff/patients/${patientId}`);
  return "saved";
}

export type Sent =
  | { channel: "qr" | "sms" | "email"; url: string; username: string; qr?: string; to?: string; body?: string }
  | { error: string };

export async function sendLink(patientId: string, channel: "qr" | "sms" | "email"): Promise<Sent> {
  const { me, patient, clinic } = await allowed(patientId);
  if (process.env.PAUSE_PATIENT_ACCESS === "1") return { error: "הכניסה לשאלון סגורה זמנית." };
  if (!["qr", "sms", "email"].includes(channel)) return { error: "אמצעי השליחה לא מוכר." };

  const to = channel === "sms" ? patient.phone : channel === "email" ? patient.email : null;
  if (channel !== "qr" && !to) return { error: channel === "sms" ? "אין בתיק מספר טלפון." : "אין בתיק כתובת אימייל." };

  const sent = await writeRecord(await getDb(), "access", async (tx): Promise<Sent> => {
    const { url, username } = await changeAccess(tx, patientId, channel);
    // Neutral on purpose: a message seen by someone else should not reveal a medical condition.
    const text = (link: string) =>
      `שלום, כאן ${clinic.name}. זה הקישור שדיברנו עליו: ${link}\nאי אפשר להשיב להודעה הזאת. לשאלות: ${clinic.phone}`;
    if (channel !== "qr") {
      await tx.insert(outbox).values({
        patientId,
        channel,
        recipient: to!,
        subject: channel === "email" ? "קישור מהמרפאה" : null,
        body: text("[קישור אישי]"),
      });
    }
    const label = { qr: "קוד QR", sms: "SMS (הדמיה)", email: "אימייל (הדמיה)" }[channel];
    await tx.insert(events).values({ patientId, type: "sent", staffId: me.id, detail: label });
    await audit(me.id, patientId, `יצירת קישור: ${label}`, tx);
    return {
      channel,
      url,
      username,
      to: to ?? undefined,
      body: channel === "qr" ? undefined : text(url),
      qr:
        channel === "qr"
          ? await QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#12302f" } })
          : undefined,
    };
  }).catch(() => ({ error: "לא ניתן לאשר את השינוי. בדקו את מצב החשבון לפני ניסיון נוסף." }));
  revalidatePath(`/staff/patients/${patientId}`);
  return sent;
}

export async function recordCare(patientId: string, episode: number, form: FormData) {
  const { me } = await allowed(patientId);
  const code = String(form.get("care"));
  await writeRecord(await getDb(), "record", async (tx) => {
    const [row] = await tx
      .select({ chosen: patients.chosenPump, episode: patients.episode })
      .from(patients)
      .where(eq(patients.id, patientId))
      .for("update");
    if (!row || row.episode !== episode) return;
    const history = await tx
      .select({ type: events.type, at: events.at })
      .from(events)
      .where(and(eq(events.patientId, patientId), eq(events.episode, episode)))
      .orderBy(desc(events.at));
    const add = async (type: string, detail: string) => {
      await tx.insert(events).values({ patientId, episode, type, detail, staffId: me.id });
      await audit(me.id, patientId, "תיעוד מעקב · " + type, tx);
    };
    if (Object.hasOwn(plans, code)) {
      if (row.chosen && ["later", "current"].includes(code)) return;
      if (history[0]?.type === "plan-" + code) return;
      await add("plan-" + code, plans[code as keyof typeof plans]);
    } else {
      const slot = timeline(history).find((s) => s.code === code);
      if (!slot || slot.done) return;
      const rows: string[] = [];
      let needsHelp = false;
      for (const [name, label] of Object.entries(experiences)) {
        const value = String(form.get(name));
        if (!Object.hasOwn(ratings, value)) return;
        if (value === "support") needsHelp = true;
        rows.push(label + " · " + ratings[value as keyof typeof ratings]);
      }
      await add(code, rows.join(" / "));
      if (needsHelp) await add("plan-issue", plans.issue);
    }
  });
  revalidatePath("/staff");
  revalidatePath("/staff/patients/" + patientId);
}

export async function markStep(patientId: string, episode: number, form: FormData) {
  const { me } = await allowed(patientId);
  await writeRecord(await getDb(), "record", async (tx) => {
    const [row] = await tx
      .select({ episode: patients.episode })
      .from(patients)
      .where(eq(patients.id, patientId))
      .for("update");
    if (row?.episode !== episode) return;
    const history = await tx
      .select({ type: events.type, episode: events.episode })
      .from(events)
      .where(eq(events.patientId, patientId));
    const step = nextManualStep(new Set(activeHistory(history, episode).map((event) => event.type)));
    if (!step || step.type !== form.get("step")) return;
    await tx.insert(events).values({ patientId, episode, type: step.type, staffId: me.id });
    await audit(me.id, patientId, `סימון שלב: ${step.label}`, tx);
  });
  revalidatePath(`/staff/patients/${patientId}`);
}

export type DecisionContext = { revision: number; episode: number; resultId: string | null; previousId: string | null };
export async function choosePump(
  patientId: string,
  seen: DecisionContext,
  _: string | null,
  form: FormData,
): Promise<string | null> {
  const { me } = await allowed(patientId);
  const pump = findPump(String(form.get("pump") ?? ""));
  const reason = String(form.get("reason") ?? "")
    .trim()
    .slice(0, 500);
  if (!pump) return "צריך לבחור משאבה.";
  if (!reason) return "כתבו בקצרה למה נבחרה המשאבה, כדי שנוכל ללמוד מזה.";
  const error = await writeRecord(await getDb(), "record", async (tx) => {
    const [patient] = await tx.select().from(patients).where(eq(patients.id, patientId)).for("update");
    const [last] = await resultHistory(tx, patientId).limit(1);
    const [previous] = await tx
      .select()
      .from(decisions)
      .where(eq(decisions.patientId, patientId))
      .orderBy(desc(decisions.createdAt))
      .limit(1);
    if (
      !patient ||
      seen.revision !== patient.revision ||
      seen.episode !== patient.episode ||
      seen.previousId !== (previous?.id ?? null) ||
      seen.resultId !== (last?.id ?? null)
    )
      return "התיק או הדוח השתנו. רעננו ובדקו אותם לפני בחירה.";
    if (pregnancyConflict(patient.clinical)) return reconcilePregnancy;
    const [discussion] = await tx
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.patientId, patientId), eq(events.type, "discussed")))
      .limit(1);
    if (!patient.submittedAt || !discussion) return "נדרשים שאלון שהוגש ושיחה מתועדת.";
    const manual = !last && patient.questionnaireVersion === 1 && form.get("legacy") === "on";
    if (!manual && (!last || !isCurrent(last, patient.revision)))
      return "נדרש דוח עדכני או אישור בדיקה ידנית לשאלון ישן.";
    const resultId = last?.id ?? null;
    if (
      previous?.pump === pump.id &&
      previous.reason === reason &&
      previous.staffId === me.id &&
      previous.resultId === resultId
    )
      return;
    const switching = !!patient.chosenPump && patient.chosenPump !== pump.id;
    if (switching && form.get("switch") !== "on") return "יש לאשר פתיחת תקופת מעקב חדשה לדגם אחר.";
    const episode = patient.episode + Number(switching);
    await tx
      .update(patients)
      .set({ chosenPump: pump.id, chosenReason: reason, episode })
      .where(eq(patients.id, patientId));
    await tx.insert(decisions).values({ patientId, episode, resultId, staffId: me.id, pump: pump.id, reason });
    await recordFirstStep(tx, patientId, "chosen", me.id, pump.short, episode);
    await audit(
      me.id,
      patientId,
      (manual ? "בדיקה ידנית של שאלון ישן · " : "") + (switching ? "מעבר לדגם אחר · " : "בחירת משאבה: ") + pump.short,
      tx,
    );
  });
  if (error) return error;
  revalidatePath(`/staff/patients/${patientId}`);
  return "saved";
}

export async function disablePatient(patientId: string) {
  const { me } = await allowed(patientId);
  const saved = await writeRecord(await getDb(), "access", async (tx) => {
    await changeAccess(tx, patientId);
    await audit(me.id, patientId, "ביטול גישה לחשבון", tx);
    return true;
  }).catch(() => false);
  revalidatePath("/staff/patients/" + patientId);
  return saved;
}

export async function reassess(patientId: string, revision: number) {
  const { me } = await allowed(patientId);
  await writeRecord(await getDb(), "record", async (tx) => {
    const [p] = await tx.select().from(patients).where(eq(patients.id, patientId)).for("update");
    if (
      !p?.submittedAt ||
      pregnancyConflict(p.clinical) ||
      p.revision !== revision ||
      p.questionnaireVersion !== QUESTIONNAIRE_VERSION
    )
      return;
    const [latest] = await resultHistory(tx, patientId).limit(1);
    if (latest && isCurrent(latest, p.revision)) return;
    const report = makeReport(p.clinical, p.birthDate, p.answers);
    await tx
      .insert(results)
      .values({ patientId, revision: p.revision, reviewer: me.id, answers: p.answers, clinical: p.clinical, report });
    await tx.insert(events).values({ patientId, type: "review", staffId: me.id });
    await audit(me.id, patientId, "בדיקה חוזרת של ההתאמה", tx);
  });
  revalidatePath("/staff/patients/" + patientId);
}
