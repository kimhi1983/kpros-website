// 미리보기 용기의 형태·크기 계산. three.js 없이 쓸 수 있도록 순수 계산만 둔다. 단위는 mm.
export type Shape = 'serum' | 'dropperSq' | 'heavyBlow' | 'pump' | 'airless' | 'toner' | 'mist' | 'oilBottle'
  | 'jar' | 'jarSq' | 'eyeJar' | 'capsuleJar' | 'ampoule' | 'vial' | 'mini' | 'rollOn' | 'lipTube' | 'bigPump' | 'flipCap'
  | 'perfumeSq' | 'perfumeRd' | 'teardrop';
export type ShapeGroup = 'cosmetic' | 'design';
export type Glass = 'clear' | 'amber' | 'green' | 'blue' | 'smoke' | 'rose';
export type BaseKind = 'serum' | 'gel' | 'lotion' | 'cream';
export type BaseColor = 'white' | 'ivory' | 'pink' | 'mint' | 'blue' | 'yellow';
export interface ContainerCfg { shape: Shape; w: number; h: number; level: number; glass: Glass; cap: boolean }
export type BaseOpt = 'toner' | 'serum' | 'gel' | 'cleanser' | 'shampooClear' | 'shampooPearl' | 'lotion' | 'treatment' | 'cream';
/** 화면에 보이는 제형 이름 → 렌더링에 쓰는 투명도 분류 */
export const BASE_OPTS: Record<BaseOpt, BaseKind> = {
  toner: 'serum', serum: 'serum', shampooClear: 'serum', gel: 'gel', cleanser: 'gel', lotion: 'lotion', shampooPearl: 'lotion', cream: 'cream', treatment: 'cream',
};
export interface BaseCfg { kind: BaseKind; color: BaseColor }
export interface CapPart { yf: number; hf: number; rf: number; color: string; metal: number; rough: number; n?: number }

interface ShapeDef {
  pts: [number, number][]; // [높이 비율, 반폭 비율]
  n: number; // 단면 지수: 2는 원, 클수록 사각에 가깝다
  w: number; h: number; level: number; // 기본 폭·높이·내용물 높이(%)
  baseK: number; // 바닥 유리 두께 비율
  caps: CapPart[];
}

const GOLD = { color: '#c9a45c', metal: 0.9, rough: 0.3 };
const SILVER = { color: '#cfd3d6', metal: 0.9, rough: 0.28 };
const WHITE = { color: '#f3f1ec', metal: 0, rough: 0.45 };
const BLACK = { color: '#1d1f22', metal: 0.2, rough: 0.3 };
const CORK = { color: '#b98b5e', metal: 0, rough: 0.9 };
const CRYSTAL = { color: '#e3ebe8', metal: 0.1, rough: 0.05 };

