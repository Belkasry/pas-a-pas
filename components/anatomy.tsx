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

/* ---- Shared shading. Same local coordinates everywhere, so one copy serves
        every foot in the drawing. ---- */

const FOOT = "M-21.5-12C-23-5-27 0-32 3C-40 7.5-49 12-57 15.5C-67 19-69 33-58 34C-52 34.6-45 34.8-38 34C-30 33-22 31.2-12 31.8C-5 32.4 4 34.2 14 34C22 33.6 25.5 28 24.8 21C23.8 13 19.5 8 17.8 0C17-5 17-9 17-12Z";
const CUFF = "M-25-17C-28-22-28-28-26-31C-30-35-30-43-26-47C-30-52-29-60-25-63C-28-70-27-80-25-85C-10-88 12-88 26-86C29-80 29-70 26-65C31-60 30-52 27-48C31-42 30-36 26-31C28-26 27-20 24-16C8-13-10-13-25-17Z";
const TOP_FOOT = "M-22 14L-24 0C-25-6-22-8-21.5-12C-22-24-25-33-27-42C-29-51-31-58-29.8-68C-29.5-72-28.6-76-28.6-82C-28.8-89-26.5-92.3-23.5-92C-19.5-91.5-18.2-87-18-82L-17.6-76C-18-84-20-90-20-95C-20-101-17.5-103.8-14.5-103.5C-10.5-103-8.8-98-8.6-93L-7.8-84C-8.4-92-10.6-100-10.4-105C-10-110.5-7.5-113-4.6-112.7C-0.5-112.3 1.6-107 1.7-101L2.2-90C1.8-99-0.6-107-0.3-112C0.2-117.5 3-120 6-119.7C10.5-119.3 12.6-114 12.4-107L13.4-93C15.4-94 14.8-101 14.3-106C13.5-115 18-122.4 25-122C32.5-121.5 36-113 35.5-105C35-98 33.2-95 33.5-89C34.6-83 35-79 33.6-72C31.5-60 27.5-48 25-38C23-28 21.5-20 22-14C24-9 25.5-5 24.3 1L22 14Z";
const TOP_CUFF = "M-30 8C-14 0 14 0 29 8C33 14 33 20 30 24C35 28 35 36 32 41C37 46 37 54 34 58L36 92L-37 92L-35 58C-38 54-38 46-33 41C-36 36-36 28-31 24C-34 20-34 14-30 8Z";

const Stops = ({ c, from, to }: { c: string; from: number; to: number }) => (
  <><stop offset="0" stopColor={c} stopOpacity={from} /><stop offset="1" stopColor={c} stopOpacity={to} /></>
);

