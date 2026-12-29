import type { Pt } from "./anatomy";

type Stroke = [number, number][];
/** Points along an ellipse, angles in degrees (y goes down). */
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Stroke => {
  const k = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 12));
  return Array.from({ length: k + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / k) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
};

const SHAPES: Record<string, Stroke[]> = {
  A: [[[5, 100], [50, 0], [95, 100]], [[23, 62], [77, 62]]],
  B: [[[12, 0], [12, 100]], [[12, 0], ...arc(50, 25, 28, 25, -90, 90), [12, 50]], [[12, 50], ...arc(54, 75, 32, 25, -90, 90), [12, 100]]],
  C: [arc(54, 50, 46, 50, -45, -315)],
  D: [[[12, 0], [12, 100]], [[12, 0], ...arc(40, 50, 50, 50, -90, 90), [12, 100]]],
  E: [[[85, 0], [15, 0], [15, 100], [85, 100]], [[15, 50], [72, 50]]],
  F: [[[85, 0], [15, 0], [15, 100]], [[15, 48], [72, 48]]],
  G: [[...arc(52, 50, 45, 50, -45, -360), [58, 50]]],
  H: [[[12, 0], [12, 100]], [[88, 0], [88, 100]], [[12, 50], [88, 50]]],
  I: [[[50, 0], [50, 100]]],
  J: [[[70, 0], ...arc(42, 70, 28, 30, 0, 160)]],
  K: [[[14, 0], [14, 100]], [[84, 0], [14, 58]], [[38, 38], [88, 100]]],
  L: [[[18, 0], [18, 100], [84, 100]]],
  M: [[[6, 100], [14, 0], [50, 70], [86, 0], [94, 100]]],
  N: [[[12, 100], [12, 0], [88, 100], [88, 0]]],
  O: [arc(50, 50, 47, 50, -90, -450)],
  P: [[[14, 100], [14, 0], ...arc(52, 28, 32, 28, -90, 90), [14, 56]]],
  Q: [arc(50, 48, 46, 48, -90, -450), [[62, 72], [94, 100]]],
  R: [[[14, 100], [14, 0], ...arc(52, 27, 32, 27, -90, 90), [14, 54]], [[46, 54], [88, 100]]],
  S: [[...arc(50, 25, 36, 25, -30, -270), ...arc(50, 75, 38, 25, -90, 150)]],
  T: [[[6, 0], [94, 0]], [[50, 0], [50, 100]]],
  U: [[[10, 0], ...arc(50, 60, 40, 40, 180, 0), [90, 0]]],
  V: [[[6, 0], [50, 100], [94, 0]]],
  W: [[[2, 0], [26, 100], [50, 30], [74, 100], [98, 0]]],
  X: [[[10, 0], [90, 100]], [[90, 0], [10, 100]]],
  Y: [[[8, 0], [50, 50], [92, 0]], [[50, 50], [50, 100]]],
  Z: [[[10, 0], [90, 0], [10, 100], [90, 100]]],
};

export const ALPHABET = Object.keys(SHAPES);

/** Where the pen is after a fraction k of the letter, and the ink left so far. */
export function trace(letter: string, k: number): { pen: Pt; ink: Pt[][] } {
  const moves: { a: Pt; b: Pt; down: boolean; len: number }[] = [];
  let prev: Pt | null = null;
  for (const stroke of SHAPES[letter]) {
    stroke.forEach(([x, y], i) => {
      const b = { x, y };
      if (prev) moves.push({ a: prev, b, down: i > 0, len: Math.hypot(b.x - prev.x, b.y - prev.y) });
      prev = b;
    });
  }
  let left = Math.min(1, Math.max(0, k)) * moves.reduce((t, m) => t + m.len, 0);
  const ink: Pt[][] = [[moves[0].a]];
  let pen = moves[0].a;
  for (const m of moves) {
    if (left <= 0) break;
    const f = m.len ? Math.min(1, left / m.len) : 1;
    pen = { x: m.a.x + (m.b.x - m.a.x) * f, y: m.a.y + (m.b.y - m.a.y) * f };
    if (m.down) ink[ink.length - 1].push(pen);
    else if (f === 1) ink.push([m.b]);
    left -= m.len;
  }
  return { pen, ink };
}
