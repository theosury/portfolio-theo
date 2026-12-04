import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import PageTransition from './components/PageTransition/PageTransition';
import './styles/global.css';

const Home = lazy(() => import('./pages/Home'));
const FilmDetail = lazy(() => import('./pages/FilmDetail'));
const Photos = lazy(() => import('./components/Photos/Photos'));
const MentionsLegales = lazy(() => import('./pages/PagesSimples').then((m) => ({ default: m.MentionsLegales })));
const Introuvable = lazy(() => import('./pages/PagesSimples').then((m) => ({ default: m.Introuvable })));

// Compte une visite GoatCounter par page (le script peut finir de charger après le premier rendu)
function compterVisite(path) {
  if (window.goatcounter?.count) {
    window.goatcounter.count({ path });
    return;
  }
  const script = document.querySelector('script[data-goatcounter]');
  script?.addEventListener('load', () => window.goatcounter?.count?.({ path }), { once: true });
}

function AppContent() {
  const location = useLocation();

  useEffect(() => {
    // Sans barre finale : /films/vagues/ (lien direct) et /films/vagues (navigation) comptent ensemble
    compterVisite(location.pathname.replace(/(.)\/$/, '$1'));
  }, [location.pathname]);

  return (
    <div className="app">
      <Header />
      <main>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <PageTransition location={location}>
              <Routes location={location}>
                {/* Accueil au format /electro, validé par Théo le 2026-12-04 (essai fait sur /apercu) ; l'ancien accueil reste <Home /> */}
                <Route path="/" element={<Home poste="apercu" />} />
                {/* Version électro, pour les chefs électro et les prods (Théo, 2026-12-04) */}
                <Route path="/electro" element={<Home poste="electro" />} />
                <Route path="/apercu" element={<Navigate to="/" replace />} />
                <Route path="/films/:slug" element={<FilmDetail />} />
                {/* Anciennes pages : tout est maintenant sur l'accueil */}
                {['films', 'experiences', 'contact'].map((section) => (
                  <Route key={section} path={`/${section}`} element={<Navigate to="/" replace state={{ section }} />} />
                ))}
                {/* Photographie : sortie des pages d'accueil, page à part liée en bas de page (Théo, 2026-12-04) */}
                <Route path="/photos" element={<div style={{ paddingTop: 'calc(70px + 2rem)' }}><Photos pagePleine /></div>} />
                <Route path="/mentions-legales" element={<MentionsLegales />} />
                <Route path="*" element={<Introuvable />} />
              </Routes>
            </PageTransition>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
