"use client";
import { useSyncExternalStore } from "react";
import type { ExerciseId, Phase } from "./program";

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
};

const EMPTY: State = { phase: 1, done: {}, best: {}, target: {}, kine: Array(10).fill(null), voice: true };

let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  state = EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = { ...EMPTY, ...JSON.parse(raw) } as State;
      if (![1, 2, 3].includes(s.phase)) s.phase = 1;
      if (!Array.isArray(s.kine) || s.kine.length !== 10) s.kine = EMPTY.kine;
      state = s;
    }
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
