import React, { useId, useMemo } from 'react';
import type { BeadType, Level3 } from '../../beads.i18n';

type Props = { type: BeadType; size: Level3; color: string; dark?: boolean; className?: string; seed?: number };

const RADIUS: Record<Level3, number> = { a: 10, b: 16, c: 24, tbd: 16 };
const CLEAR = '#E9ECE6';

// Small deterministic PRNG so the layout is stable between renders.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type P = { x: number; y: number; r: number };
function layout(r: number, seed: number, target: number, gap: number): P[] {
  const rand = rng(seed);
  const pts: P[] = [];
  const R = 166;
  let tries = 0;
  while (pts.length < target && tries < 8000) {
    tries++;
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * (R - r - 6);
    const x = 200 + Math.cos(a) * d;
    const y = 200 + Math.sin(a) * d;
    const rr = r * (0.88 + rand() * 0.24);
    if (pts.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + rr + gap)) pts.push({ x, y, r: rr });
  }
  return pts.sort((p, q) => p.y - q.y);
}

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };

const BeadVisual: React.FC<Props> = ({ type, size, color, dark = false, className = '', seed = 7 }) => {
  const id = useId().replace(/:/g, '');
  const r = RADIUS[size];
  const count = Math.round((5200 / (r * r)) * 2.5);
  const back = useMemo(() => layout(r * 0.8, seed * 3 + r, Math.round(count * 0.55), 1), [r, seed, count]);
  const front = useMemo(() => layout(r, seed + r, count, 3), [r, seed, count]);

  const clear = color.toUpperCase() === CLEAR;
  const body = clear ? '#DCE3DD' : color;                 // agar gel / oil shell tint
  const oil = clear ? '#EBC866' : color;                  // oil droplet colour
  const light = mix(body, '#ffffff', 0.6);
  const deep = mix(body, '#000000', clear ? 0.22 : 0.42);
  const oilLight = mix(oil, '#ffffff', 0.55);
  const oilDeep = mix(oil, '#000000', 0.45);
  const u = (n: string) => `url(#${n}-${id})`;

  const bead = (p: P, i: number, k: string) => {
    const { x, y, r: R } = p;
    if (type === 'agar') {
      return (
        <g key={k + i}>
          <circle cx={x} cy={y} r={R} fill={u('agar')} />
          <circle cx={x} cy={y} r={R} fill={u('sss')} />
          <circle cx={x} cy={y} r={R - R * 0.03} fill="none" stroke={deep} strokeOpacity="0.35" strokeWidth={R * 0.06} />
          <ellipse cx={x - R * 0.34} cy={y - R * 0.4} rx={R * 0.3} ry={R * 0.17} fill="#fff" opacity="0.8" transform={`rotate(-35 ${x - R * 0.34} ${y - R * 0.4})`} filter={u('soft')} />
          <circle cx={x - R * 0.24} cy={y - R * 0.5} r={R * 0.07} fill="#fff" opacity="0.95" />
          <path d={`M ${x + R * 0.2} ${y + R * 0.82} A ${R * 0.86} ${R * 0.86} 0 0 0 ${x + R * 0.82} ${y + R * 0.2}`} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth={R * 0.07} strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g key={k + i}>
        <circle cx={x} cy={y} r={R} fill={u('shell')} />
        <circle cx={x + R * 0.04} cy={y + R * 0.07} r={R * 0.6} fill={u('oil')} />
        <circle cx={x + R * 0.04} cy={y + R * 0.07} r={R * 0.6} fill={u('oilglow')} />
        <ellipse cx={x - R * 0.12} cy={y - R * 0.16} rx={R * 0.17} ry={R * 0.1} fill="#fff" opacity="0.8" transform={`rotate(-35 ${x - R * 0.12} ${y - R * 0.16})`} filter={u('soft')} />
        <circle cx={x} cy={y} r={R - R * 0.03} fill="none" stroke={u('rim')} strokeWidth={R * 0.07} />
        <path d={`M ${x - R * 0.8} ${y - R * 0.3} A ${R * 0.86} ${R * 0.86} 0 0 1 ${x - R * 0.3} ${y - R * 0.8}`} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth={R * 0.09} strokeLinecap="round" />
        <circle cx={x - R * 0.2} cy={y - R * 0.6} r={R * 0.05} fill="#fff" />
        <ellipse cx={x + R * 0.5} cy={y + R * 0.55} rx={R * 0.22} ry={R * 0.1} fill={oilLight} opacity="0.55" transform={`rotate(-40 ${x + R * 0.5} ${y + R * 0.55})`} filter={u('soft')} />
      </g>
    );
  };
  const shadow = (p: P, i: number, k: string, o: number) => (
    <ellipse key={k + i} cx={p.x + p.r * 0.22} cy={p.y + p.r * 0.82} rx={p.r * 0.92} ry={p.r * 0.42} fill={type === 'oil' ? oilDeep : deep} opacity={o} />
  );

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-hidden>
      <defs>
        <radialGradient id={`gel-${id}`} cx="42%" cy="36%" r="70%">
          <stop offset="0%" stopColor={dark ? '#33453C' : '#FFFFFF'} />
          <stop offset="70%" stopColor={dark ? '#1E2B24' : '#F1F4F0'} />
          <stop offset="100%" stopColor={dark ? '#141E19' : '#DDE4DE'} />
        </radialGradient>
        <linearGradient id={`glass-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={dark ? 0.55 : 1} />
          <stop offset="45%" stopColor={dark ? '#6F8078' : '#D5DCD6'} stopOpacity={dark ? 0.35 : 1} />
          <stop offset="100%" stopColor={dark ? '#2B3A32' : '#F7F9F6'} stopOpacity={dark ? 0.6 : 1} />
        </linearGradient>
        <radialGradient id={`agar-${id}`} cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor={light} />
          <stop offset="42%" stopColor={body} />
          <stop offset="100%" stopColor={deep} />
        </radialGradient>
        <radialGradient id={`sss-${id}`} cx="68%" cy="74%" r="46%">
          <stop offset="0%" stopColor={light} stopOpacity="0.6" />
          <stop offset="100%" stopColor={light} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`shell-${id}`} cx="40%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="62%" stopColor={mix(body, '#ffffff', 0.7)} stopOpacity="0.22" />
          <stop offset="100%" stopColor={mix(body, '#000000', 0.15)} stopOpacity="0.5" />
        </radialGradient>
        <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="55%" stopColor={body} stopOpacity="0.25" />
          <stop offset="100%" stopColor={deep} stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`oil-${id}`} cx="38%" cy="32%" r="78%">
          <stop offset="0%" stopColor={oilLight} />
          <stop offset="48%" stopColor={oil} />
          <stop offset="100%" stopColor={oilDeep} />
        </radialGradient>
        <radialGradient id={`oilglow-${id}`} cx="66%" cy="72%" r="44%">
          <stop offset="0%" stopColor={oilLight} stopOpacity="0.75" />
          <stop offset="100%" stopColor={oilLight} stopOpacity="0" />
        </radialGradient>
        <filter id={`soft-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.9" /></filter>
        <filter id={`shadow-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <filter id={`far-${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6" /></filter>
        <clipPath id={`clip-${id}`}><circle cx="200" cy="200" r="172" /></clipPath>
      </defs>

      {/* glass dish */}
      {!dark && <ellipse cx="206" cy="214" rx="186" ry="182" fill="#000" opacity="0.1" filter={u('shadow')} />}
      <circle cx="200" cy="200" r="190" fill={u('glass')} />
      <circle cx="200" cy="200" r="179" fill={dark ? '#101814' : '#C9D1CB'} opacity={dark ? 0.9 : 0.55} />
      <circle cx="200" cy="200" r="172" fill={u('gel')} />

      <g clipPath={u('clip')}>
        {/* beads deeper in the gel: smaller, softer, dimmer */}
        <g filter={u('far')} opacity={dark ? 0.6 : 0.62}>
          {back.map((p, i) => shadow(p, i, 'bs', 0.1))}
          {back.map((p, i) => bead(p, i, 'b'))}
        </g>
        <circle cx="200" cy="200" r="172" fill={dark ? '#1A2620' : '#F4F6F3'} opacity="0.28" />
        <g filter={u('shadow')}>{front.map((p, i) => shadow(p, i, 'fs', dark ? 0.5 : 0.32))}</g>
        {front.map((p, i) => bead(p, i, 'f'))}
        {/* gel surface sheen */}
        <ellipse cx="128" cy="96" rx="120" ry="54" fill="#fff" opacity={dark ? 0.05 : 0.16} transform="rotate(-32 128 96)" filter={u('shadow')} />
      </g>

      {/* rim highlights */}
      <path d="M 44 150 A 165 165 0 0 1 150 44" fill="none" stroke="#fff" strokeOpacity={dark ? 0.35 : 0.9} strokeWidth="5" strokeLinecap="round" filter={u('soft')} />
      <path d="M 352 262 A 165 165 0 0 1 262 352" fill="none" stroke="#fff" strokeOpacity={dark ? 0.15 : 0.5} strokeWidth="3" strokeLinecap="round" filter={u('soft')} />
    </svg>
  );
};

export default BeadVisual;
