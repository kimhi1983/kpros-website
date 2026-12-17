import React, { useMemo, useState } from 'react';

type Props = { value: string; onChange: (hex: string) => void; brightness: number; onBrightness: (v: number) => void; brightnessLabel: string };

const N = 7;       // rings around the centre: 169 cells
const S = 13;      // cell radius in px
const SQ3 = Math.sqrt(3);

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number];
}
export const GRAYS = ['#FFFFFF', '#E6E6E6', '#CCCCCC', '#B3B3B3', '#999999', '#808080', '#666666', '#4D4D4D', '#333333', '#1A1A1A', '#000000'];

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// 0 red, 1 orange, 2 yellow, 3 green, 4 mint, 5 blue, 6 violet, 7 pink, 8 neutral — and tone 0 light, 1 vivid, 2 deep
export function classify(hex: string): { family: number; tone: number } {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const tone = l > 0.72 ? 0 : l >= 0.42 ? 1 : 2;
  if (sat < 0.12) return { family: 8, tone };
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const family = h < 15 || h >= 345 ? 0 : h < 45 ? 1 : h < 70 ? 2 : h < 150 ? 3 : h < 190 ? 4 : h < 255 ? 5 : h < 290 ? 6 : 7;
  return { family, tone };
}

const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

export function cellColor(q: number, r: number, brightness: number) {
  const x = SQ3 * (q + r / 2);
  const y = 1.5 * r;
  const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360 + 90) % 360;
  const rgb = dist === 0 ? [255, 255, 255] : hslToRgb(hue, 1, 1 - 0.5 * (dist / N));
  return toHex(rgb.map((v) => v * brightness));
}

const HexColorPicker: React.FC<Props> = ({ value, onChange, brightness, onBrightness, brightnessLabel }) => {
  const cells = useMemo(() => {
    const out: { q: number; r: number; x: number; y: number }[] = [];
    for (let q = -N; q <= N; q++)
      for (let r = Math.max(-N, -q - N); r <= Math.min(N, -q + N); r++)
        out.push({ q, r, x: S * SQ3 * (q + r / 2), y: S * 1.5 * r });
    return out;
  }, []);
  const [hover, setHover] = useState('');
  const pts = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${(cx + (S - 0.6) * Math.cos(a)).toFixed(1)},${(cy + (S - 0.6) * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  const W = S * SQ3 * (2 * N + 1) + 4;
  const H = S * (3 * N + 2) + 4;

  return (
    <div className="flex flex-col gap-3 w-full max-w-[400px]">
      <div className="flex items-center gap-2 h-6 text-[13px] font-inter font-bold">
        {hover && (<><span className="w-5 h-5 rounded border border-[#C9C4B8]" style={{ background: hover }} />{hover}<span className="font-medium text-soft">RGB {hexToRgb(hover).join(', ')}</span></>)}
      </div>
      <svg viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} className="w-full h-auto" role="group">
        {cells.map((c) => {
          const hex = cellColor(c.q, c.r, brightness);
          const on = hex === value;
          return (
            <polygon
              key={`${c.q},${c.r}`}
              points={pts(c.x, c.y)}
              fill={hex}
              stroke={on ? '#15201B' : 'rgba(21,32,27,0.08)'}
              strokeWidth={on ? 2.4 : 0.6}
              role="button"
              tabIndex={0}
              aria-label={hex}
              aria-pressed={on}
              className="cursor-pointer outline-none hover:opacity-80 focus-visible:stroke-ink"
              onClick={() => onChange(hex)}
              onMouseEnter={() => setHover(hex)}
              onMouseLeave={() => setHover('')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(hex); } }}
            />
          );
        })}
      </svg>
      <div className="flex gap-1">
        {GRAYS.map((g) => (
          <button key={g} type="button" aria-label={g} aria-pressed={value === g} onClick={() => onChange(g)} onMouseEnter={() => setHover(g)} onMouseLeave={() => setHover('')}
            className={`flex-1 h-7 rounded border ${value === g ? 'ring-2 ring-offset-1 ring-ink border-transparent' : 'border-[#C9C4B8]'}`} style={{ background: g }} />
        ))}
      </div>
      <label className="flex items-center gap-3 text-[13px] font-semibold">
        <span className="shrink-0">{brightnessLabel}</span>
        <input type="range" min={35} max={100} value={Math.round(brightness * 100)} onChange={(e) => onBrightness(Number(e.target.value) / 100)} className="w-full accent-forest" />
      </label>
    </div>
  );
};

export default HexColorPicker;
