import React, { useMemo, useState } from 'react';
import { useLang } from '../../i18n';
import { BEADS, type BeadType, type Level3, type Supply } from '../../beads.i18n';
import BeadVisual from './BeadVisual';
import HexColorPicker, { GRAYS, cellColor, classify, hexToRgb, shade } from './HexColorPicker';

const field = 'h-[46px] px-3.5 rounded-[10px] border border-[#C9C4B8] bg-white text-[15px] outline-none focus:border-forest w-full';
const LEVELS: Level3[] = ['a', 'b', 'c', 'tbd'];
const SUPPLIES: Supply[] = ['supplied', 'none', 'consult'];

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
      <span className="font-inter text-[13px] font-bold text-forest">0{n}</span>
      <h3 className="text-[18px] font-bold">{title}</h3>
    </div>
    {hint && <p className="text-[13px] leading-[1.55] text-soft">{hint}</p>}
    {children}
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
  const [size, setSize] = useState<Level3>('b');
  const [sizeNote, setSizeNote] = useState('');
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
  const [colorSupply, setColorSupply] = useState<Supply>('supplied');
  const [activeSupply, setActiveSupply] = useState<Supply>('supplied');
  const [activeName, setActiveName] = useState('');
  const [activeSel, setActiveSel] = useState<string[]>([]);   // "영역:항목" 인덱스 키
  const toggleActive = (k: string) => setActiveSel((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));
  const changeType = (v: BeadType) => { if (v !== type) setActiveSel([]); setType(v); };
  const [oil, setOil] = useState('');
  const [uses, setUses] = useState<number[]>([]);
  const [qty, setQty] = useState('');

  const [form, setForm] = useState({ company: '', name: '', email: '', phone: '', date: '', message: '', website: '' });
  const [method, setMethod] = useState(0);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [opened] = useState(() => Date.now());


  // Rows shown on screen (current language) and rows sent by mail (always Korean, for the receiving team).
  const rows = (d: typeof t): [string, string][] => {
    const out: [string, string][] = [
      [d.builder.steps.type, type === 'agar' ? d.types.agar.name : d.types.oil.name],
      [d.builder.steps.size, d.builder.sizeOpts[size] + (sizeNote.trim() ? ` (${sizeNote.trim()})` : '')],
      [d.builder.steps.hardness, d.builder.hardOpts[hard]],
      [d.builder.steps.color, d.builder.supplyOpts[colorSupply]],
      [d.builder.colorRef, isClear ? d.builder.clear : `${color} · ${d.builder.families[classify(color).family]}`],
      ...(cands.length ? [[d.builder.cands, cands.join(', ')] as [string, string]] : []),
      [d.builder.steps.active, activeSupply === 'none' ? d.builder.supplyOpts.none : d.builder.supplyOpts[activeSupply] + (() => {
        const picked = activeSel.map((k) => { const [a, i] = k.split(':').map(Number); return d.builder.activeAreas[type][a]?.items[i]; }).filter(Boolean);
        const all = [...picked, ...(activeName.trim() ? [activeName.trim()] : [])];
        return all.length ? ` (${all.join(', ')})` : '';
      })()],
    ];
    if (type === 'oil') out.push([d.builder.steps.oil, oil.trim() || '—']);
    out.push([d.builder.steps.use, (uses.map((i) => d.builder.useOpts[i]).join(', ') || '—') + (qty.trim() ? ` / ${qty.trim()}` : '')]);
    return out;
  };
  const shown = useMemo(() => rows(t), [t, type, size, sizeNote, hard, color, cands, colorSupply, activeSupply, activeName, activeSel, oil, uses, qty]);

  const toggleUse = (i: number) => setUses((u) => (u.includes(i) ? u.filter((x) => x !== i) : [...u, i]));
  const setF = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickType = (v: BeadType) => {
    changeType(v);
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const spec = rows(ko).map(([k, v]) => `${k}: ${v}`).join('\n');
    const message = `[비드 상담 미팅 신청]\n${ko.request.phone}: ${form.phone}\n${ko.request.date}: ${form.date || '—'}\n${ko.request.method}: ${ko.request.methods[method]}\n\n${spec}\n\n${form.message}`.trim();
    let image = '';
    try {
      const svg = document.querySelector<SVGSVGElement>('#bead-preview svg');
      if (svg) image = await svgToPng(svg);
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
      <section id="top" className="bg-ink text-white">
        <div className="container-page py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="self-start inline-flex px-3 py-1.5 rounded-full bg-white/15 text-[12px] md:text-[13px] font-semibold tracking-[0.08em] font-inter">{t.hero.badge}</span>
            <h1 className="text-[34px] md:text-[48px] xl:text-[54px] font-black leading-[1.15] tracking-[-0.02em]">
              {t.hero.title.map((line, i) => (<React.Fragment key={i}>{i > 0 && <br />}{line}</React.Fragment>))}
            </h1>
            <p className="text-[16px] md:text-[18px] leading-[1.7] text-white/80 max-w-[560px]">{t.hero.body}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#builder" className="btn-primary">{t.hero.cta1}</a>
              <a href="#request" className="btn-outline !border-white !text-white hover:!bg-white hover:!text-ink">{t.hero.cta2}</a>
            </div>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 md:gap-6">
            <figure className="flex flex-col items-center gap-3">
              <BeadVisual type="agar" size="b" color="#E58CA0" dark className="w-full h-auto" seed={11} />
              <figcaption className="font-inter text-[12px] font-bold tracking-[0.14em] text-forest-mint">{t.types.agar.tag}</figcaption>
            </figure>
            <figure className="flex flex-col items-center gap-3 mt-10 md:mt-16">
              <BeadVisual type="oil" size="c" color="#E7A63A" dark className="w-full h-auto" seed={23} />
              <figcaption className="font-inter text-[12px] font-bold tracking-[0.14em] text-forest-mint">{t.types.oil.tag}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Types */}
      <section id="types" className="container-page py-16 md:py-24 flex flex-col gap-8 md:gap-10 scroll-mt-24">
        <div className="flex flex-col gap-3">
          <span className="eyebrow">{t.types.eyebrow}</span>
          <h2 className="h2">{t.types.title}</h2>
          <p className="text-[15px] md:text-[17px] leading-[1.65] text-muted">{t.types.body}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {(['agar', 'oil'] as BeadType[]).map((k) => {
            const d = t.types[k];
            return (
              <article key={k} className="flex flex-col sm:flex-row gap-6 p-7 md:p-9 rounded-3xl bg-white border border-line">
                <BeadVisual type={k} size={k === 'agar' ? 'b' : 'c'} color={k === 'agar' ? '#E58CA0' : '#E7A63A'} className="w-[150px] h-[150px] shrink-0 self-center sm:self-start" seed={k === 'agar' ? 3 : 5} />
                <div className="flex flex-col gap-3">
                  <span className="font-inter text-[12px] font-bold tracking-[0.14em] text-forest">{d.tag}</span>
                  <h3 className="text-[22px] md:text-[24px] font-bold">{d.name} <span className="text-[15px] font-semibold text-forest align-middle ml-1">{d.sol}</span></h3>
                  <p className="text-[15px] leading-[1.65] text-muted">{d.body}</p>
                  <ul className="flex flex-col gap-2 text-[14px]">
                    {d.points.map((p) => (<li key={p} className="flex gap-2"><span className="text-forest">—</span>{p}</li>))}
                  </ul>
                  <button type="button" onClick={() => pickType(k)} className="btn-outline self-start mt-2 !h-11 !text-[14px]">{t.types.pick}</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Builder */}
      <section id="builder" className="bg-white border-y border-line py-16 md:py-24 scroll-mt-20">
        <div className="container-page flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col gap-3">
            <span className="eyebrow">{t.builder.eyebrow}</span>
            <h2 className="h2">{t.builder.title}</h2>
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-muted">{t.builder.body}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col">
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
                      <span className="flex flex-col">
                        <strong className="text-[16px]">{t.types[k].name}</strong>
                        <span className="text-[13px] font-semibold text-forest">{t.types[k].sol}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </Step>

              <Step n={2} title={t.builder.steps.size} hint={t.builder.sizeHint}>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((l) => (<Chip key={l} active={size === l} onClick={() => setSize(l)}>{t.builder.sizeOpts[l]}</Chip>))}
                </div>
                <input className={`${field} max-w-[360px]`} placeholder={t.builder.sizeNote} value={sizeNote} onChange={(e) => setSizeNote(e.target.value)} />
              </Step>

              <Step n={3} title={t.builder.steps.hardness} hint={t.builder.hardHint}>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((l) => (<Chip key={l} active={hard === l} onClick={() => setHard(l)}>{t.builder.hardOpts[l]}</Chip>))}
                </div>
              </Step>

              <Step n={4} title={t.builder.steps.color} hint={t.builder.colorHint}>
                <div className="flex flex-wrap gap-2">
                  {SUPPLIES.map((s) => (<Chip key={s} active={colorSupply === s} onClick={() => setColorSupply(s)}>{t.builder.supplyOpts[s]}</Chip>))}
                </div>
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

              <Step n={5} title={t.builder.steps.active} hint={t.builder.activeHint}>
                <p className="text-[14px] font-semibold text-forest">{t.builder.activeNote[type]}</p>
                <div className="flex flex-wrap gap-2">
                  {SUPPLIES.map((s) => (<Chip key={s} active={activeSupply === s} onClick={() => setActiveSupply(s)}>{t.builder.supplyOpts[s]}</Chip>))}
                </div>
                {activeSupply !== 'none' && (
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
                )}
              </Step>

              {type === 'oil' && (
                <Step n={6} title={t.builder.steps.oil} hint={t.builder.oilHint}>
                  <input className={`${field} max-w-[480px]`} placeholder={t.builder.oilPlaceholder} value={oil} onChange={(e) => setOil(e.target.value)} />
                </Step>
              )}

              <Step n={type === 'oil' ? 7 : 6} title={t.builder.steps.use}>
                <div className="flex flex-wrap gap-2">
                  {t.builder.useOpts.map((u, i) => (<Chip key={u} active={uses.includes(i)} onClick={() => toggleUse(i)}>{u}</Chip>))}
                </div>
                <input className={`${field} max-w-[480px]`} placeholder={t.builder.qtyPlaceholder} aria-label={t.builder.qty} value={qty} onChange={(e) => setQty(e.target.value)} />
              </Step>
            </div>

            {/* Preview + summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-5 p-6 md:p-8 rounded-3xl bg-ivory border border-line">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{t.builder.preview}</span>
              </div>
              <div id="bead-preview" className="w-full max-w-[250px] 2xl:max-w-[360px] self-center"><BeadVisual type={type} size={size} color={color} className="w-full h-auto" /></div>
              <p className="text-[12px] text-soft text-center -mt-2">{t.builder.previewNote}</p>
              <div className="flex flex-col">
                <strong className="text-[15px] pb-2 border-b border-ink">{t.builder.summary}</strong>
                <dl className="flex flex-col">
                  {shown.map(([k, v]) => (
                    <div key={k} className="flex gap-4 py-2.5 border-b border-line text-[14px]">
                      <dt className="w-[42%] shrink-0 text-soft">{k}</dt>
                      <dd className="font-semibold break-words min-w-0">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <a href="#request" className="btn-primary">{t.builder.next}</a>
            </aside>
          </div>
        </div>
      </section>

      {/* Supplied materials */}
      <section id="supply" className="container-page py-16 md:py-24 flex flex-col gap-8 md:gap-10">
        <div className="flex flex-col gap-3">
          <span className="eyebrow">{t.supply.eyebrow}</span>
          <h2 className="h2">{t.supply.title}</h2>
          <p className="text-[15px] md:text-[17px] leading-[1.65] text-muted">{t.supply.body}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {t.supply.items.map((it, i) => (
            <article key={it.title} className="flex flex-col gap-3 p-7 rounded-3xl bg-white border border-line">
              <span className="font-inter text-[13px] font-bold text-forest">0{i + 1}</span>
              <h3 className="text-[20px] font-bold">{it.title}</h3>
              <p className="text-[15px] leading-[1.65] text-muted">{it.body}</p>
            </article>
          ))}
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
                    <dd className="font-semibold break-words min-w-0">{v}</dd>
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
