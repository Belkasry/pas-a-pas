import type { ExerciseId } from "@/lib/program";
import {
  ArcArrow, Arrow, BALL, BIG_TOE, Defs, Figure, Floor, HEEL, Label, LEG, Shadow, Shank, SideFoot, TopFoot,
  aimToe, ease, footScale, lerp, n, pivot, rot, track, type FootPose, type Pt,
} from "./anatomy";
import { ALPHABET, trace } from "./letters";

/** loop: shows the whole movement. hold: she is holding the position. idle: waiting. */
export type Pose = "loop" | "hold" | "idle";
type P = { t: number; pose: Pose };
const phase = (t: number, cycle: number) => (((t % cycle) + cycle) % cycle) / cycle;

/* ---------- Phase 1 ---------- */

function Cushion({ x, y, w = 120, h = 60, r = 0, tone = "var(--cushion)" }: { x: number; y: number; w?: number; h?: number; r?: number; tone?: string }) {
  const d = `M8 6C${w * 0.3} ${-h * 0.08} ${w * 0.7} ${-h * 0.08} ${w - 8} 6C${w + 3} ${h * 0.3} ${w + 3} ${h * 0.7} ${w - 6} ${h - 4}C${w * 0.7} ${h * 1.06} ${w * 0.3} ${h * 1.06} 6 ${h - 4}C-3 ${h * 0.7}-3 ${h * 0.3} 8 6Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r} ${w / 2} ${h / 2})`}>
      <path d={d} fill={tone} /><path d={d} fill="url(#g-drop)" />
      <path d={`M10 ${h * 0.55}C${w * 0.3} ${h * 0.68} ${w * 0.7} ${h * 0.68} ${w - 10} ${h * 0.52}`} fill="none" stroke="#2a1020" strokeOpacity="0.12" strokeWidth="1.5" />
    </g>
  );
}

function Elevation({ t, pose }: P) {
  const p = phase(t, 10);
  const loop = pose === "loop";
  const lift = loop ? track(p, [[0, 0], [0.2, 30], [0.27, 25], [0.86, 25], [1, 0]]) : 25;
  const cushions = loop ? track(p, [[0, 0], [0.18, 1], [0.88, 1], [1, 0]]) : 1;
  const swell = loop ? track(p, [[0, 1], [0.3, 1], [0.84, 0], [1, 0]]) : 1 - p;
  const s = 0.68, hip = { x: 206, y: 208 };
  // She is the same standing figure, laid on her back: head right, face up.
  const lying = (q: Pt): Pt => ({ x: q.y - hip.y, y: hip.x - q.x });
  const along = (d: number): Pt => {
    const q = rot({ x: -d, y: 0 }, lift);
    return { x: hip.x + q.x, y: hip.y + q.y };
  };
  const ankle = along(LEG * s * 0.995);
  const flowing = !loop || (p > 0.27 && p < 0.86);
  return (
    <>
      <path d="M40 150C40 128 60 122 84 124L300 124C330 122 346 134 346 158L346 240L40 240Z" fill="var(--sofa-back)" />
      <path d="M193 126V228" stroke="#2a1020" strokeOpacity="0.12" strokeWidth="2" />
      <path d="M58 268L54 284M318 268L322 284" stroke="var(--wood)" strokeWidth="7" strokeLinecap="round" />
      <rect x="20" y="230" width="332" height="42" rx="16" fill="var(--sofa)" /><rect x="20" y="230" width="332" height="42" rx="16" fill="url(#g-drop)" />
      <g transform={`translate(${n((1 - cushions) * -150)} 0)`} opacity={cushions}>
        <Cushion x={52} y={203} w={112} h={32} tone="var(--cushion-deep)" />
        <Cushion x={56} y={177} w={96} h={31} r={10} />
      </g>
      <Cushion x={286} y={192} w={66} h={42} />
      <path d="M22 187H262" stroke="#fff" strokeWidth="1.8" strokeDasharray="2 7" strokeLinecap="round" opacity="0.75" />
      <g transform={`translate(${hip.x} ${hip.y}) rotate(90)`}>
        <Figure hip={{ x: 0, y: 0 }} s={s} left={{ at: lying(ankle), r: lift, toe: 0 }} right={{ at: lying({ x: 142, y: 216 }), r: -90, toe: 0 }}
          handL={lying({ x: 222, y: 186 })} handR={lying({ x: 216, y: 184 })} closed={1} />
      </g>
      <g transform={`translate(258 194) scale(${n(1 + 0.1 * Math.sin(t * 6))})`}>
        <path d="M0 6C-11-2-7-11 0-6C7-11 11-2 0 6Z" fill="var(--heart)" stroke="#fff" strokeOpacity="0.6" strokeWidth="1" />
      </g>
      {/* swelling around the ankle, melting away */}
      <circle cx={n(ankle.x)} cy={n(ankle.y)} r={n(16 + 16 * swell)} fill="url(#g-swell)" opacity={n(0.75 * swell)} />
      {flowing && [0, 1, 2, 3].map((i) => {
        const k = (t / 2.6 + i / 4) % 1;
        const q = along(118 - k * 96);
        return <circle key={i} cx={n(q.x)} cy={n(q.y)} r="2.8" fill="#fff" opacity={n(Math.sin(k * Math.PI) * 0.9)} />;
      })}
      <Label x={24} y={50} anchor="start">Le pied plus haut</Label>
      <Label x={24} y={71} anchor="start">que le cœur</Label>
      <Arrow d="M30 176V118" tip={{ x: 30, y: 118 }} dir={-90} />
    </>
  );
}

