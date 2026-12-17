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

ReactDOM.createRoot(document.getElementById('root')!).render(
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
