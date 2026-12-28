"use client";
import { useSyncExternalStore } from "react";

export type Picks = Record<string, string>;
const listeners = new Set<() => void>();
const empty: Picks = {};
const cache = new Map<string, Picks>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
function get(key: string) {
  if (!cache.has(key)) {
    let picks = empty;
    try {
      const value = JSON.parse(sessionStorage.getItem(key) ?? "{}");
      if (value && typeof value === "object" && !Array.isArray(value))
        picks = Object.fromEntries(
          Object.entries(value).filter(
            (pair): pair is [string, string] => typeof pair[1] === "string" && pair[1].length <= 80,
          ),
        );
    } catch {}
    cache.set(key, picks);
  }
  return cache.get(key)!;
}
// Only fixed-choice observations on this browser tab. Never put answers in URLs.
export function usePicks(name: string) {
  const key = "pump-notes-1-" + name;
  const picks = useSyncExternalStore(
    subscribe,
    () => get(key),
    () => empty,
  );
  function set(next: Picks) {
    cache.set(key, next);
    try {
      if (Object.keys(next).length) sessionStorage.setItem(key, JSON.stringify(next));
      else sessionStorage.removeItem(key);
    } catch {}
    listeners.forEach((f) => f());
  }
  return [picks, set] as const;
}