function Pump({ t, pose }: P) {
  const p = phase(t, 2);
  const a = pose === "idle" ? 0 : lerp(16, -36, (1 - Math.cos(p * 2 * Math.PI)) / 2);
  const at = { x: 172, y: 186 };
  const back = p >= 0.5;
  const idle = pose === "idle";
  return (
    <>
      <Cushion x={214} y={206} w={170} h={58} />
      <g opacity=".16"><SideFoot at={at} r={106} s={1.150} /><SideFoot at={at} r={54} s={1.150} /></g>
      <Shank at={at} r={90} s={1.150} />
      <SideFoot at={at} r={90 + a} s={1.150} />
      <ArcArrow c={at} r={134} a0={-110} a1={-82} on={!idle && back} />
      <ArcArrow c={at} r={134} a0={-122} a1={-150} on={!idle && !back} />
      <Label x={222} y={42} anchor="start" on={idle || back}>Ramène</Label>
      <Label x={20} y={76} anchor="start" on={idle || !back}>Pointe</Label>
    </>
  );
}

function InnerZone({ x, small = false }: { x: number; small?: boolean }) {
  return (
    <g>
      <rect x={x} y="34" width={348 - x} height="200" rx="22" fill="var(--danger)" opacity="0.11" />
      <path d={`M${x} 56V212`} stroke="var(--danger)" strokeWidth="2.5" strokeDasharray="2 8" strokeLinecap="round" />
      <g transform={`translate(${(x + 348) / 2} 118)`} fill="none" stroke="var(--danger)" strokeWidth="3.5" strokeLinecap="round">
        <circle r="15" /><path d="M-10.5-10.5L10.5 10.5" />
      </g>
      <Label x={(x + 348) / 2} y={162} tone="var(--danger)" size={14}>{small ? "Pas ici" : "Jamais"}</Label>
      {!small && <Label x={(x + 348) / 2} y={180} tone="var(--danger)" size={14}>ce côté</Label>}
    </g>
  );
}

const TOP: Pt = { x: 164, y: 240 };
const S = 1.200;
const NEUTRAL: Pt = { x: TOP.x + BIG_TOE.x * S, y: 104 };

function Circles({ t, pose }: P) {
  const p = phase(t, 4);
  const rx = 74, ry = 38;
  const spot = (q: number): Pt => {
    if (q < 0.76) {
      const u = -Math.PI / 2 + ease(q / 0.76) * Math.PI;
      return { x: NEUTRAL.x - rx * Math.cos(u), y: NEUTRAL.y + ry * Math.sin(u) };
    }
    return { x: NEUTRAL.x, y: NEUTRAL.y + ry - 2 * ry * ease((q - 0.76) / 0.24) };
  };
  const toe = pose === "idle" ? NEUTRAL : spot(p);
  const top = NEUTRAL.y - ry, bottom = NEUTRAL.y + ry;
  const step = p < 0.38 ? "Ouvre" : p < 0.76 ? "Descends" : "Remonte au milieu";
  return (
    <>
      <InnerZone x={262} />
      <TopFoot at={TOP} s={S} {...aimToe(TOP, toe, S)} />
      <path d={`M${NEUTRAL.x} ${top}A${rx} ${ry} 0 0 0 ${NEUTRAL.x} ${bottom}Z`} fill="none" stroke="var(--ink)" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" opacity=".65" />
      <Arrow d="" tip={{ x: NEUTRAL.x - rx, y: NEUTRAL.y + 5 }} dir={90} />
      <circle cx={n(toe.x)} cy={n(toe.y)} r="9" fill="var(--ink)" stroke="var(--paper)" strokeWidth="3" />
      <Label x={20} y={36} anchor="start" size={20}>{pose === "idle" ? "" : step}</Label>
      <Label x={20} y={212} anchor="start" size={14}>← Extérieur</Label>
    </>
  );
}

