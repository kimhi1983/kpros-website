import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { LangProvider, useLang } from './i18n';
import { BEADS } from './beads.i18n';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BeadsPage from './components/beads/BeadsPage';
import './index.css';

const Shell: React.FC = () => {
  const { lang } = useLang();
  useEffect(() => { document.title = BEADS[lang].metaTitle; }, [lang]);
  return <Navbar base="/" ctaHref="#request" ctaLabel={BEADS[lang].request.navCta} />;
};

// 히어로용 정지 이미지를 뽑을 때만 쓰는 화면: /beads?render=serum,agar,1.5,12,E58CA0
const renderArg = new URLSearchParams(location.search).get('render');
const RenderShot = React.lazy(async () => {
  const [{ default: Bead3D }, { SHAPES }] = await Promise.all([import('./components/beads/Bead3D'), import('./components/beads/container')]);
  const [shape, type, size, fill, hex] = (renderArg || '').split(',');
  const sh = shape as keyof typeof SHAPES;
  const box = { shape: sh, w: SHAPES[sh].w, h: SHAPES[sh].h, level: SHAPES[sh].level, glass: 'clear' as const, cap: true };
  const base = { kind: 'serum' as const, color: 'white' as const };
  return { default: () => <Bead3D dark still type={type as 'agar' | 'oil'} sizeMm={Number(size)} fill={Number(fill) / 100} color={`#${hex}`} container={box} base={base} className="w-screen h-screen" /> };
});

const sceneArg = new URLSearchParams(location.search).has('scene');
const HeroScene = React.lazy(() => import('./components/beads/HeroScene'));

ReactDOM.createRoot(document.getElementById('root')!).render(sceneArg ? <React.Suspense fallback={null}><HeroScene /></React.Suspense> : renderArg ? <React.Suspense fallback={null}><RenderShot /></React.Suspense> :
  <React.StrictMode>
    <LangProvider>
      <div className="beads-wide">
        <Shell />
        <BeadsPage />
        <Footer />
      </div>
    </LangProvider>
  </React.StrictMode>,
);
