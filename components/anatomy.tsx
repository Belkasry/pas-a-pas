import type { ReactNode } from "react";

/* Everything is seen from her LEFT side, facing left: the injured foot is
   always the near one, and always wears the marigold sock. */

export type Pt = { x: number; y: number };
export const n = (v: number) => Math.round(v * 100) / 100;
export const rad = (d: number) => (d * Math.PI) / 180;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};
/** Eased keyframes: track(p, [[0, a], [0.4, b], [1, a]]) */
export function track(p: number, keys: [number, number][]) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [p1, v1] = keys[i];
    const [p0, v0] = keys[i - 1];
    if (p <= p1) return lerp(v0, v1, ease((p - p0) / (p1 - p0)));
  }
  return keys[keys.length - 1][1];
}
export const rot = (p: Pt, deg: number): Pt => {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};

/* ---- Side view of a foot: ankle at (0,0), toes towards -x, sole at y=34 ---- */

export const HEEL: Pt = { x: 16, y: 34 };
export const BALL: Pt = { x: -62, y: 34 };

export function SideFoot({ at, r = 0, toe = 0, s = 1, other = false }: { at: Pt; r?: number; toe?: number; s?: number; other?: boolean }) {
  const sock = other ? "var(--sock-other)" : "var(--sock)";
  const deep = other ? "var(--sock-other-deep)" : "var(--sock-deep)";
  const skin = other ? "var(--skin-far)" : "var(--skin)";
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${n(s)})`}>
      <g transform={`rotate(${n(toe)} -62 24)`}>
        <path d="M-60 13C-76 14-93 18-94 27C-94 32-90 34-85 34L-60 34Z" fill={skin} />
      </g>
      <path d="M-18-6C-22 3-42 6-62 12C-72 15-74 33-62 34L12 34C27 34 30 22 26 10C24 4 20 0 18-6Z" fill={sock} />
      <path d="M-2 34L12 34C27 34 30 22 26 10C14 10 0 18-2 34Z" fill={deep} />
      <path d="M-62 12C-72 15-74 33-62 34L-56 34C-64 30-64 16-55 10Z" fill={deep} />
    </g>
  );
}

/** Close-up lower leg, ankle at (0,0), knee straight up before rotation. */
export function Shank({ at, r = 0, s = 1, len = 220 }: { at: Pt; r?: number; s?: number; len?: number }) {
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${n(s)})`}>
      <path d={`M-18 0C-18-40-27-80-28-${len}L34-${len}C42-110 25-50 19 0Z`} fill="var(--skin)" />
      <path d="M-19 4C-18-24-20-44-22-62L24-62C21-40 19-20 19 4Z" fill="var(--sock)" />
      <circle r="19" fill="var(--sock)" />
      <rect x="-26" y="-76" width="54" height="19" rx="8" fill="var(--sock-deep)" />
    </g>
  );
}

/* ---- Her own view of her left foot: ankle at (0,0), toes up,
        outside of the foot on the left, big toe on the right ---- */

export const BIG_TOE: Pt = { x: 19, y: -122 };