function Alphabet({ t, pose }: P) {
  const i = Math.floor(t / 4) % ALPHABET.length;
  const letter = ALPHABET[i];
  const p = phase(t, 4);
  const { pen, ink } = trace(letter, pose === "idle" ? 0 : (p - 0.08) / 0.77);
  const place = (q: Pt): Pt => ({ x: NEUTRAL.x - 72 + q.x * 0.72, y: 62 + q.y * 0.76 });
  const toe = pose === "idle" ? NEUTRAL : place(pen);
  return (
    <>
      <InnerZone x={272} small />
      <TopFoot at={TOP} s={S} {...aimToe(TOP, toe, S)} />
      <g fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        {pose !== "idle" && ink.map((st, k) => <path key={k} d={"M" + st.map((q) => { const z = place(q); return `${n(z.x)} ${n(z.y)}`; }).join("L")} />)}
      </g>
      <circle cx={n(toe.x)} cy={n(toe.y)} r="9" fill="var(--ink)" stroke="var(--paper)" strokeWidth="3" />
      <text x="24" y="92" fontSize="76" fontWeight="700" fill="var(--ink)" fontFamily="var(--font-display)">{letter}</text>
      <Label x={20} y={212} anchor="start" size={14}>← Extérieur</Label>
    </>
  );
}

/* ---------- Phase 2 ---------- */

function Band({ from, to, pull }: { from: Pt; to: Pt; pull: number }) {
  return (
    <g strokeLinecap="round">
      <path d={`M${n(from.x)} ${n(from.y)}L${n(to.x)} ${n(to.y)}`} stroke="var(--band)" strokeWidth={n(lerp(21, 14, pull))} />
      <path d={`M${n(from.x)} ${n(from.y)}L${n(to.x)} ${n(to.y)}`} stroke="var(--band-light)" strokeWidth="2.500" strokeDasharray={`${n(lerp(7, 13, pull))} 9`} />
    </g>
  );
}

const PUSH: [number, number][] = [[0, 0], [0.3, 1], [0.5, 1], [1, 0]];

function Eversion({ t, pose }: P) {
  const p = phase(t, 4);
  const k = pose === "idle" ? 0 : track(p, PUSH);
  const r = -27 * k;
  const at = { x: 176, y: 240 };
  const edge = rot({ x: -28 * S, y: -66 * S }, r);
  const to = { x: at.x + edge.x, y: at.y + edge.y };
  const push = p < 0.5;
  return (
    <>
      <rect x="314" y="36" width="16" height="280" rx="5" fill="var(--wood)" /><rect x="314" y="36" width="16" height="280" rx="5" fill="url(#g-body)" />
      <g opacity=".16"><TopFoot at={at} s={S} r={-27} /></g>
      <TopFoot at={at} s={S} r={r} />
      <Band from={{ x: 322, y: 156 }} to={to} pull={k} />
      <rect x="311" y="141" width="23" height="30" rx="8" fill="var(--band)" />
      <ArcArrow c={at} r={172} a0={-94} a1={-120} on={pose !== "idle" && push} />
      <Label x={18} y={36} anchor="start" size={20}>{pose === "idle" ? "" : push ? (p < 0.3 ? "Pousse" : "Tiens") : "Freine le retour"}</Label>
      <Label x={18} y={252} anchor="start" size={14}>← Extérieur</Label>
      <Label x={228} y={258} anchor="start" size={14}>Talon</Label>
      <Label x={228} y={276} anchor="start" size={14}>immobile</Label>
    </>
  );
}

