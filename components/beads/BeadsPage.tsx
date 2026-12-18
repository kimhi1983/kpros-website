import React, { Suspense, lazy, useMemo, useState } from 'react';
import { useLang } from '../../i18n';
import { BEADS, type BeadType, type Level3 } from '../../beads.i18n';
import BeadVisual from './BeadVisual';

import { BASE_COLOR, GLASS, SHAPES, SHAPE_GROUPS, volumeMl, type BaseColor, type BaseKind, type ContainerCfg, type Glass, type Shape } from './container';

const Bead3D = lazy(() => import('./Bead3D'));
const SHAPE_KEYS = Object.values(SHAPE_GROUPS).flat() as Shape[];
const GLASS_KEYS = Object.keys(GLASS) as Glass[];
const BASE_KINDS: BaseKind[] = ['serum', 'gel', 'lotion', 'cream'];
const BASE_COLORS = Object.keys(BASE_COLOR) as BaseColor[];
import HexColorPicker, { GRAYS, cellColor, classify, hexToRgb, shade } from './HexColorPicker';

const field = 'h-[46px] px-3.5 rounded-[10px] border border-[#C9C4B8] bg-white text-[15px] outline-none focus:border-forest w-full';
const LEVELS: Level3[] = ['a', 'b', 'c', 'tbd'];

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`h-11 px-4 rounded-full border text-[14px] font-semibold whitespace-nowrap transition ${active ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-[#C9C4B8] hover:border-ink'}`}
  >
    {children}
  </button>
);

const Step: React.FC<{ n: number; title: string; hint?: string; children: React.ReactNode }> = ({ n, title, hint, children }) => (
  <div className="flex flex-col gap-3 py-6 border-b border-line last:border-0">
    <div className="flex items-baseline gap-3">
      <span className="font-inter text-[13px] font-bold text-forest">{String(n).padStart(2, '0')}</span>
      <h3 className="text-[18px] font-bold">{title}</h3>
    </div>
    {hint && <p className="text-[13px] leading-[1.55] text-soft">{hint}</p>}
    {children}
  </div>
);

// 3D 미리보기 캔버스를 메일 첨부용 PNG로 만든다. 용량 제한을 넘으면 크기를 줄여 다시 만든다.
function canvasToPng(src: HTMLCanvasElement): string {
  for (const px of [480, 400, 320, 260]) {
    const c = document.createElement('canvas');
    c.width = px; c.height = Math.round(px * src.height / src.width);
    const g = c.getContext('2d')!;
    g.fillStyle = '#F7F5F0';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(src, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/png');
    if (url.length < 690000) return url;
  }
  return '';
}

const Range: React.FC<{ label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void; digits?: number }> = ({ label, value, min, max, step, unit, onChange, digits = 0 }) => (
  <div className="flex flex-col gap-2.5 p-4 rounded-2xl border-2 border-ink bg-white w-full max-w-[560px]">
    <div className="flex items-center justify-between">
      <strong className="text-[14px]">{label}</strong>
      <span className="font-inter text-[14px] font-bold px-2.5 py-0.5 rounded-full bg-ink text-white">{value.toFixed(digits)}{unit}</span>
    </div>
    <input type="range" className="bead-range" min={min} max={max} step={step} value={value} aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ background: `linear-gradient(to right, #1F5A3C ${((value - min) / (max - min)) * 100}%, #E4E1D8 ${((value - min) / (max - min)) * 100}%)` }} />
    <div className="flex justify-between font-inter text-[12px] font-semibold text-soft"><span>{min.toFixed(digits)}{unit}</span><span>{max.toFixed(digits)}{unit}</span></div>
  </div>
);

// Renders the on-screen SVG preview to a PNG data URL so it can travel with the request mail.
async function svgToPng(svg: SVGSVGElement, px = 480): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(px));
  clone.setAttribute('height', String(px));
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  const img = new Image();
  await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error('img')); img.src = url; });
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, px, px);
  g.drawImage(img, 0, 0, px, px);
  return c.toDataURL('image/png');
}