export function TopFoot({ at, r = 0, sy = 1, s = 1.2 }: { at: Pt; r?: number; sy?: number; s?: number }) {
  return (
    <g>
      <path d={`M${at.x - 25} ${at.y + 90}L${at.x - 21.6} ${at.y}L${at.x + 21.6} ${at.y}L${at.x + 25} ${at.y + 90}Z`} fill="var(--sock)" />
      <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${s} ${n(s * sy)})`}>
        <g fill="var(--skin)">
          <ellipse cx="-31" cy="-84" rx="7" ry="10" transform="rotate(-14 -31 -84)" />
          <ellipse cx="-21" cy="-95" rx="7" ry="11" transform="rotate(-9 -21 -95)" />
          <ellipse cx="-9" cy="-103" rx="7.5" ry="12" transform="rotate(-4 -9 -103)" />
          <ellipse cx="4" cy="-107" rx="7.5" ry="13" />
          <ellipse cx="19" cy="-108" rx="10.5" ry="16" />
          <path d="M13-117Q19-124 25-117Q25-111 19-111Q13-111 13-117Z" fill="var(--nail)" />
        </g>
        <path d="M-17 6C-19-22-40-48-38-78C-37-88-28-92-20-94C-6-99 10-102 22-100C32-98 32-88 30-74C27-52 17-26 17 6Z" fill="var(--sock)" />
        <path d="M-38-78C-37-88-28-92-20-94C-6-99 10-102 22-100C32-98 32-88 30.500-79C10-86-18-84-37.500-70Z" fill="var(--sock-deep)" />
        <circle r="18" fill="var(--sock)" />
      </g>
    </g>
  );
}

/** Turns and foreshortens the foot so the big toe lands exactly on a point. */
export function aimToe(at: Pt, target: Pt, s = 1.2) {
  const vx = (target.x - at.x) / s, vy = (target.y - at.y) / s;
  const sy = Math.sqrt(Math.max(1, vx * vx + vy * vy - BIG_TOE.x ** 2)) / -BIG_TOE.y;
  const r = ((Math.atan2(vy, vx) - Math.atan2(BIG_TOE.y * sy, BIG_TOE.x)) * 180) / Math.PI;
  return { r, sy };
}

/* ---- Whole figure ---- */

const THIGH = 92, SHIN = 92, FOOT = 0.62;
export const footScale = (s: number) => s * FOOT;
export const LEG = THIGH + SHIN;

/** Two-bone reach. dir=1 bends towards the left (knee), -1 to the right (elbow). */
function reach(a: Pt, b: Pt, l1: number, l2: number, dir: 1 | -1) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const base = Math.atan2(dy, dx);
  const bend = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return {
    mid: { x: a.x + l1 * Math.cos(base + dir * bend), y: a.y + l1 * Math.sin(base + dir * bend) },
    end: { x: a.x + d * Math.cos(base), y: a.y + d * Math.sin(base) },
  };
}

export type FootPose = { at: Pt; r: number; toe: number };

/** Ankle position when the foot turns around a point resting on the floor. */
export const pivot = (p: Pt, local: Pt, r: number, fs: number): Pt => {
  const q = rot({ x: local.x * fs, y: local.y * fs }, r);
  return { x: p.x - q.x, y: p.y - q.y };
};

const line = (...p: Pt[]) => "M" + p.map((q) => `${n(q.x)} ${n(q.y)}`).join("L");

function Leg({ hip, pose, s, other = false }: { hip: Pt; pose: FootPose; s: number; other?: boolean }) {
  const { mid } = reach(hip, pose.at, THIGH * s, SHIN * s, 1);
  const hem = { x: lerp(mid.x, pose.at.x, 0.66), y: lerp(mid.y, pose.at.y, 0.66) };
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={line(mid, pose.at)} stroke={other ? "var(--sock-other)" : "var(--sock)"} strokeWidth={n(21 * s)} />
      <SideFoot at={pose.at} r={pose.r} toe={pose.toe} s={footScale(s)} other={other} />
      <path d={line(hip, mid, hem)} stroke={other ? "var(--pants-far)" : "var(--pants)"} strokeWidth={n(31 * s)} />
    </g>
  );
}

function Arm({ from, to, s, far = false }: { from: Pt; to: Pt; s: number; far?: boolean }) {
  const { mid, end } = reach(from, to, 52 * s, 52 * s, -1);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={n(end.x)} cy={n(end.y)} r={n(9.500 * s)} fill={far ? "var(--skin-far)" : "var(--skin)"} />
      <path d={line(from, mid, { x: lerp(mid.x, end.x, 0.84), y: lerp(mid.y, end.y, 0.84) })} stroke={far ? "var(--knit-far)" : "var(--knit-deep)"} strokeWidth={n(20 * s)} />
    </g>
  );
}

export function Head({ at, s, closed = 0 }: { at: Pt; s: number; closed?: number }) {
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) scale(${n(s)})`}>
      <circle cx="21" cy="-19" r="12" fill="var(--hair)" />
      <circle cx="3" cy="-3" r="26" fill="var(--hair)" />
      <path d="M-22 2C-23-10-14-17-2-15C10-13 14 0 10 12C6 23-6 27-14 22C-21 18-22 10-22 2Z" fill="var(--skin)" />
      {closed > 0.5 ? (
        <path d="M-18 4Q-14 8-10 4" fill="none" stroke="var(--hair)" strokeWidth="2.600" strokeLinecap="round" />
      ) : (
        <circle cx="-14" cy="3" r="2.600" fill="var(--hair)" />
      )}
      <path d="M-17 13Q-13 16-9 13" fill="none" stroke="var(--hair)" strokeWidth="2.200" strokeLinecap="round" />
    </g>
  );
}