function Tiptoes({ t, pose }: P) {
  const p = phase(t, 4);
  const k = pose === "idle" ? 0 : track(p, [[0, 0], [0.36, 1], [0.5, 1], [1, 0]]);
  const r = -36 * k, s = 0.680, fs = footScale(s), floor = 276;
  const foot = (x: number): FootPose => ({ at: pivot({ x, y: floor }, BALL, r, fs), r, toe: -r });
  const L = foot(116), R = foot(128);
  const hip = { x: L.at.x + 5, y: L.at.y - LEG * s * 0.996 };
  const c: Pt = { x: 312, y: 200 };
  const zoom = pivot({ x: c.x - 72, y: 230 }, BALL, r, 0.950);
  return (
    <>
      <Floor y={floor + 3} x1={206} />
      <rect x="14" y="112" width="72" height="166" rx="5" fill="var(--wood)" /><rect x="14" y="112" width="72" height="166" rx="5" fill="url(#g-body)" />
      <path d="M22 142H78M22 190H78" stroke="#2a1020" strokeOpacity="0.2" strokeWidth="2" /><circle cx="70" cy="127" r="3" fill="var(--sock)" /><circle cx="70" cy="166" r="3" fill="var(--sock)" />
      <rect x="8" y="103" width="112" height="11" rx="4" fill="var(--wood-top)" />
      <Shadow x={118} y={floor + 3} w={46} />
      <Figure hip={hip} s={s} left={L} right={R} handL={{ x: 114, y: 97 }} handR={{ x: 106, y: 97 }} />
      <clipPath id="zoom"><circle cx="274" cy="196" r="76" /></clipPath>
      <circle cx="274" cy="196" r="76" fill="var(--paper)" />
      <g clipPath="url(#zoom)">
        <rect x="190" y="230" width="170" height="60" fill="var(--floor)" />
        <Shadow x={262} y={231} w={70} />
        <Shank at={zoom} r={4} s={0.950} />
        <SideFoot at={zoom} r={r} toe={-r} s={0.950} />
      </g>
      <Arrow d="M334 222V184" tip={{ x: 334, y: 184 }} dir={-90} on={pose !== "idle" && p < 0.36} />
      <Label x={274} y={64} size={20}>{pose === "idle" ? "" : p < 0.36 ? "Monte" : p < 0.5 ? "Tiens" : "Redescends"}</Label>
      <Label x={274} y={86} size={14} on={p >= 0.5 || pose === "idle"}>lentement</Label>
    </>
  );
}

function Towel({ t, pose }: P) {
  const p = pose === "idle" ? 0 : phase(t, 5);
  const s = 1.150, floor = 268;
  const toe = track(p, [[0, 0], [0.12, 24], [0.3, -34], [0.8, -34], [0.92, 22], [1, 0]]);
  const r = track(p, [[0, 0], [0.12, 5], [0.3, 7], [0.5, 23], [0.64, 23], [0.8, 7], [1, 0]]);
  const at = pivot({ x: 236, y: floor }, HEEL, r, s);
  const q = rot({ x: -30, y: 7 }, toe);
  const tipOff = rot({ x: (-62 + q.x) * s, y: (24 + q.y) * s }, r);
  const tip = { x: at.x + tipOff.x, y: at.y + tipOff.y };
  const grab = track(p, [[0, 0], [0.24, 0], [0.32, 1], [0.79, 1], [0.86, 0], [1, 0]]);
  const g = { x: tip.x + 6, y: lerp(floor - 5, tip.y + 2, grab) };
  const step = p < 0.12 ? "Ouvre les orteils" : p < 0.32 ? "Attrape" : p < 0.64 ? "Soulève" : p < 0.8 ? "Repose" : "Relâche";
  return (
    <>
      <Floor y={floor + 3} />
      <Shadow x={200} y={floor + 3} w={96} />
      <Shank at={at} r={9} s={s} />
      <path d={`M${n(g.x - 78 + 22 * grab)} ${floor - 4}C${n(g.x - 48)} ${floor - 4 - 10 * grab} ${n(g.x - 14)} ${n(g.y + 14 * grab)} ${n(g.x)} ${n(g.y)}C${n(g.x + 14)} ${n(g.y + 16 * grab)} ${n(g.x + 18)} ${floor - 4} ${n(g.x + 52 - 14 * grab)} ${floor - 4}`} fill="none" stroke="var(--band)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <SideFoot at={at} r={r} toe={toe} s={s} />
      <Label x={24} y={48} anchor="start" size={20}>{pose === "idle" ? "" : step}</Label>
      <Arrow d="M52 204V160" tip={{ x: 52, y: 160 }} dir={-90} on={p >= 0.32 && p < 0.64} />
    </>
  );
}

