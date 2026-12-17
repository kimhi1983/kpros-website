import React, { useId, useMemo } from 'react';
import type { BeadType, Level3 } from '../../beads.i18n';

type Props = { type: BeadType; size: Level3; color: string; dark?: boolean; className?: string; seed?: number };

const RADIUS: Record<Level3, number> = { a: 9, b: 15, c: 23, tbd: 15 };

// Small deterministic PRNG so the layout is stable between renders.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function layout(r: number, seed: number) {
  const rand = rng(seed);
  const pts: { x: number; y: number; r: number }[] = [];
  const R = 172;
  const target = Math.round(5200 / (r * r) * 3.2);
  let tries = 0;
  while (pts.length < target && tries < 6000) {
    tries++;
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * (R - r - 4);
    const x = 200 + Math.cos(a) * d;
    const y = 200 + Math.sin(a) * d;
    const rr = r * (0.9 + rand() * 0.2);
    if (pts.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + rr + 2)) pts.push({ x, y, r: rr });
  }
  return pts;
}

const BeadVisual: React.FC<Props> = ({ type, size, color, dark = false, className = '', seed = 7 }) => {
  const id = useId().replace(/:/g, '');
  const r = RADIUS[size];
  const pts = useMemo(() => layout(r, seed + r), [r, seed]);
  const clear = color.toUpperCase() === '#E9ECE6';

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-hidden>
      <defs>
        <radialGradient id={`dish-${id}`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor={dark ? '#2A3A32' : '#FFFFFF'} />
          <stop offset="100%" stopColor={dark ? '#18241E' : '#EEF1EC'} />
        </radialGradient>
        <radialGradient id={`agar-${id}`} cx="36%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="28%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
        <radialGradient id={`shell-${id}`} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
          <stop offset="55%" stopColor={clear ? '#DDE6E0' : color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={clear ? '#B9C7BF' : color} stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id={`core-${id}`} cx="38%" cy="34%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="35%" stopColor={clear ? '#F3E3A6' : color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={clear ? '#E2C35E' : color} />
        </radialGradient>
        <clipPath id={`clip-${id}`}><circle cx="200" cy="200" r="176" /></clipPath>
      </defs>

      <circle cx="200" cy="200" r="186" fill={dark ? 'rgba(255,255,255,0.06)' : '#FFFFFF'} stroke={dark ? 'rgba(255,255,255,0.18)' : '#E3DFD6'} strokeWidth="1.5" />
      <circle cx="200" cy="200" r="176" fill={`url(#dish-${id})`} />

      <g clipPath={`url(#clip-${id})`}>
        {pts.map((p, i) =>
          type === 'agar' ? (
            <g key={i}>
              <ellipse cx={p.x + p.r * 0.12} cy={p.y + p.r * 0.95} rx={p.r * 0.85} ry={p.r * 0.28} fill="#000" opacity={dark ? 0.25 : 0.08} />
              <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#agar-${id})`} stroke={clear ? '#C9D2CB' : 'none'} strokeWidth="0.8" />
            </g>
          ) : (
            <g key={i}>
              <ellipse cx={p.x + p.r * 0.12} cy={p.y + p.r * 0.95} rx={p.r * 0.85} ry={p.r * 0.28} fill="#000" opacity={dark ? 0.25 : 0.07} />
              <circle cx={p.x} cy={p.y} r={p.r} fill={`url(#shell-${id})`} stroke={clear ? '#B9C7BF' : color} strokeOpacity="0.55" strokeWidth="1" />
              <circle cx={p.x + p.r * 0.06} cy={p.y + p.r * 0.08} r={p.r * 0.56} fill={`url(#core-${id})`} />
              <ellipse cx={p.x - p.r * 0.38} cy={p.y - p.r * 0.45} rx={p.r * 0.22} ry={p.r * 0.12} fill="#fff" opacity="0.85" transform={`rotate(-35 ${p.x - p.r * 0.38} ${p.y - p.r * 0.45})`} />
            </g>
          ),
        )}
      </g>
    </svg>
  );
};

export default BeadVisual;