export function Figure({ hip, s, left, right, lean = 0, handL, handR, closed = 0 }: {
  hip: Pt; s: number; left: FootPose; right: FootPose; lean?: number; handL: Pt; handR: Pt; closed?: number;
}) {
  const up = (h: number, x = 0) => {
    const q = rot({ x: x * s, y: -h * s }, lean);
    return { x: hip.x + q.x, y: hip.y + q.y };
  };
  const shoulder = up(104);
  return (
    <g>
      <Arm from={shoulder} to={handR} s={s} far />
      <Leg hip={hip} pose={right} s={s} other />
      <path d={line(up(116), up(134, -2))} stroke="var(--skin-far)" strokeWidth={n(17 * s)} strokeLinecap="round" />
      <Leg hip={hip} pose={left} s={s} />
      <path d={line(up(8), up(100))} stroke="var(--knit)" strokeWidth={n(45 * s)} strokeLinecap="round" />
      <Head at={up(155, -3)} s={s} closed={closed} />
      <Arm from={shoulder} to={handL} s={s} />
    </g>
  );
}

/* ---- Marks ---- */

export function Arrow({ d, tip, dir, on = true, tone = "var(--ink)" }: { d: string; tip: Pt; dir: number; on?: boolean; tone?: string }) {
  return (
    <g opacity={on ? 1 : 0.22} style={{ transition: "opacity .25s" }} fill="none" stroke={tone} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d="M-9-7L0 0L-9 7" transform={`translate(${n(tip.x)} ${n(tip.y)}) rotate(${n(dir)})`} />
    </g>
  );
}

/** Arc around a joint, arrow at the end. Angles in degrees, SVG direction. */
export function ArcArrow({ c, r, a0, a1, on }: { c: Pt; r: number; a0: number; a1: number; on?: boolean }) {
  const p = (a: number) => ({ x: c.x + r * Math.cos(rad(a)), y: c.y + r * Math.sin(rad(a)) });
  const s = p(a0), e = p(a1);
  return <Arrow on={on} d={`M${n(s.x)} ${n(s.y)}A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${n(e.x)} ${n(e.y)}`} tip={e} dir={a1 + (a1 > a0 ? 90 : -90)} />;
}

export const Label = ({ x, y, children, on = true, anchor = "middle", tone = "var(--ink)", size = 16 }: {
  x: number; y: number; children: ReactNode; on?: boolean; anchor?: "start" | "middle" | "end"; tone?: string; size?: number;
}) => (
  <text x={x} y={y} textAnchor={anchor} fill={tone} fontSize={size} fontWeight="650" opacity={on ? 1 : 0.3} style={{ transition: "opacity .25s" }}>{children}</text>
);

export const Floor = ({ y, x0 = 16, x1 = 344 }: { y: number; x0?: number; x1?: number }) => (
  <path d={`M${x0} ${y}H${x1}`} stroke="var(--line)" strokeWidth="5" strokeLinecap="round" />
);