function Dorsal({ t, pose }: P) {
  const p = phase(t, 4);
  const k = pose === "idle" ? 0 : track(p, PUSH);
  const a = lerp(-14, 17, k);
  const at = { x: 192, y: 186 };
  const d = rot({ x: -58 * 1.150, y: 14 * 1.150 }, 90 + a);
  const push = p < 0.5;
  return (
    <>
      <Cushion x={232} y={206} w={160} h={58} />
      <rect x="22" y="70" width="16" height="250" rx="5" fill="var(--wood)" /><rect x="22" y="70" width="16" height="250" rx="5" fill="url(#g-body)" />
      <g opacity=".16"><SideFoot at={at} r={107} s={1.150} /></g>
      <Shank at={at} r={90} s={1.150} />
      <SideFoot at={at} r={90 + a} s={1.150} />
      <Band from={{ x: 32, y: 150 }} to={{ x: at.x + d.x + 6, y: at.y + d.y }} pull={k} />
      <rect x="19" y="135" width="23" height="30" rx="8" fill="var(--band)" />
      <ArcArrow c={at} r={134} a0={-116} a1={-84} on={pose !== "idle" && push} />
      <Label x={52} y={36} anchor="start" size={20}>{pose === "idle" ? "" : push ? (p < 0.3 ? "Ramène" : "Tiens") : "Relâche lentement"}</Label>
    </>
  );
}

/* ---------- Phase 3 ---------- */

function Balance({ t, pose, kind }: P & { kind: "mur" | "libre" | "yeux" }) {
  const p = phase(t, 7);
  const k = pose === "idle" ? 0 : pose === "hold" ? ease(t / 0.7) : track(p, [[0, 0], [0.14, 1], [0.84, 1], [1, 0]]);
  const amp = (kind === "mur" ? 0.8 : kind === "libre" ? 1.900 : 2.800) * k;
  const sway = (Math.sin(t * 2.300) + 0.6 * Math.sin(t * 3.700 + 1)) * amp;
  const s = 0.660, fs = footScale(s), floor = 276, x = kind === "mur" ? 176 : 190;
  const left: FootPose = { at: { x, y: floor - 34 * fs }, r: 0, toe: Math.abs(sway) * 1.500 };
  const right: FootPose = { at: { x: lerp(x + 12, x + 22, k), y: lerp(floor - 34 * fs, 216, k) }, r: -14 * k, toe: 0 };
  const hip = { x: x + 3 + sway, y: left.at.y - LEG * s * 0.982 };
  const wall = kind === "mur" ? x - 68 : 60;
  const sh = { x: hip.x, y: hip.y - 104 * s };
  const handL = kind === "mur" ? { x: wall + 6, y: sh.y + 22 } : { x: sh.x - 46 - sway, y: sh.y + 40 - 8 * k };
  const handR = kind === "mur" ? { x: sh.x + 12, y: sh.y + 62 } : { x: sh.x + 40 - sway, y: sh.y + 44 - 8 * k };
  const closed = kind !== "yeux" ? 0 : pose === "idle" ? 0 : pose === "hold" ? (t > 1 ? 1 : 0) : p > 0.24 && p < 0.8 ? 1 : 0;
  const lid = kind !== "yeux" ? 0 : pose === "idle" ? 0 : pose === "hold" ? ease((t - 0.8) / 0.5) : track(p, [[0, 0], [0.2, 0], [0.28, 1], [0.78, 1], [0.84, 0], [1, 0]]);
  return (
    <>
      <rect x={wall - 140} y="0" width="140" height="279" fill="var(--wall)" /><path d={`M${wall} 0V279`} stroke="#2a1020" strokeOpacity="0.18" strokeWidth="2" />
      <Floor y={floor + 3} x0={wall + 2} />
      <Shadow x={x - 8} y={floor + 3} w={42} />
      <Figure hip={hip} s={s} left={left} right={right} lean={sway * 0.4} handL={handL} handR={handR} closed={closed} />
      {kind === "mur" && <circle cx={wall + 5} cy={sh.y + 22} r={n(12 + 3 * Math.sin(t * 3))} fill="none" stroke="var(--ink)" strokeWidth="2.500" opacity=".55" />}
      {kind === "mur" && <><Label x={238} y={76} anchor="start" size={15}>Le bout des</Label><Label x={238} y={95} anchor="start" size={15}>doigts suffit</Label></>}
      {kind === "libre" && <><Label x={256} y={76} anchor="start" size={15}>Le mur reste</Label><Label x={256} y={95} anchor="start" size={15}>tout près</Label></>}
      {kind === "yeux" && (
        <g transform="translate(300 84)">
          <circle r="38" fill="var(--paper)" />
          <clipPath id="eye"><path d="M-25 0Q0-24 25 0Q0 24-25 0Z" /></clipPath>
          <g clipPath="url(#eye)">
            <rect x="-26" y="-26" width="52" height="52" fill="var(--eye)" />
            <circle r="9.500" fill="var(--hair)" />
            <rect x="-26" y={n(-52 + 40 * lid)} width="52" height="40" fill="var(--skin)" />
            <rect x="-26" y={n(14 - 14 * lid)} width="52" height="30" fill="var(--skin)" />
          </g>
          <path d={`M-25 0Q0 ${n(lerp(-24, 11, lid))} 25 0`} fill="none" stroke="var(--hair)" strokeWidth="3.500" strokeLinecap="round" />
          <Label x={0} y={62} size={15}>{lid > 0.5 ? "Yeux fermés" : "Yeux ouverts"}</Label>
        </g>
      )}
      <Label x={256} y={250} anchor="start" size={15} on={k > 0.5}>Pied gauche</Label>
    </>
  );
}