export function Defs() {
  return (
    <defs>
      <clipPath id="c-foot"><path d={FOOT} /></clipPath>
      <clipPath id="c-cuff"><path d={CUFF} /></clipPath>
      <clipPath id="c-top"><path d={TOP_FOOT} /></clipPath>
      <clipPath id="c-topcuff"><path d={TOP_CUFF} /></clipPath>
      <pattern id="knit" width="6.5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 0.8L3.25 3.8L6.5 0.8" fill="none" stroke="#7a4300" strokeOpacity="0.34" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M0-0.6L3.25 2.4L6.5-0.6" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.9" strokeLinecap="round" />
      </pattern>
      <linearGradient id="g-sole" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="36"><Stops c="var(--skin-shade)" from={0} to={0.7} /></linearGradient>
      <radialGradient id="g-warm"><Stops c="var(--skin-blush)" from={0.6} to={0} /></radialGradient>
      <radialGradient id="g-light"><Stops c="var(--skin-light)" from={0.85} to={0} /></radialGradient>
      <linearGradient id="g-shin" gradientUnits="userSpaceOnUse" x1="-28" y1="0" x2="36" y2="0">
        <stop offset="0" stopColor="var(--skin-shade)" stopOpacity="0.28" /><stop offset="0.3" stopColor="var(--skin-light)" stopOpacity="0.4" />
        <stop offset="0.6" stopColor="var(--skin-shade)" stopOpacity="0" /><stop offset="1" stopColor="var(--skin-shade)" stopOpacity="0.6" />
      </linearGradient>
      <linearGradient id="g-round" gradientUnits="userSpaceOnUse" x1="-36" y1="0" x2="36" y2="0">
        <stop offset="0" stopColor="#6b3300" stopOpacity="0.34" /><stop offset="0.32" stopColor="#fff" stopOpacity="0.16" />
        <stop offset="0.65" stopColor="#6b3300" stopOpacity="0" /><stop offset="1" stopColor="#6b3300" stopOpacity="0.36" />
      </linearGradient>
      <linearGradient id="g-body" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.14" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#1c0a14" stopOpacity="0.26" />
      </linearGradient>
      <linearGradient id="g-drop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.2" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#1c0a14" stopOpacity="0.24" />
      </linearGradient>
      <radialGradient id="g-swell"><stop offset="0" stopColor="#d8415a" stopOpacity="0.75" /><stop offset="0.55" stopColor="#d8415a" stopOpacity="0.34" /><stop offset="1" stopColor="#d8415a" stopOpacity="0" /></radialGradient>
      <radialGradient id="g-shadow"><stop offset="0" stopColor="#2a1020" stopOpacity="0.34" /><stop offset="1" stopColor="#2a1020" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

/** Soft contact shadow on the floor. */
export const Shadow = ({ x, y, w }: { x: number; y: number; w: number }) => <ellipse cx={n(x)} cy={y} rx={n(w)} ry="6" fill="url(#g-shadow)" />;

/* ---- Side view of a foot: ankle at (0,0), toes towards -x, sole at y=34 ---- */

export const HEEL: Pt = { x: 16, y: 34 };
export const BALL: Pt = { x: -62, y: 34 };

/** Big toe first (furthest away), little toe last (nearest). */
const TOES = [0, 5.6, 11.4, 17.2, 23.4].map((d, i) => {
  const top = 15.5 + i * 2.3, h = i * 0.7;
  const x = (v: number) => n(v + d);
  return {
    d: `M-50 ${n(top)}C${x(-68)} ${n(top + 3)} ${x(-76)} ${n(19.5 + h)} ${x(-83)} ${n(22.5 + h)}C${x(-88.5)} ${n(25 + h)} ${x(-89.5)} 31.5 ${x(-86)} 33.3C${x(-83)} 34.6 ${x(-77)} 34.3 ${x(-72)} 34L-44 34Z`,
    nail: `M${x(-87)} ${n(26.5 + h * 0.8)}C${x(-85)} ${n(23.8 + h)} ${x(-82)} ${n(22.8 + h)} ${x(-79.5)} ${n(22.4 + h)}C${x(-80)} ${n(24.6 + h)} ${x(-83)} ${n(26.6 + h * 0.8)} ${x(-87)} ${n(26.5 + h * 0.8)}Z`,
  };
});

export function SideFoot({ at, r = 0, toe = 0, s = 1, other = false }: { at: Pt; r?: number; toe?: number; s?: number; other?: boolean }) {
  const skin = other ? "var(--skin-far)" : "var(--skin)";
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${n(s)})`}>
      <g transform={`rotate(${n(toe)} -62 24)`}>
        {TOES.map((t, i) => (
          <g key={i}>
            <path d={t.d} fill={skin} stroke="var(--skin-shade)" strokeWidth="1.1" strokeOpacity="0.75" />
            <path d={t.d} fill="url(#g-sole)" opacity="0.6" />
            <path d={t.nail} fill="var(--nail)" />
          </g>
        ))}
      </g>
      <circle cx="-2" cy="-1" r="18" fill={skin} />
      <path d={FOOT} fill={skin} />
      <g clipPath="url(#c-foot)">
        <rect x="-75" y="8" width="105" height="30" fill="url(#g-sole)" />
        <ellipse cx="15" cy="23" rx="17" ry="15" fill="url(#g-warm)" />
        <ellipse cx="-56" cy="28" rx="15" ry="11" fill="url(#g-warm)" />
        <path d="M-26 5C-36 10-46 15-60 21" fill="none" stroke="var(--skin-light)" strokeWidth="7" strokeLinecap="round" opacity="0.24" />
        <path d="M-22 13C-32 17-42 22-52 26M-12 17C-24 22-34 26-44 29" fill="none" stroke="var(--skin-shade)" strokeWidth="2.2" strokeLinecap="round" opacity="0.15" />
        <path d="M9-6C9 2 11 8 16 13" fill="none" stroke="var(--skin-shade)" strokeWidth="2.2" strokeLinecap="round" opacity="0.38" />
      </g>
      {/* outer ankle bone */}
      <ellipse cx="-2" cy="-1" rx="9" ry="10" fill="url(#g-light)" />
      <path d="M-8 6C-5 10.5 2 10.5 5 5" fill="none" stroke="var(--skin-shade)" strokeWidth="2.4" strokeLinecap="round" opacity="0.3" />
    </g>
  );
}

function Knit({ d, clip, folds, other }: { d: string; clip: string; folds: string; other: boolean }) {
  return (
    <g>
      <path d={d} fill={other ? "var(--sock-other)" : "var(--sock)"} />
      <g clipPath={`url(#${clip})`}>
        <rect x="-45" y="-95" width="90" height="195" fill="url(#knit)" />
        <path d={folds} fill="none" stroke={other ? "var(--sock-other-deep)" : "var(--sock-deep)"} strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />
        <rect x="-45" y="-95" width="90" height="195" fill="url(#g-round)" />
      </g>
    </g>
  );
}

/** Lower leg with its leg warmer, ankle at (0,0), knee straight up before rotation. */
export function Shank({ at, r = 0, s = 1, len = 220, other = false }: { at: Pt; r?: number; s?: number; len?: number; other?: boolean }) {
  // In the full figure the trousers hide the calf, so the leg stays slim there.
  const skin = len < 120 ? `L-19-${len}L19-${len}L17-14` : `C-21-45-25-90-27-${len}L35-${len}C42-120 25-52 17-14`;
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${n(s)})`}>
      <path d={`M-21.5 0L-21.5-14${skin}L17 0Z`} fill={other ? "var(--skin-far)" : "var(--skin)"} />
      <path d={`M-21.5-14${skin}Z`} fill="url(#g-shin)" />
      <Knit d={CUFF} clip="c-cuff" folds="M-27-31C-10-25 12-36 27-31M-27-47C-8-41 10-53 28-48M-26-63C-8-58 12-68 27-65" other={other} />
    </g>
  );
}

/* ---- Her own view of her left foot: ankle at (0,0), toes up,
        outside of the foot on the left, big toe on the right ---- */

export const BIG_TOE: Pt = { x: 24, y: -122 };

/** x, y, width, height, tilt */
const NAILS = [[-23.7, -88.3, 5, 4.6, -8], [-14.7, -99.4, 6, 5.6, -6], [-4.7, -108.2, 6.8, 6.2, -4], [6, -115, 7.6, 6.8, -2], [24.6, -112.6, 12.6, 12.4, 2]] as const;

export function TopFoot({ at, r = 0, sy = 1, s = 1.2 }: { at: Pt; r?: number; sy?: number; s?: number }) {
  return (
    <g>
      <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(r)}) scale(${s} ${n(s * sy)})`}>
        <path d={TOP_FOOT} fill="var(--skin)" />
        <g clipPath="url(#c-top)">
          <ellipse cx="-32" cy="-52" rx="13" ry="50" fill="var(--skin-shade)" opacity="0.28" />
          <ellipse cx="34" cy="-36" rx="11" ry="42" fill="var(--skin-shade)" opacity="0.3" />
          <ellipse cx="4" cy="-52" rx="19" ry="42" fill="url(#g-light)" opacity="0.8" />
          <ellipse cx="28" cy="-80" rx="13" ry="14" fill="url(#g-warm)" />
          <ellipse cx="-25" cy="-64" rx="10" ry="13" fill="url(#g-warm)" />
          <path d="M-13-74C-10-58-7-44-5-28M-3-82C-2-64-1-48-1-30M7-88C6-68 5-50 3-32" fill="none" stroke="var(--skin-shade)" strokeWidth="2.4" strokeLinecap="round" opacity="0.13" />
          <path d="M21-88C18-66 13-46 8-26" fill="none" stroke="var(--skin-light)" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
          <path d="M-27-79Q-23.5-81-20-79M-18-90Q-14-92-10-90M-8-98Q-4-100 0-98M3-105Q7-107 11-105M17-98Q25-101 33-98" fill="none" stroke="var(--skin-shade)" strokeWidth="1.1" strokeLinecap="round" opacity="0.28" />
          <ellipse cx="-20" cy="-1" rx="8" ry="9" fill="url(#g-light)" /><ellipse cx="20" cy="-4" rx="8" ry="9" fill="url(#g-light)" />
        </g>
        <path d="M-18.2-86L-17.6-74M-9-96L-7.8-82M1-104L2.2-88M13-108L13.4-91" fill="none" stroke="var(--skin-shade)" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        {NAILS.map(([x, y, w, h, a]) => (
          <rect key={x} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w * 0.34} fill="var(--nail)" stroke="var(--skin-shade)" strokeOpacity="0.35" strokeWidth="0.7" transform={`rotate(${a} ${x} ${y})`} />
        ))}
      </g>
      <g transform={`translate(${n(at.x)} ${n(at.y)}) scale(${s})`}>
        <Knit d={TOP_CUFF} clip="c-topcuff" folds="M-32 24C-14 16 14 16 31 24M-34 41C-14 32 14 32 33 41M-36 58C-14 49 14 49 35 58" other={false} />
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

