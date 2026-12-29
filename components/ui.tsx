"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ExerciseId } from "@/lib/program";
import { useClock } from "@/lib/hooks";
import { Scene } from "./Scene";

const PATHS = {
  close: "M6 6L18 18M18 6L6 18",
  back: "M15 5L8 12L15 19",
  next: "M9 5L16 12L9 19",
  check: "M5 12.5L10 17.5L19 7",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13z",
  sound: "M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11",
  mute: "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4",
  home: "M4 11.500L12 5l8 6.500M6.500 10v9h11v-9",
  list: "M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01",
  gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5",
  chart: "M5 19v-6M12 19V5M19 19v-9",
  alert: "M12 8v5M12 16.500h.01M12 3.500L21.500 20h-19z",
} as const;

export function Icon({ name, size = 24 }: { name: keyof typeof PATHS | "play" | "pause"; size?: number }) {
  if (name === "play") return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M8 5.500v13L18.500 12z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>;
  if (name === "pause") return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><path d="M8.500 6v12M15.500 6v12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** The looping demonstration, at the true tempo. A tap pauses it. */
export function Demo({ id }: { id: ExerciseId }) {
  const [on, setOn] = useState(true);
  const t = useClock(on);
  return (
    <button className="stage demo" onClick={() => setOn(!on)} aria-label={on ? "Mettre l’animation en pause" : "Relancer l’animation"}>
      <Scene id={id} t={t} />
      {!on && <span className="demo-paused"><Icon name="play" size={34} /></span>}
    </button>
  );
}

export function Sheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  // The close event arrives late: ignore it if the sheet has already been reopened.
  const closed = () => {
    if (!ref.current?.open) onClose();
  };
  return (
    <dialog ref={ref} className="sheet" aria-label={label} onClose={closed} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sheet-body">{children}</div>
    </dialog>
  );
}

export const clock = (s: number) => {
  const v = Math.max(0, Math.ceil(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

export const PainRule = () => (
  <div className="pain">
    <p><strong className="ok">Un tiraillement léger</strong> c’est normal, tu peux continuer.</p>
    <p><strong className="stop">Une vraie douleur</strong> on arrête, et on en parle au kiné.</p>
  </div>
);