export const SHAPES: Record<Shape, ShapeDef> = {
  vial: { pts: [[0, 0.94], [0.03, 1], [0.8, 1], [0.86, 0.72], [1, 0.72]], n: 2, w: 22, h: 50, level: 74, baseK: 0.04,
    caps: [{ yf: 0.89, hf: 0.13, rf: 0.79, color: '#f3f1ec', metal: 0, rough: 0.5 }] },
  jar: { pts: [[0, 0.95], [0.04, 1], [0.72, 1], [0.77, 0.93], [1, 0.93]], n: 2, w: 50, h: 38, level: 66, baseK: 0.07,
    caps: [{ yf: 0.76, hf: 0.27, rf: 1.03, color: '#f3f1ec', metal: 0, rough: 0.45 }] },
  serum: { pts: [[0, 0.94], [0.03, 1], [0.66, 1], [0.76, 0.82], [0.82, 0.42], [0.85, 0.36], [1, 0.36]], n: 2, w: 30, h: 78, level: 62, baseK: 0.04,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.43, ...GOLD }, { yf: 1, hf: 0.13, rf: 0.3, color: '#22262a', metal: 0, rough: 0.7 }] },
  perfumeSq: { pts: [[0, 0.97], [0.02, 1], [0.75, 1], [0.78, 0.95], [0.8, 0.3], [1, 0.3]], n: 6, w: 42, h: 72, level: 66, baseK: 0.1,
    caps: [{ yf: 0.88, hf: 0.12, rf: 0.34, ...GOLD, n: 2 }, { yf: 1, hf: 0.2, rf: 0.42, color: '#1d1f22', metal: 0.2, rough: 0.25 }] },
  perfumeRd: { pts: [[0, 0.5], [0.04, 0.74], [0.15, 0.93], [0.3, 1], [0.45, 0.96], [0.6, 0.8], [0.7, 0.55], [0.76, 0.32], [0.8, 0.26], [1, 0.26]], n: 2, w: 50, h: 66, level: 62, baseK: 0.08,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.31, ...GOLD }, { yf: 1, hf: 0.17, rf: 0.3, ...GOLD }] },
  jarSq: { pts: [[0, 0.96], [0.04, 1], [0.72, 1], [0.77, 0.9], [1, 0.9]], n: 5, w: 48, h: 40, level: 64, baseK: 0.08,
    caps: [{ yf: 0.76, hf: 0.27, rf: 1.03, ...WHITE }] },
  dropperSq: { pts: [[0, 0.97], [0.02, 1], [0.72, 1], [0.76, 0.94], [0.79, 0.4], [1, 0.4]], n: 5, w: 30, h: 80, level: 62, baseK: 0.06,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.45, ...GOLD, n: 2 }, { yf: 1, hf: 0.13, rf: 0.3, color: '#22262a', metal: 0, rough: 0.7, n: 2 }] },
  pump: { pts: [[0, 0.95], [0.02, 1], [0.8, 1], [0.84, 0.9], [0.87, 0.55], [1, 0.55]], n: 2, w: 34, h: 95, level: 70, baseK: 0.03,
    caps: [{ yf: 0.9, hf: 0.12, rf: 0.6, ...WHITE }, { yf: 1.02, hf: 0.1, rf: 0.16, ...WHITE }, { yf: 1.12, hf: 0.07, rf: 0.5, ...WHITE }] },
  toner: { pts: [[0, 0.95], [0.02, 1], [0.78, 1], [0.84, 0.9], [0.88, 0.5], [1, 0.5]], n: 2, w: 36, h: 110, level: 72, baseK: 0.03,
    caps: [{ yf: 0.89, hf: 0.14, rf: 0.56, ...SILVER }] },
  mist: { pts: [[0, 0.94], [0.02, 1], [0.82, 1], [0.87, 0.85], [0.9, 0.5], [1, 0.5]], n: 2, w: 26, h: 100, level: 74, baseK: 0.03,
    caps: [{ yf: 0.92, hf: 0.08, rf: 0.56, ...SILVER }, { yf: 1, hf: 0.1, rf: 0.42, ...WHITE }] },
  heavyBlow: { pts: [[0, 0.97], [0.03, 1], [0.7, 1], [0.78, 0.9], [0.84, 0.5], [0.87, 0.42], [1, 0.42]], n: 2, w: 40, h: 90, level: 62, baseK: 0.16,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.5, ...GOLD }, { yf: 1, hf: 0.1, rf: 0.4, ...WHITE }] },
  airless: { pts: [[0, 0.96], [0.02, 1], [0.84, 1], [0.86, 0.6], [1, 0.6]], n: 2, w: 30, h: 110, level: 70, baseK: 0.04,
    caps: [{ yf: 0.88, hf: 0.1, rf: 0.64, ...SILVER }, { yf: 0.98, hf: 0.06, rf: 0.2, ...WHITE }, { yf: 1.04, hf: 0.07, rf: 0.5, ...WHITE }] },
  oilBottle: { pts: [[0, 0.95], [0.02, 1], [0.5, 1], [0.6, 0.8], [0.7, 0.45], [0.78, 0.36], [1, 0.36]], n: 2, w: 36, h: 110, level: 48, baseK: 0.04,
    caps: [{ yf: 0.9, hf: 0.12, rf: 0.44, ...BLACK }] },
  eyeJar: { pts: [[0, 0.95], [0.05, 1], [0.68, 1], [0.74, 0.9], [1, 0.9]], n: 2, w: 34, h: 28, level: 62, baseK: 0.12,
    caps: [{ yf: 0.72, hf: 0.32, rf: 1.03, ...GOLD }] },
  capsuleJar: { pts: [[0, 0.9], [0.06, 1], [0.62, 1], [0.7, 0.94], [1, 0.94]], n: 2, w: 60, h: 30, level: 64, baseK: 0.1,
    caps: [{ yf: 0.68, hf: 0.36, rf: 1.03, ...WHITE }] },
  mini: { pts: [[0, 0.94], [0.03, 1], [0.74, 1], [0.82, 0.7], [0.86, 0.62], [1, 0.62]], n: 2, w: 18, h: 44, level: 70, baseK: 0.05,
    caps: [{ yf: 0.88, hf: 0.16, rf: 0.68, ...GOLD }] },
  rollOn: { pts: [[0, 0.9], [0.03, 1], [0.8, 1], [0.86, 0.82], [1, 0.82]], n: 2, w: 16, h: 70, level: 74, baseK: 0.05,
    caps: [{ yf: 0.86, hf: 0.34, rf: 1.02, ...SILVER }] },
  bigPump: { pts: [[0, 0.95], [0.02, 1], [0.74, 1], [0.8, 0.92], [0.86, 0.5], [1, 0.5]], n: 2, w: 56, h: 135, level: 66, baseK: 0.03,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.56, ...WHITE }, { yf: 1, hf: 0.08, rf: 0.14, ...WHITE }, { yf: 1.08, hf: 0.06, rf: 0.46, ...WHITE }] },
  flipCap: { pts: [[0, 0.95], [0.02, 1], [0.8, 1], [0.86, 0.9], [0.9, 0.7], [1, 0.7]], n: 2, w: 40, h: 100, level: 72, baseK: 0.04,
    caps: [{ yf: 0.9, hf: 0.14, rf: 0.74, ...WHITE }] },
  ampoule: { pts: [[0, 0.6], [0.03, 0.92], [0.08, 1], [0.5, 1], [0.58, 0.8], [0.64, 0.42], [0.68, 0.36], [0.72, 0.5], [0.8, 0.6], [0.86, 0.5], [0.95, 0.24], [1, 0.2]], n: 2, w: 16, h: 80, level: 46, baseK: 0.03,
    caps: [] },
  lipTube: { pts: [[0, 0.9], [0.02, 1], [0.9, 1], [0.93, 0.8], [1, 0.8]], n: 2, w: 14, h: 90, level: 80, baseK: 0.03,
    caps: [{ yf: 0.9, hf: 0.3, rf: 1.02, ...BLACK }] },
  teardrop: { pts: [[0, 0.7], [0.03, 0.9], [0.1, 1], [0.2, 0.97], [0.4, 0.78], [0.6, 0.5], [0.74, 0.3], [0.8, 0.24], [1, 0.24]], n: 2, w: 46, h: 84, level: 52, baseK: 0.06,
    caps: [{ yf: 0.9, hf: 0.1, rf: 0.29, ...GOLD }, { yf: 1, hf: 0.12, rf: 0.24, ...GOLD }] },
};