type Gait = { x: number; stride: number; stance: number; roll: boolean };

/** One foot through a full step. p=0 is the moment it touches the floor. */
function stepPose(p: number, g: Gait, floor: number, fs: number): FootPose {
  const { x, stride, stance, roll } = g;
  const flatX = (q: number) => x - stride + 2 * stride * (q / stance);
  const flat = (q: number): Pt => ({ x: flatX(q), y: floor - 34 * fs });
  const START = roll ? 20 : 0, END = roll ? -38 : -4;
  const grounded = (q: number): FootPose => {
    const f = q / stance;
    if (f < 0.22) {
      const r = START * (1 - ease(f / 0.22));
      return { at: pivot({ x: flatX(q) + HEEL.x * fs, y: floor }, HEEL, r, fs), r, toe: 0 };
    }
    if (f > 0.58) {
      const r = END * ease((f - 0.58) / 0.42);
      return { at: pivot({ x: flatX(q) + BALL.x * fs, y: floor }, BALL, r, fs), r, toe: -r };
    }
    return { at: flat(q), r: 0, toe: 0 };
  };
  if (p <= stance) return grounded(p);
  const k = (p - stance) / (1 - stance);
  const a = grounded(stance), b = grounded(0);
  return {
    at: { x: lerp(a.at.x, b.at.x, ease(k)), y: lerp(a.at.y, b.at.y, k) - Math.sin(k * Math.PI) * (roll ? 9 : 5) },
    r: lerp(a.r, b.r, ease(k * 1.250)),
    toe: lerp(a.toe, 0, ease(k * 2)),
  };
}