const THIGH = 92, SHIN = 92, FOOT_SIZE = 0.62;
export const footScale = (s: number) => s * FOOT_SIZE;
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

/** A limb segment with a different width at each end, rounded unless cut flat. */
function taper(a: Pt, b: Pt, ra: number, rb: number, flat = false, flatStart = false) {
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
  const p = (q: Pt, r: number) => `${n(q.x + nx * r)} ${n(q.y + ny * r)}`;
  return `M${p(a, ra)}L${p(b, rb)}${flat ? "L" : `A${n(rb)} ${n(rb)} 0 0 0 `}${p(b, -rb)}L${p(a, -ra)}${flatStart ? "" : `A${n(ra)} ${n(ra)} 0 0 0 ${p(a, ra)}`}Z`;
}
const mix = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

function Leg({ hip, pose, s, other = false }: { hip: Pt; pose: FootPose; s: number; other?: boolean }) {
  const { mid } = reach(hip, pose.at, THIGH * s, SHIN * s, 1);
  const angle = (Math.atan2(mid.x - pose.at.x, pose.at.y - mid.y) * 180) / Math.PI;
  const hem = mix(mid, pose.at, 0.44), band = mix(mid, pose.at, 0.37);
  const cloth = other ? "var(--pants-far)" : "var(--pants)";
  const thigh = taper(hip, mid, 25 * s, 18.5 * s), calf = taper(mid, hem, 18.5 * s, 18 * s, true);
  return (
    <g>
      <Shank at={pose.at} r={angle} s={footScale(s)} len={88} other={other} />
      <SideFoot at={pose.at} r={pose.r} toe={pose.toe} s={footScale(s)} other={other} />
      <path d={thigh} fill={cloth} /><path d={calf} fill={cloth} />
      <path d={taper(band, hem, 18.2 * s, 18.2 * s, true, true)} fill="#1c0a14" opacity="0.16" />
      <path d={`M${n(mid.x - 6 * s)} ${n(mid.y - 4 * s)}q${n(7 * s)} ${n(5 * s)} ${n(17 * s)} ${n(s)}`} fill="none" stroke="#1c0a14" strokeOpacity="0.25" strokeWidth={n(2.2 * s)} strokeLinecap="round" />
    </g>
  );
}