export const SHAPE_GROUPS: Record<ShapeGroup, Shape[]> = {
  cosmetic: ['serum', 'dropperSq', 'heavyBlow', 'pump', 'airless', 'toner', 'mist', 'oilBottle', 'jar', 'jarSq', 'eyeJar', 'capsuleJar', 'ampoule', 'vial', 'mini', 'rollOn', 'lipTube', 'bigPump', 'flipCap'],
  design: ['perfumeSq', 'perfumeRd', 'teardrop'],
};

export const GLASS: Record<Glass, { color: string; opacity: number }> = {
  clear: { color: '#dde8e3', opacity: 0.15 },
  amber: { color: '#a85a18', opacity: 0.3 },
  green: { color: '#3c6b48', opacity: 0.3 },
  blue: { color: '#346aa6', opacity: 0.28 },
  smoke: { color: '#4d5154', opacity: 0.3 },
  rose: { color: '#d98ca0', opacity: 0.26 },
};

export const BASE_COLOR: Record<BaseColor, string> = {
  white: '#ffffff', ivory: '#f6ecd6', pink: '#f7d3da', mint: '#cfeadf', blue: '#d2e4f5', yellow: '#f7edb5',
};

// haze: 내용물 자체의 불투명도, fog: 비드가 흐려지는 깊이(mm), core: 이 깊이보다 안쪽은 보이지 않음(mm)
// coreK: 비드가 클수록 벽에 닿아 보이는 면이 넓어지도록 반지름에 비례해 더하는 깊이
export const BASE_KIND: Record<BaseKind, { haze: number; fog: number; core: number; coreK: number }> = {
  serum: { haze: 0.1, fog: 0, core: 0, coreK: 0 },
  gel: { haze: 0.22, fog: 14, core: 0, coreK: 0 },
  lotion: { haze: 0.34, fog: 1.1, core: 1, coreK: 0.9 },
  cream: { haze: 0.14, fog: 0.3, core: 0.16, coreK: 0.4 },
};