function Walker({ cx, t, good }: { cx: number; t: number; good: boolean }) {
  const cycle = 2.400, p = phase(t, cycle), s = 0.54, fs = footScale(s), floor = 254;
  const speed = good ? 0.86 : 0.56; // half-stride per unit of stance, x100
  const mk = (stance: number, roll: boolean): Gait => ({ x: cx, stride: (speed * stance * 100) / 2, stance, roll });
  const L = good ? mk(0.6, true) : mk(0.42, false);
  const R = good ? mk(0.6, true) : mk(0.74, true);
  const left = stepPose(p, L, floor, fs);
  const right = stepPose((p + (good ? 0.5 : 0.63)) % 1, R, floor, fs);
  const onLeft = p < L.stance;
  const dip = good ? 1.200 * Math.cos(p * 4 * Math.PI) : track(p, [[0, 0], [0.18, 5], [0.42, 0], [1, 0]]);
  const hip = { x: cx + 2, y: floor - 34 * fs - LEG * s * 0.967 + dip };
  const lean = good ? -2 : track(p, [[0, -3], [0.2, -13], [0.46, -4], [1, -3]]);
  const swing = Math.cos(p * 2 * Math.PI) * (good ? 20 : 7);
  const sh = { x: hip.x + Math.sin((lean * Math.PI) / 180) * 104 * s, y: hip.y - 104 * s };
  const f = p / L.stance;
  const word = good ? (!onLeft ? "" : f < 0.22 ? "Talon" : f < 0.58 ? "Plante" : "Pointe") : onLeft ? "Pied raide" : "";
  const belt = ((speed * 100 * t) / cycle) % 34;
  return (
    <g>
      <clipPath id={good ? "w1" : "w2"}><rect x={cx - 76} y="0" width="152" height="300" /></clipPath>
      <g clipPath={`url(#${good ? "w1" : "w2"})`}>
        <path d={`M${cx - 76} ${floor + 3}H${cx + 76}`} stroke="var(--floor)" strokeWidth="4" /><Shadow x={cx} y={floor + 3} w={44} />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={n(cx - 94 + i * 34 + belt)} cy={floor + 12} r="2.500" fill="var(--ink)" opacity=".35" />)}
      </g>
      <Figure hip={hip} s={s} left={left} right={right} lean={lean} handL={{ x: sh.x + swing, y: sh.y + 57 }} handR={{ x: sh.x - swing, y: sh.y + 57 }} />
      <Label x={cx} y={287} size={17} tone={good ? "var(--good)" : "var(--danger)"}>{word}</Label>
    </g>
  );
}

function Walk({ t, pose }: P) {
  const u = pose === "idle" ? 0.4 : t;
  return (
    <>
      <rect x="4" y="4" width="172" height="292" rx="22" fill="var(--paper)" opacity="0.8" />
      <rect x="184" y="4" width="172" height="292" rx="22" fill="var(--paper)" opacity="0.8" />
      <Label x={90} y={27} size={16} tone="var(--good)">✓ À faire</Label>
      <Label x={270} y={27} size={16} tone="var(--danger)">✕ À éviter</Label>
      <Walker cx={90} t={u} good />
      <Walker cx={270} t={u} good={false} />
    </>
  );
}

const ALT: Record<ExerciseId, string> = {
  elevation: "Allongée, la jambe gauche monte sur des coussins, le pied plus haut que le cœur, et le gonflement diminue.",
  alphabet: "Le gros orteil gauche dessine les lettres de l’alphabet dans l’air.",
  pompe: "Le pied se plie vers le tibia puis se pointe vers l’avant.",
  cercles: "Le pied monte, s’ouvre vers l’extérieur, descend et revient au milieu, sans aller vers l’intérieur.",
  eversion: "Le pied pousse un élastique vers l’extérieur puis revient lentement.",
  pointes: "Debout, les mains sur un meuble, les deux talons se soulèvent puis redescendent.",
  chiffon: "Les orteils attrapent un chiffon au sol, le soulèvent et le relâchent.",
  dorsale: "Le pied tire un élastique vers le tibia puis relâche lentement.",
  mur: "Debout sur le pied gauche, le bout des doigts au mur.",
  libre: "Debout sur le pied gauche, sans appui des mains, près d’un mur.",
  yeux: "Debout sur le pied gauche, les yeux fermés, près d’un mur.",
  marche: "À gauche, un pas bien déroulé du talon à la pointe. À droite, le pas qui boite, à éviter.",
};

export function Scene({ id, t, pose = "loop" }: { id: ExerciseId; t: number; pose?: Pose }) {
  const p = { t, pose };
  return (
    <svg viewBox="0 0 360 300" className="scene" role="img" aria-label={ALT[id]}>
      <Defs />
      {id === "elevation" && <Elevation {...p} />}
      {id === "pompe" && <Pump {...p} />}
      {id === "cercles" && <Circles {...p} />}
      {id === "alphabet" && <Alphabet {...p} />}
      {id === "eversion" && <Eversion {...p} />}
      {id === "pointes" && <Tiptoes {...p} />}
      {id === "chiffon" && <Towel {...p} />}
      {id === "dorsale" && <Dorsal {...p} />}
      {(id === "mur" || id === "libre" || id === "yeux") && <Balance {...p} kind={id} />}
      {id === "marche" && <Walk {...p} />}
    </svg>
  );
}
