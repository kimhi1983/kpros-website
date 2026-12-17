import React, { useMemo } from 'react';

type Props = { value: string; onChange: (hex: string) => void; brightness: number; onBrightness: (v: number) => void; brightnessLabel: string };

const N = 6;       // rings around the centre: 127 cells
const S = 14;      // cell radius in px
const SQ3 = Math.sqrt(3);

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number];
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
  const pts = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 180) * (60 * i - 30);
      return `${(cx + (S - 0.6) * Math.cos(a)).toFixed(1)},${(cy + (S - 0.6) * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  const W = S * SQ3 * (2 * N + 1) + 4;
  const H = S * (3 * N + 2) + 4;

  return (
    <div className="flex flex-col gap-3 w-full max-w-[340px]">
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
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(hex); } }}
            />
          );
        })}
      </svg>
      <label className="flex items-center gap-3 text-[13px] font-semibold">
        <span className="shrink-0">{brightnessLabel}</span>
        <input type="range" min={35} max={100} value={Math.round(brightness * 100)} onChange={(e) => onBrightness(Number(e.target.value) / 100)} className="w-full accent-forest" />
      </label>
    </div>
  );
};

export default HexColorPicker;