function Arm({ from, to, s, far = false }: { from: Pt; to: Pt; s: number; far?: boolean }) {
  const { mid, end } = reach(from, to, 52 * s, 52 * s, -1);
  const wrist = mix(mid, end, 0.72), cuff = mix(mid, end, 0.58);
  const angle = (Math.atan2(end.y - mid.y, end.x - mid.x) * 180) / Math.PI;
  const upper = taper(from, mid, 16 * s, 13.5 * s), lower = taper(mid, cuff, 13.5 * s, 12.5 * s), rib = taper(cuff, wrist, 9.5 * s, 9 * s, true);
  const wool = far ? "var(--knit-far)" : "var(--knit)";
  const edge = { stroke: "var(--knit-deep)", strokeWidth: n(3 * s), strokeOpacity: far ? 0 : 0.8, strokeLinejoin: "round" as const };
  return (
    <g>
      <g transform={`translate(${n(wrist.x)} ${n(wrist.y)}) rotate(${n(angle)}) scale(${n(s)})`} fill={far ? "var(--skin-far)" : "var(--skin)"}>
        <path d="M-4-6.5C2-7 8-7.5 13-6.5C19-6 27-5 29-2.5C30-0.5 28 1 25 1.2C28 2 27 4.5 24 4.5C25 7 21 7.5 17 7C9 8 2 7-4 6.5Z" />
        <path d="M6-5C10-10 15-12 18-10.5C20-9 16-6 13-3Z" />
        <path d="M17-1.8L25-1.6M16 1.6L24 2M15 4.4L21 4.8" stroke="var(--skin-shade)" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      </g>
      <path d={rib} fill="var(--knit-deep)" />
      <path d={upper} fill={wool} {...edge} /><path d={lower} fill={wool} {...edge} />
      <path d={upper} fill={wool} /><path d={lower} fill={wool} />
    </g>
  );
}

