"use client";
import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { cleanAnswer, DEMO_EXTRAS, QUESTIONS, missingAnswers, type Answers } from "@/lib/questions";

export type PendingChoice = { id: string; value: string | string[] };
type Draft = { answers: Answers; finished?: string; pendingChoice?: PendingChoice };
const storageKey = "pump-pilot-draft-v1";
const listeners = new Set<() => void>();
let draft: Draft | undefined;

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function read() {
  if (!draft) {
    draft = { answers: {} };
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const answers: Answers = {};
        // Drop legacy free text and caregiver fields before either view can render them.
        for (const { id: key } of [...QUESTIONS, ...DEMO_EXTRAS]) {
          const v = parsed.answers[key];
          const clean = cleanAnswer(key, v);
          if (clean != null) answers[key] = clean;
        }
        const finished =
          typeof parsed.finished === "string" && Number.isFinite(Date.parse(parsed.finished)) && !missingAnswers(answers).length
            ? parsed.finished
            : undefined;
        // A selection interrupted before Continue belongs only to the first unanswered
        // question. Never merge it into the confirmed answers used by staff or results.
        const first = missingAnswers(answers)[0];
        const value = first && parsed.pendingChoice?.id === first.id ? cleanAnswer(first.id, parsed.pendingChoice.value) : null;
        draft = { answers, finished, pendingChoice: first && value ? { id: first.id, value } : undefined };
        sessionStorage.setItem(storageKey, JSON.stringify(draft));
      }
    } catch {
      /* Storage can be disabled. The in-memory draft still works. */
    }
  }
  return draft;
}
export function save(next: Draft) {
  draft = next;
  try {
    if (next.pendingChoice || Object.keys(next.answers).length) sessionStorage.setItem(storageKey, JSON.stringify(next));
    else sessionStorage.removeItem(storageKey);
  } catch {
    /* This tab can still switch views. */
  }
  listeners.forEach((fn) => fn());
}

export function usePilotState() {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
export function usePilotRecords() {
  const params = useSearchParams();
  const draft = usePilotState();
  return params.get("view") === "patients" || (!params.has("topic") && !!draft && Object.keys(draft.answers).length > 0);
}