const BeadsPage: React.FC = () => {
  const { lang } = useLang();
  const t = BEADS[lang];
  const ko = BEADS.ko;

  const [type, setType] = useState<BeadType>('agar');
  const [sizeMm, setSizeMm] = useState(1);
  const [fill, setFill] = useState(30);
  const [box, setBox] = useState<ContainerCfg>({ shape: 'serum', w: SHAPES.serum.w, h: SHAPES.serum.h, level: SHAPES.serum.level, glass: 'clear', cap: true });
  const [baseKind, setBaseKind] = useState<BaseKind>('serum');
  const [baseColor2, setBaseColor2] = useState<BaseColor>('white');
  const base = useMemo(() => ({ kind: baseKind, color: baseColor2 }), [baseKind, baseColor2]);
  const pickShape = (sh: Shape) => setBox((b) => ({ ...b, shape: sh, w: SHAPES[sh].w, h: SHAPES[sh].h, level: SHAPES[sh].level }));
  const ml = useMemo(() => volumeMl(box), [box]);
  const mlText = ml >= 100 ? ml.toFixed(0) : ml.toFixed(1);
  // 비중 1.0 기준: 1mL = 1g, 1mm³ = 1mg 이므로 중량 %와 부피 %가 같다.
  const oneMg = (4 / 3) * Math.PI * (sizeMm / 2) ** 3;
  const beadG = (ml * fill) / 100;
  const beadCount = Math.round((beadG * 1000) / oneMg);
  const [no3d, setNo3d] = useState(false);
  const [turned, setTurned] = useState(false);
  const [zoom, setZoom] = useState({ f: 1, id: 0 });
  const zoomBy = (f: number) => setZoom((z) => ({ f, id: z.id + 1 }));
  const [hard, setHard] = useState<Level3>('b');
  const [baseColor, setBaseColor] = useState(() => cellColor(3, -4, 1));
  const [brightness, setBrightness] = useState(1);
  const [cands, setCands] = useState<string[]>([]);
  const [hexText, setHexText] = useState('');
  const CLEAR = '#E9ECE6';
  const isClear = baseColor === CLEAR;
  // 밝기는 색상판뿐 아니라 이미 선택한 색에도 바로 적용된다.
  const color = isClear ? CLEAR : GRAYS.includes(baseColor) ? baseColor : shade(baseColor, brightness);
  const setColor = (hex: string, keepBrightness = false) => { setBaseColor(hex); if (!keepBrightness) setBrightness(1); };
  const [activeName, setActiveName] = useState('');
  const [activeSel, setActiveSel] = useState<string[]>([]);   // "영역:항목" 인덱스 키
  const toggleActive = (k: string) => setActiveSel((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));
  const changeType = (v: BeadType) => { if (v !== type) setActiveSel([]); setType(v); };
  const [oil, setOil] = useState('');
  const [uses, setUses] = useState<string[]>([]);
  const [useName, setUseName] = useState('');
  const [qty, setQty] = useState('');

  const [form, setForm] = useState({ company: '', name: '', email: '', phone: '', date: '', message: '', website: '' });
  const [method, setMethod] = useState(0);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [opened] = useState(() => Date.now());


  // Rows shown on screen (current language) and rows sent by mail (always Korean, for the receiving team).
  const rows = (d: typeof t): [string, string][] => {
    const out: [string, string][] = [
      [d.builder.steps.type, type === 'agar' ? d.types.agar.name : d.types.oil.name],
      [d.builder.steps.size, `${sizeMm.toFixed(1)}mm (±0.2mm)`],
      [d.builder.steps.content, `${fill}%`],
      [d.builder.containerRow, `${d.builder.shapes[box.shape]} · ${box.w}×${box.h}mm · ${d.builder.glassOpts[box.glass]} · ${d.builder.volume.replace('{n}', mlText)}`],
      [d.builder.steps.base, `${d.builder.baseOpts[baseKind]} · ${d.builder.baseColors[baseColor2]}`],
      [d.builder.steps.hardness, d.builder.hardOpts[hard]],
      [d.builder.colorRef, isClear ? d.builder.clear : `${color} · ${d.builder.families[classify(color).family]}`],
      ...(cands.length ? [[d.builder.cands, cands.join(', ')] as [string, string]] : []),
      [d.builder.steps.active, (() => {
        const picked = activeSel.map((k) => { const [a, i] = k.split(':').map(Number); return d.builder.activeAreas[type][a]?.items[i]; }).filter(Boolean);
        const all = [...picked, ...(activeName.trim() ? [activeName.trim()] : [])];
        return all.length ? all.join(', ') : '—';
      })()],
    ];
    if (type === 'oil') out.push([d.builder.steps.oil, oil.trim() || '—']);
    const forms = [...uses.map((k) => { const [a, i] = k.split(':').map(Number); return d.builder.useAreas[a]?.items[i]; }).filter(Boolean), ...(useName.trim() ? [useName.trim()] : [])];
    out.push([d.builder.useLabel, forms.length ? forms.join(', ') : '—']);
    out.push([d.builder.sample, d.builder.sampleFixed]);
    out.push([d.builder.qty, qty.trim() || '—']);
    return out;
  };
  const lvl: Level3 = sizeMm < 0.9 ? 'a' : sizeMm < 1.5 ? 'b' : 'c';
  const shown = useMemo(() => rows(t), [t, type, sizeMm, fill, box, mlText, baseKind, baseColor2, hard, color, cands, activeName, activeSel, oil, uses, useName, qty]);

  const toggleUse = (i: string) => setUses((u) => (u.includes(i) ? u.filter((x) => x !== i) : [...u, i]));
  const setF = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const spec = rows(ko).map(([k, v]) => `${k}: ${v}`).join('\n');
    const message = `[비드 상담 미팅 신청]\n${ko.request.phone}: ${form.phone}\n${ko.request.date}: ${form.date || '—'}\n${ko.request.method}: ${ko.request.methods[method]}\n\n${spec}\n\n${form.message}`.trim();
    let image = '';
    try {
      const cv = document.querySelector<HTMLCanvasElement>('#bead-preview canvas');
      const svg = document.querySelector<SVGSVGElement>('#bead-preview svg');
      if (cv) image = canvasToPng(cv);
      else if (svg) image = await svgToPng(svg);
    } catch { /* 이미지 없이 접수 */ }
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ company: form.company, name: form.name, email: form.email, type: `비드 상담 미팅 (${type === 'agar' ? ko.types.agar.name : ko.types.oil.name})`, message, website: form.website, t: opened, color: isClear ? '' : color, colors: cands, image }),
      });
      const data = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || !data.ok) throw new Error('failed');
      setStatus('sent');
      setForm((f) => ({ ...f, message: '' }));
    } catch {
      setStatus('error');
    }
  };

  return (
    <main>
      {/* Hero */}
      <section id="top" className="relative overflow-hidden text-ink" style={{ background: '#F8EEE4' }}>
        <img src="/beads/grok-trio.webp" alt="" className="hidden lg:block absolute right-0 top-0 h-full w-auto max-w-none xl:translate-x-[50px] 2xl:translate-x-0"
          style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 22%)', maskImage: 'linear-gradient(to right, transparent 0%, #000 22%)' }} />
        <div className="container-page relative py-16 md:py-24 lg:min-h-[620px] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="self-start inline-flex px-3 py-1.5 rounded-full bg-ink/10 text-[12px] md:text-[13px] font-semibold tracking-[0.08em] font-inter">{t.hero.badge}</span>
            <h1 className={`font-black leading-[1.15] tracking-[-0.02em] ${lang === 'ko' ? 'text-[30px] md:text-[44px] xl:text-[44px] 2xl:text-[54px] xl:whitespace-nowrap' : 'text-[34px] md:text-[48px] xl:text-[54px]'}`}>
              {t.hero.title.map((line, i) => (<React.Fragment key={i}>{i > 0 && (lang === 'ko' ? <> <br className="xl:hidden" /></> : <br />)}{line}</React.Fragment>))}
            </h1>
            <p className={`leading-[1.7] text-ink/75 ${lang === 'ko' ? 'text-[16px] md:text-[18px] xl:text-[16px] 2xl:text-[18px] xl:whitespace-nowrap' : 'text-[16px] md:text-[18px] max-w-[560px]'}`}>{t.hero.body}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#builder" className="btn-primary">{t.hero.cta1}</a>
              <a href="#request" className="btn-outline">{t.hero.cta2}</a>
            </div>
          </div>
        </div>
        <img src="/beads/grok-trio.webp" alt="" className="lg:hidden w-full aspect-[4/3] object-cover" style={{ objectPosition: '88% 50%' }} />
      </section>

      {/* Builder */}
      <section id="builder" className="bg-white border-b border-line py-14 md:py-20 scroll-mt-20">
        <div className="container-page flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">{t.builder.eyebrow}</span>
            <h2 className="h2">{t.builder.title}</h2>
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-muted">{t.builder.body}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 flex flex-col">
              <Step n={1} title={t.builder.steps.type}>
                <div className="grid grid-cols-2 gap-3">
                  {(['agar', 'oil'] as BeadType[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => changeType(k)}
                      aria-pressed={type === k}
                      className={`flex items-center gap-4 p-4 rounded-2xl border-[1.5px] text-left transition ${type === k ? 'border-forest bg-forest-light' : 'border-line bg-ivory hover:border-[#C9C4B8]'}`}
                    >
                      <BeadVisual type={k} size="c" color={k === 'agar' ? '#E58CA0' : '#E7A63A'} className="w-14 h-14 shrink-0" seed={k === 'agar' ? 3 : 5} />
                      <strong className="text-[16px]">{t.types[k].name}</strong>
                    </button>
                  ))}
                </div>
              </Step>

              <Step n={2} title={t.builder.steps.size} hint={t.builder.sizeHint}>
                <div className="flex flex-wrap gap-2">
                  {[0.5, 1, 1.5, 2].map((v) => (<Chip key={v} active={sizeMm === v} onClick={() => setSizeMm(v)}>{v.toFixed(1)}mm</Chip>))}
                </div>
              </Step>

              <Step n={3} title={t.builder.steps.color}>
                <div className="flex flex-col gap-2 mt-1">
                  <span className="text-[13px] font-semibold">{t.builder.previewColor}</span>
                  <HexColorPicker value={baseColor} onChange={(h) => setColor(h, true)} brightness={brightness} onBrightness={setBrightness} labels={{ color: t.builder.colorGroup, gray: t.builder.grayGroup, brightness: t.builder.brightness, darker: t.builder.darker, lighter: t.builder.lighter }}>
                  <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-ivory border border-line ">
                    <span className="w-16 h-16 rounded-2xl border border-[#C9C4B8] shrink-0" style={{ background: color }} />
                    <div className="flex flex-col gap-0.5 min-w-[150px]">
                      <strong className="font-inter text-[18px]">{isClear ? t.builder.clear : color}</strong>
                      {!isClear && <span className="font-inter text-[13px] text-soft">RGB {hexToRgb(color).join(', ')}</span>}
                      {!isClear && <span className="text-[13px] font-semibold text-forest">{t.builder.families[classify(color).family]} · {t.builder.tones[classify(color).tone]}</span>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={isClear || cands.includes(color) || cands.length >= 3} onClick={() => setCands((c) => [...c, color])} className="h-9 px-4 rounded-full bg-ink text-white text-[13px] font-semibold disabled:opacity-40">{t.builder.addCand}</button>
                      <button type="button" onClick={() => setColor(CLEAR)} aria-pressed={isClear} className={`h-9 px-4 rounded-full border text-[13px] font-semibold transition ${isClear ? 'bg-ink text-white border-ink' : 'bg-white border-[#C9C4B8] hover:border-ink'}`}>{t.builder.clear}</button>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-[13px] font-semibold">
                    <span>{t.builder.hexInput}</span>
                    <input
                      className={`${field} !h-10 !w-[130px] font-inter`}
                      placeholder="#RRGGBB" maxLength={7} value={hexText}
                      onChange={(e) => { const v = e.target.value.trim(); setHexText(v); const h = v.startsWith('#') ? v : '#' + v; if (/^#[0-9a-fA-F]{6}$/.test(h)) setColor(h.toUpperCase()); }}
                    />
                  </label>
                  <div className="flex flex-col gap-2">
                    <span className="text-[13px] font-semibold">{t.builder.cands} <span className="font-normal text-soft">{t.builder.candHint}</span></span>
                    {cands.length > 0 && (
                      <ul className="flex flex-wrap gap-2">
                        {cands.map((c) => (
                          <li key={c} className="flex items-center gap-2 h-10 pl-1.5 pr-1 rounded-full border border-[#C9C4B8] bg-white">
                            <button type="button" onClick={() => setColor(c)} className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full border border-[#C9C4B8]" style={{ background: c }} />
                              <span className="font-inter text-[13px] font-bold">{c}</span>
                            </button>
                            <button type="button" onClick={() => setCands((x) => x.filter((v) => v !== c))} className="h-7 px-2.5 rounded-full text-[12px] text-soft hover:bg-line">{t.builder.remove}</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  </HexColorPicker>
                  <span className="text-[12px] text-soft">{t.builder.previewColorNote}</span>
                </div>
              </Step>

              <Step n={4} title={t.builder.steps.content} hint={t.builder.contentHint}>
                <Range label={t.builder.steps.content} value={fill} min={1} max={60} step={1} unit="%" onChange={setFill} />
              </Step>

              <Step n={5} title={t.builder.steps.container} hint={t.builder.containerHint}>
                <div className="flex flex-wrap gap-2">
                  {SHAPE_KEYS.map((sh) => (<Chip key={sh} active={box.shape === sh} onClick={() => pickShape(sh)}>{t.builder.shapes[sh]}</Chip>))}
                </div>
                <div className="grid lg:grid-cols-3 gap-3">
                  <Range label={t.builder.cWidth} value={box.w} min={10} max={60} step={1} unit="mm" onChange={(v) => setBox((b) => ({ ...b, w: v }))} />
                  <Range label={t.builder.cHeight} value={box.h} min={15} max={140} step={1} unit="mm" onChange={(v) => setBox((b) => ({ ...b, h: v }))} />
                  <Range label={t.builder.cLevel} value={box.level} min={20} max={95} step={1} unit="%" onChange={(v) => setBox((b) => ({ ...b, level: v }))} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-[14px] mr-1">{t.builder.glassColor}</strong>
                  {GLASS_KEYS.map((g) => (
                    <Chip key={g} active={box.glass === g} onClick={() => setBox((b) => ({ ...b, glass: g }))}>
                      <span className="inline-flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border border-black/20" style={{ background: g === 'clear' ? '#F4F8F6' : GLASS[g].color }} />{t.builder.glassOpts[g]}</span>
                    </Chip>
                  ))}
                </div>
              </Step>

              <Step n={6} title={t.builder.steps.base} hint={t.builder.baseHint}>
                <div className="flex flex-wrap gap-2">
                  {BASE_KINDS.map((k) => (<Chip key={k} active={baseKind === k} onClick={() => setBaseKind(k)}>{t.builder.baseOpts[k]}</Chip>))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-[14px] mr-1">{t.builder.baseColor}</strong>
                  {BASE_COLORS.map((c) => (
                    <Chip key={c} active={baseColor2 === c} onClick={() => setBaseColor2(c)}>
                      <span className="inline-flex items-center gap-2"><span className="w-3.5 h-3.5 rounded-full border border-black/20" style={{ background: BASE_COLOR[c] }} />{t.builder.baseColors[c]}</span>
                    </Chip>
                  ))}
                </div>
              </Step>

              <Step n={7} title={t.builder.steps.hardness} hint={t.builder.hardHint}>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((l) => (<Chip key={l} active={hard === l} onClick={() => setHard(l)}>{t.builder.hardOpts[l]}</Chip>))}
                </div>
              </Step>

              <Step n={8} title={t.builder.steps.active}>
                <p className="text-[14px] font-semibold text-forest">{t.builder.activeNote[type]}</p>
                <>
                    <p className="text-[13px] leading-[1.55] text-soft">{t.builder.activeExample}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3">
                      {t.builder.activeAreas[type].map((g, a) => {
                        const n = g.items.filter((_, i) => activeSel.includes(`${a}:${i}`)).length;
                        return (
                          <div key={g.area} className={`flex flex-col gap-3 p-4 rounded-2xl border transition ${n ? 'border-forest bg-forest-light' : 'border-line bg-ivory'}`}>
                            <div className="flex items-center justify-between">
                              <strong className="text-[15px]">{g.area}</strong>
                              {n > 0 && <span className="font-inter text-[12px] font-bold w-6 h-6 inline-flex items-center justify-center rounded-full bg-forest text-white">{n}</span>}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {g.items.map((it, i) => {
                                const k = `${a}:${i}`;
                                const on = activeSel.includes(k);
                                return (
                                  <button key={it} type="button" aria-pressed={on} onClick={() => toggleActive(k)}
                                    className={`min-h-9 px-3 py-1.5 rounded-full border text-[13px] font-semibold text-left transition ${on ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-[#C9C4B8] hover:border-ink'}`}>
                                    {it}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <input className={`${field} max-w-[480px]`} placeholder={t.builder.activePlaceholder} value={activeName} onChange={(e) => setActiveName(e.target.value)} />
                </>
              </Step>

              {type === 'oil' && (
                <Step n={9} title={t.builder.steps.oil} hint={t.builder.oilHint}>
                  <input className={`${field} max-w-[480px]`} placeholder={t.builder.oilPlaceholder} value={oil} onChange={(e) => setOil(e.target.value)} />
                </Step>
              )}

              <Step n={type === 'oil' ? 10 : 9} title={t.builder.steps.use} hint={t.builder.useNote}>
                <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-3">
                  {t.builder.useAreas.map((g, a) => {
                    const n = g.items.filter((_, i) => uses.includes(`${a}:${i}`)).length;
                    return (
                      <div key={g.area} className={`flex flex-col gap-3 p-4 rounded-2xl border transition ${n ? 'border-forest bg-forest-light' : 'border-line bg-ivory'}`}>
                        <div className="flex items-center justify-between">
                          <strong className="text-[15px]">{g.area}</strong>
                          {n > 0 && <span className="font-inter text-[12px] font-bold w-6 h-6 inline-flex items-center justify-center rounded-full bg-forest text-white">{n}</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {g.items.map((it, i) => {
                            const k = `${a}:${i}`;
                            const on = uses.includes(k);
                            return (
                              <button key={it} type="button" aria-pressed={on} onClick={() => toggleUse(k)}
                                className={`min-h-9 px-3 py-1.5 rounded-full border text-[13px] font-semibold text-left transition ${on ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-[#C9C4B8] hover:border-ink'}`}>
                                {it}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <input className={`${field} max-w-[480px]`} placeholder={t.builder.usePlaceholder} value={useName} onChange={(e) => setUseName(e.target.value)} />
                <div className="grid sm:grid-cols-2 gap-3 max-w-[720px]">
                  <div className="flex items-center justify-between gap-3 px-3.5 h-[46px] rounded-[10px] border border-line bg-ivory">
                    <span className="text-[14px] text-soft">{t.builder.sample}</span>
                    <strong className="text-[15px]">{t.builder.sampleFixed}</strong>
                  </div>
                  <input className={field} placeholder={t.builder.qtyPlaceholder} aria-label={t.builder.qty} value={qty} onChange={(e) => setQty(e.target.value)} />
                </div>
              </Step>
            </div>

            {/* Preview + summary */}
            <aside className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col gap-5 p-5 md:p-6 rounded-3xl bg-ivory border border-line">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{t.builder.preview}</span>
              </div>
              <div id="bead-preview" className="w-full self-center">
                {no3d ? (
                  <BeadVisual type={type} size={lvl} color={color} className="w-full h-auto max-w-[300px] mx-auto" />
                ) : (
                  <div className="relative" onPointerDown={() => setTurned(true)}>
                  <Suspense fallback={<div className="w-full aspect-square lg:aspect-auto lg:h-[68vh] lg:min-h-[460px]" />}>
                      <Bead3D type={type} sizeMm={sizeMm} fill={fill / 100} color={color} clear={isClear} container={box} base={base} zoom={zoom} onFail={() => setNo3d(true)} className="w-full aspect-square lg:aspect-auto lg:h-[68vh] lg:min-h-[460px] rounded-2xl overflow-hidden" />
                    </Suspense>
                    <div className="absolute top-3 left-3 flex items-center gap-1 p-1 rounded-full bg-white border border-[#C9C4B8] shadow-sm" onPointerDown={(e) => e.stopPropagation()}>
                      <span className="pl-2.5 pr-1 text-[12px] font-bold text-ink whitespace-nowrap">{t.builder.capLabel}</span>
                      {([[true, t.builder.capOn], [false, t.builder.capOff]] as [boolean, string][]).map(([v, label]) => (
                        <button key={label} type="button" aria-pressed={box.cap === v} onClick={() => setBox((b) => ({ ...b, cap: v }))}
                          className={`h-8 px-3 rounded-full text-[12px] font-semibold whitespace-nowrap transition ${box.cap === v ? 'bg-ink text-white' : 'text-ink hover:bg-black/5'}`}>{label}</button>
                      ))}
                    </div>
                    <div className="absolute top-3 right-3 flex flex-col gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
                      {([['+', 1.3, t.builder.zoomIn], ['−', 1 / 1.3, t.builder.zoomOut]] as [string, number, string][]).map(([ch, f, label]) => (
                        <button key={ch} type="button" aria-label={label} title={label} onClick={() => zoomBy(f)}
                          className="w-10 h-10 rounded-full bg-white border border-[#C9C4B8] text-ink text-[20px] font-semibold leading-none shadow-sm hover:border-ink transition">{ch}</button>
                      ))}
                      <button type="button" onClick={() => zoomBy(0)}
                        className="h-8 px-2 rounded-full bg-white border border-[#C9C4B8] text-ink text-[11px] font-semibold shadow-sm hover:border-ink transition whitespace-nowrap">{t.builder.zoomReset}</button>
                    </div>
                    <div className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-3 flex items-center gap-2.5 px-4 py-2 rounded-full bg-ink/85 text-white text-[13px] font-semibold whitespace-nowrap shadow-lg transition-opacity duration-500 ${turned ? 'opacity-0' : 'opacity-100'}`}>
                      <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 1 1 6l5 5M1 6h12" /></svg>
                      {t.builder.dragBadge}
                      <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 1l5 5-5 5M13 6H1" /></svg>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-2 -mt-2 font-inter text-[13px] font-bold">
                <span className="px-3 py-1 rounded-full bg-ink text-white">{sizeMm.toFixed(1)}mm</span>
                <span className="px-3 py-1 rounded-full bg-ink text-white">{fill}%</span>
                <span className="px-3 py-1 rounded-full bg-white border border-line text-ink">{t.builder.shapes[box.shape]} {box.w}×{box.h}mm</span>
              </div>
              <p className="text-[12px] leading-[1.6] text-soft text-center">{!no3d && <>{t.builder.dragHint}<br /></>}{t.builder.previewNote}</p>
              <div className="flex flex-col p-4 rounded-2xl bg-white border border-line">
                <strong className="text-[14px] mb-1">{t.builder.calc.title}</strong>
                {([
                  [t.builder.calc.total, `${ml.toFixed(2)} g`],
                  [t.builder.calc.beads, `${beadG.toFixed(2)} g`],
                  [t.builder.calc.base, `${(ml - beadG).toFixed(2)} g`],
                  [t.builder.calc.one, `${oneMg.toFixed(3)} mg`],
                  [t.builder.calc.count, `${beadCount.toLocaleString()}${t.builder.calc.unit}`],
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2 border-b border-line last:border-b-0 text-[13px]">
                    <span className="text-soft">{k}</span><strong className="font-inter tabular-nums">{v}</strong>
                  </div>
                ))}
                <p className="text-[12px] leading-[1.6] text-soft mt-2">{t.builder.calc.note}</p>
              </div>
              <div className="flex flex-col">
                <strong className="text-[15px] pb-2 border-b border-ink">{t.builder.summary}</strong>
                <dl className="flex flex-col">
                  {shown.map(([k, v]) => (
                    <div key={k} className="flex gap-4 py-2.5 border-b border-line text-[14px]">
                      <dt className="w-[42%] shrink-0 text-soft">{k}</dt>
                      <dd className="font-semibold break-words min-w-0">{v.replace(/ · /g, '\u00a0· ').replace(/약 /g, '약\u00a0')}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <a href="#request" className="btn-primary">{t.builder.next}</a>
            </aside>
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="bg-ink text-white py-16 md:py-24">
        <div className="container-page flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col gap-3">
            <span className="font-inter text-[13px] font-bold tracking-[0.14em] text-forest-mint">{t.process.eyebrow}</span>
            <h2 className="text-[28px] md:text-[40px] font-black leading-[1.2] tracking-[-0.02em]">{t.process.title}</h2>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {t.process.steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-2 p-5 md:p-6 rounded-2xl border border-white/10 bg-white/[0.04]">
                <span className="font-inter text-[13px] font-bold text-forest-mint">0{i + 1}</span>
                <strong className="text-[17px]">{s.title}</strong>
                <span className="text-[14px] leading-[1.55] text-[#BFC7C1]">{s.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Request */}
      <section id="request" className="bg-white py-16 md:py-24 scroll-mt-20">
        <div className="container-page flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">{t.request.eyebrow}</span>
            <h2 className="h2">{t.request.title}</h2>
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-muted">{t.request.body}</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 flex flex-col gap-4 p-6 md:p-7 rounded-3xl bg-ivory border border-line">
              <div className="flex items-center justify-between">
                <strong className="text-[15px]">{t.request.spec}</strong>
              </div>
              <dl className="flex flex-col">
                {shown.map(([k, v]) => (
                  <div key={k} className="flex gap-4 py-2 border-b border-line last:border-0 text-[14px]">
                    <dt className="w-[42%] shrink-0 text-soft">{k}</dt>
                    <dd className="font-semibold break-words min-w-0">{v.replace(/ · /g, '\u00a0· ').replace(/약 /g, '약\u00a0')}</dd>
                  </div>
                ))}
              </dl>
              <a href="#builder" className="text-[14px] font-semibold text-forest underline underline-offset-4 self-start">{t.request.edit}</a>
            </div>
            <form onSubmit={onSubmit} className="lg:col-span-8 flex flex-col gap-3.5 p-6 md:p-8 rounded-3xl bg-ivory border border-line">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.company}</span><input required className={field} value={form.company} onChange={setF('company')} /></label>
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.name}</span><input required className={field} value={form.name} onChange={setF('name')} /></label>
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.email}</span><input required type="email" className={field} value={form.email} onChange={setF('email')} /></label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.phone}</span><input required type="tel" className={field} value={form.phone} onChange={setF('phone')} /></label>
                <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.date}</span><input type="date" className={field} value={form.date} onChange={setF('date')} /></label>
                <div className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.method}</span>
                  <div className="flex flex-wrap gap-1.5 min-h-[46px] items-center">
                    {t.request.methods.map((m, i) => (
                      <button key={m} type="button" onClick={() => setMethod(i)} aria-pressed={method === i} className={`h-10 px-3 rounded-full border text-[13px] font-semibold whitespace-nowrap transition ${method === i ? 'bg-ink text-white border-ink' : 'bg-white border-[#C9C4B8] hover:border-ink'}`}>{m}</button>
                    ))}
                  </div>
                </div>
              </div>
              <label className="flex flex-col gap-1.5 text-[13px] font-semibold"><span>{t.request.message}</span>
                <textarea rows={5} className={`${field} !h-auto py-3 resize-y`} placeholder={t.request.messagePlaceholder} value={form.message} onChange={setF('message')} />
              </label>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={setF('website')} className="hidden" aria-hidden />
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
                <button type="submit" disabled={status === 'sending'} className="btn-primary self-start !px-10 disabled:opacity-60">{status === 'sending' ? t.request.sending : t.request.send}</button>
                {status === 'sent' && <span className="text-[14px] text-forest font-semibold">{t.request.sent}</span>}
                {status === 'error' && <span className="text-[14px] text-[#B4341E]">{t.request.error}</span>}
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
};

export default BeadsPage;
