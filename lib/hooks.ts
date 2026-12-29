"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ---- Navigation: hash routes, so the phone's back gesture works ---- */

let depth = 0;
const ping = () => window.dispatchEvent(new Event("routechange"));
const subscribeRoute = (l: () => void) => {
  window.addEventListener("routechange", l);
  window.addEventListener("popstate", l);
  return () => {
    window.removeEventListener("routechange", l);
    window.removeEventListener("popstate", l);
  };
};
export const useRoute = () => useSyncExternalStore(subscribeRoute, () => window.location.hash.replace(/^#\/?/, ""), () => "");

export function go(path: string, replace = false) {
  const url = path ? `#/${path}` : window.location.pathname;
  if (replace) window.history.replaceState(null, "", url);
  else {
    window.history.pushState(null, "", url);
    depth++;
  }
  ping();
}
export function back() {
  if (depth > 0) {
    depth--;
    window.history.back();
  } else go("", true);
}

/* ---- Time ---- */

/** Calls back on every frame with the seconds elapsed since the previous one. */
export function useFrame(on: boolean, fn: (dt: number) => void) {
  const saved = useRef(fn);
  useEffect(() => {
    saved.current = fn;
  });
  useEffect(() => {
    if (!on) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const dt = Math.max(0, now - last) / 1000;
      last = now;
      id = requestAnimationFrame(tick);
      saved.current(dt);
    });
    return () => cancelAnimationFrame(id);
  }, [on]);
}

export function useClock(on: boolean) {
  const [t, setT] = useState(0);
  useFrame(on, (dt) => setT((v) => v + Math.min(dt, 0.1)));
  return t;
}

/** Keeps the screen awake during a session, where the phone allows it. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const got = await navigator.wakeLock.request("screen");
        if (live) lock = got;
        else void got.release();
      } catch {
        /* low battery or refused: the session still works */
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [on]);
}