export function Head({ at, s, closed = 0, tilt = 0 }: { at: Pt; s: number; closed?: number; tilt?: number }) {
  return (
    <g transform={`translate(${n(at.x)} ${n(at.y)}) rotate(${n(tilt)}) scale(${n(s)})`}>
      <path d="M-8 18L-5 46L17 46L21 8L2 8Z" fill="var(--skin-far)" />
      <circle cx="28" cy="18" r="11" fill="var(--hair)" />
      <path d="M22 13C27 11 33 13 35 18M23 23C28 26 33 24 36 20" fill="none" stroke="var(--hair-light)" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
      <path d="M-14-16C-20-12-22-6-22.5-3C-23-1-22.6 0-23.2 1.5C-24.5 4.5-27 7-27.6 8.8C-28 10.3-26 11-24.8 11.6C-25.2 13-26 14-25.6 15.2C-25.3 16-24.3 16.3-24 16.8C-24.8 17.6-25 18.8-24.3 19.8C-23.6 20.8-23 21.3-23.2 22.6C-23.6 25.5-21 27-17.5 26.6C-11 26-5 23 0 18L10 10L4-14Z" fill="var(--skin)" />
      <ellipse cx="-15" cy="12" rx="6.5" ry="5" fill="url(#g-warm)" />
      <path d="M-25.5 15C-23.5 14.6-22 15.4-20.5 16.6C-22 18.8-23.3 19.6-24.5 19.3C-25 18.2-24.7 17.4-24 16.8C-24.8 16.3-25.5 15.8-25.5 15Z" fill="var(--lip)" />
      {closed > 0.5
        ? <path d="M-21.5 2.5Q-18.5 5.2-14.5 3" fill="none" stroke="var(--hair)" strokeWidth="1.9" strokeLinecap="round" />
        : <><path d="M-22 1.8Q-19-1.5-14.5 1" fill="none" stroke="var(--hair)" strokeWidth="1.9" strokeLinecap="round" /><circle cx="-19.3" cy="2" r="1.9" fill="var(--hair)" /></>}
      <path d="M-22-4.5Q-18-8-12.5-5.5" fill="none" stroke="var(--hair)" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M-20.5-9C-23-19-10-26 3-25C20-24 32-11 31 4C30.5 14 26 21 18 23C11 21 8 16 7 9C2 8-3 3-5-4C-10-10-15-11-20.5-9Z" fill="var(--hair)" />
      <path d="M-14-15C-2-21 14-17 22-3M-6-9C4-11 14-5 18 8" fill="none" stroke="var(--hair-light)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <path d="M3 6C6 3 10 6 9 10.5C8 14 4 14.5 3 11Z" fill="var(--skin)" /><path d="M5 7.5C7 7 8 9 7 11" fill="none" stroke="var(--skin-shade)" strokeWidth="1" />
    </g>
  );
}

