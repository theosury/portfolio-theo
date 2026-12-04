import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { allerA, PAGES_ACCUEIL, pageAccueil } from '../../pages/Home';
import './Header.css';

const SECTIONS = [
  { id: 'films', label: 'Films' },
  { id: 'experiences', label: 'Expériences' },
  // Photos : page à part, lien en bas de page (Théo, 2026-12-04)
  { id: 'contact', label: 'Contact' },
];

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const surAccueil = PAGES_ACCUEIL.includes(location.pathname);
  const accueil = surAccueil ? location.pathname : pageAccueil();
  // Pages qui affichent déjà le nom en grand : le logo n'apparaît qu'une fois la page défilée (Théo, 2026-12-04)
  const nomEnTete = ['/', '/electro'].includes(location.pathname);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermer le menu après navigation ; remonter en haut sauf si on vise une section
  useEffect(() => {
    setMenuOpen(false);
    if (!location.state?.section && location.state?.retourY == null) window.scrollTo(0, 0);
  }, [location]);

  // Section visible à l'écran : surlignée dans le menu
  useEffect(() => {
    if (!surAccueil) {
      setActive(location.pathname.startsWith('/films') ? 'films' : null);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    const timer = setTimeout(() => {
      SECTIONS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }, 500);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [surAccueil, location.pathname]);

  const aller = (id) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (surAccueil) allerA(id);
    else navigate(accueil, { state: { section: id } });
  };

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link
          to={accueil}
          className={`logo${nomEnTete && !scrolled ? ' logo--cache' : ''}`}
          onClick={(e) => { if (surAccueil) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }}
        >
          Théo Sury
        </Link>

        {/* Hamburger button */}
        <button
          className={`hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation : chaque lien descend à sa section de la page unique */}
        <nav className={menuOpen ? 'active' : ''} aria-label="Navigation principale">
          {SECTIONS.map(({ id, label }) => (
            <React.Fragment key={id}>
              {/* Le calculateur est une page autonome (public/calculateur), juste avant Contact */}
              {id === 'contact' && <a href="/calculateur/" title="Calculateur de rushs">Outils</a>}
              <a href={`/${id}`} className={active === id ? 'active' : ''} onClick={aller(id)}>
                {label}
              </a>
            </React.Fragment>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
