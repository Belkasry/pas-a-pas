"use client";
import { useSyncExternalStore } from "react";
import { EXERCISES, type ExerciseId, type Phase } from "./program";

const KEY = "pas-a-pas:v1";

export type State = {
  phase: Phase;
  /** day (YYYY-MM-DD) -> exercise -> times done */
  done: Record<string, Partial<Record<ExerciseId, number>>>;
  best: Partial<Record<ExerciseId, number>>;
  target: Partial<Record<ExerciseId, number>>;
  /** date each physio session was ticked, or null */
  kine: (string | null)[];
  voice: boolean;
  theme: "auto" | "light" | "dark";
};

const EMPTY: State = { phase: 1, done: {}, best: {}, target: {}, kine: Array(10).fill(null), voice: true, theme: "auto" };

let state: State | null = null;
const listeners = new Set<() => void>();

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Keeps only what makes sense, so a damaged or foreign file can never break the app. */
function clean(raw: unknown): State | null {
  if (!isObject(raw)) return null;
  const numbers = (v: unknown, max: number) => {
    const out: Partial<Record<ExerciseId, number>> = {};
    if (isObject(v)) for (const { id } of EXERCISES) {
      const x = v[id];
      if (typeof x === "number" && x > 0 && x <= max) out[id] = x;
    }
    return out;
  };
  const done: State["done"] = {};
  if (isObject(raw.done)) for (const [day, v] of Object.entries(raw.done)) if (DAY.test(day)) done[day] = numbers(v, 99);
  return {
    phase: raw.phase === 2 || raw.phase === 3 ? raw.phase : 1,
    done,
    best: numbers(raw.best, 3600),
    target: numbers(raw.target, 60),
    kine: Array.from({ length: 10 }, (_, i) => {
      const d = Array.isArray(raw.kine) ? raw.kine[i] : null;
      return typeof d === "string" && DAY.test(d) ? d : null;
    }),
    voice: raw.voice !== false,
    theme: raw.theme === "light" || raw.theme === "dark" ? raw.theme : "auto",
  };
}

function read(): State {
  if (state) return state;
  state = EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = clean(JSON.parse(raw)) ?? EMPTY;
  } catch {
    /* private browsing or damaged data: start fresh, in memory */
  }
  return state;
}

export function update(fn: (s: State) => Partial<State>) {
  state = { ...read(), ...fn(read()) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: keep going in memory */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** null while rendering on the server and during hydration. */
export const useStore = () => useSyncExternalStore<State | null>(subscribe, read, () => null);

export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const countToday = (s: State, id: ExerciseId) => s.done[dayKey()]?.[id] ?? 0;

export function markDone(id: ExerciseId) {
  const day = dayKey();
  update((s) => ({ done: { ...s.done, [day]: { ...s.done[day], [id]: (s.done[day]?.[id] ?? 0) + 1 } } }));
}

/** Corrects a tap by mistake. */
export function toggleDone(id: ExerciseId) {
  const day = dayKey();
  update((s) => {
    const today = { ...s.done[day] };
    if (today[id]) delete today[id];
    else today[id] = 1;
    return { done: { ...s.done, [day]: today } };
  });
}

const active = (s: State, d: Date) => Object.keys(s.done[dayKey(d)] ?? {}).length > 0;

/** Consecutive days, still alive if today has not started yet. */
export function streak(s: State) {
  const d = new Date();
  if (!active(s, d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(s, d)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const lastDays = (s: State, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { date: d, active: active(s, d) };
  });

export const holdTarget = (s: State, id: ExerciseId) => s.target[id] ?? 5;

/* ---- Backup, restore, reset ---- */

const APP = "pas-a-pas";

export const exportFile = (s: State) =>
  new File([JSON.stringify({ app: APP, saved: dayKey(), state: s }, null, 2)], `pas-a-pas-${dayKey()}.json`, { type: "application/json" });

/** Reads a saved copy. Returns null if the file is not one of ours. */
export function parseBackup(text: string): { saved: string; state: State } | null {
  try {
    const raw: unknown = JSON.parse(text);
    if (!isObject(raw) || raw.app !== APP) return null;
    const restored = clean(raw.state);
    return restored && { saved: typeof raw.saved === "string" && DAY.test(raw.saved) ? raw.saved : dayKey(), state: restored };
  } catch {
    return null;
  }
}

export const restore = (s: State) => update(() => s);

export function resetToday() {
  const day = dayKey();
  update((s) => ({ done: Object.fromEntries(Object.entries(s.done).filter(([d]) => d !== day)) }));
}

/** Clears all progress. Sound and display preferences are kept. */
export const resetAll = () => update((s) => ({ ...EMPTY, voice: s.voice, theme: s.theme }));
