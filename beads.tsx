import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { LangProvider, useLang } from './i18n';
import { BEADS } from './beads.i18n';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BeadsPage from './components/beads/BeadsPage';
import './index.css';

const Title: React.FC = () => {
  const { lang } = useLang();
  useEffect(() => { document.title = BEADS[lang].metaTitle; }, [lang]);
  return null;
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LangProvider>
      <Title />
      <Navbar base="/" ctaHref="#request" />
      <BeadsPage />
      <Footer />
    </LangProvider>
  </React.StrictMode>,
);