const JUMPER = "M-7-110C-15-104-20-92-23-76C-26-58-31-38-33-22C-34-12-32-2-27 4C-10 9 12 10 27 6C32 0 34-10 33-24C34-46 35-74 30-94C28-104 24-110 19-114C10-108 0-107-7-110Z";

export function Figure({ hip, s, left, right, lean = 0, handL, handR, closed = 0 }: {
  hip: Pt; s: number; left: FootPose; right: FootPose; lean?: number; handL: Pt; handR: Pt; closed?: number;
}) {
  const up = (h: number, x = 0) => {
    const q = rot({ x: x * s, y: -h * s }, lean);
    return { x: hip.x + q.x, y: hip.y + q.y };
  };
  return (
    <g>
      <Arm from={up(94)} to={handR} s={s} far />
      <Leg hip={hip} pose={right} s={s} other />
      <Leg hip={hip} pose={left} s={s} />
      <Head at={up(151, 2)} s={s} closed={closed} tilt={lean} />
      <g transform={`translate(${n(hip.x)} ${n(hip.y)}) rotate(${n(lean)}) scale(${n(s)})`}>
        <path d={JUMPER} fill="var(--knit)" />
        <path d={JUMPER} fill="url(#g-body)" />
        <path d="M-15-84C-18-60-24-36-25-10M-4-92C-6-62-11-34-11-6M22-84C24-58 21-30 18-6" fill="none" stroke="var(--knit-deep)" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <path d="M-31-6C-32-2-30 2-27 4C-10 9 12 10 27 6C30 3 31 0 32-4C14 1-12 0-31-6Z" fill="var(--knit-deep)" />
        <path d="M-8-110C0-106 11-107 19-114L22-109C13-101-1-100-11-105Z" fill="var(--knit-deep)" />
      </g>
      <Arm from={up(94, 7)} to={handL} s={s} />
    </g>
  );
}

/* ---- Marks ---- */

export function Arrow({ d, tip, dir, on = true, tone = "var(--ink)" }: { d: string; tip: Pt; dir: number; on?: boolean; tone?: string }) {
  return (
    <g opacity={on ? 1 : 0.22} style={{ transition: "opacity .25s" }} fill="none" stroke={tone} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d="M-7.5-5.5L0 0L-7.5 5.5" transform={`translate(${n(tip.x)} ${n(tip.y)}) rotate(${n(dir)})`} />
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
  <path d={`M${x0} ${y}H${x1}`} stroke="var(--floor)" strokeWidth="4" strokeLinecap="round" />
);