// 꺾이는 점을 부드러운 곡선으로 잇는다(단조 3차 보간). 직선 구간은 직선으로, 어깨선은 둥글게 나온다.
const slopeCache = new Map<Shape, number[]>();
function slopes(shape: Shape): number[] {
  const hit = slopeCache.get(shape);
  if (hit) return hit;
  const p = SHAPES[shape].pts, n = p.length;
  const d: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
    const h0 = p[i][0] - p[i - 1][0], h1 = p[i + 1][0] - p[i][0];
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  slopeCache.set(shape, m);
  return m;
}

export function profile(shape: Shape, t: number): number {
  const p = SHAPES[shape].pts;
  if (t <= p[0][0]) return p[0][1];
  const m = slopes(shape);
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i][0]) {
      const h = p[i][0] - p[i - 1][0], u = (t - p[i - 1][0]) / h;
      const u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * p[i - 1][1] + (u3 - 2 * u2 + u) * h * m[i - 1] + (-2 * u3 + 3 * u2) * p[i][1] + (u3 - u2) * h * m[i];
    }
  }
  return p[p.length - 1][1];
}

export function dims(c: ContainerCfg) {
  const wall = Math.max(0.7, c.w * 0.035);
  const baseT = Math.max(1.4, c.h * SHAPES[c.shape].baseK);
  const levelY = Math.min(c.h - 0.5, Math.max(baseT + 2, (c.h * c.level) / 100));
  return { wall, baseT, levelY };
}

export const rOut = (c: ContainerCfg, y: number) => profile(c.shape, y / c.h) * c.w / 2;
export const rIn = (c: ContainerCfg, y: number, wall: number) => Math.max(0.3, rOut(c, y) - wall);

// 단면 넓이 = areaK(n) × r². n=2이면 π.
export function areaK(n: number): number {
  if (n === 2) return Math.PI;
  let s = 0;
  const N = 400;
  for (let i = 0; i < N; i++) { const x = (i + 0.5) / N; s += Math.pow(1 - Math.pow(x, n), 1 / n); }
  return (4 * s) / N;
}

export function volumeMl(c: ContainerCfg): number {
  const { wall, baseT, levelY } = dims(c);
  const k = areaK(SHAPES[c.shape].n);
  const N = 200, dy = (levelY - baseT) / N;
  let v = 0;
  for (let i = 0; i < N; i++) { const r = rIn(c, baseT + (i + 0.5) * dy, wall); v += k * r * r * dy; }
  return v / 1000;
}

// 불투명한 제형에서 벽으로부터 이 깊이까지만 비드가 비쳐 보인다(mm). 투명한 제형은 0.
export const coreDepth = (kind: BaseKind, beadMm: number) => (BASE_KIND[kind].core > 0 ? Math.max(BASE_KIND[kind].core, BASE_KIND[kind].coreK * beadMm / 2) : 0);
