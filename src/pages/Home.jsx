import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero/Hero';
import Films from './Films';
import Experiences from './Experiences';
import Contact from '../components/Contact/Contact';
import { aboutData } from '../data/projectsData';
import './Home.css';

// Le site tient sur une seule page : présentation, films, expériences, photos, contact.
// Les anciennes adresses (/films, /photos…) arrivent ici avec la section à atteindre.
export const allerA = (section) => {
  const el = document.getElementById(section);
  if (!el) return;
  const haut = el.getBoundingClientRect().top + window.scrollY - 70;
  window.scrollTo({ top: haut, behavior: 'smooth' });
};

// Accueil par lequel le visiteur est arrivé (/, /electro…) : le logo, le menu et les
// retours y ramènent, pas toujours à / (Théo, 2026-12-04)
export const PAGES_ACCUEIL = ['/', '/electro'];
export const pageAccueil = () => {
  try { return sessionStorage.getItem('accueil') || '/'; } catch { return '/'; }
};

// Pages par poste : nom, poste et contact en tête, puis les films
// apercu : essai de l'accueil au même format (Théo, 2026-12-04), présentation après les films
const TITRES = { electro: 'Électricien de prise de vue', apercu: 'Chef-opérateur & électricien' };

const Home = ({ poste }) => {
  const titre = TITRES[poste];
  const location = useLocation();
  try { sessionStorage.setItem('accueil', location.pathname); } catch { /* stockage indisponible */ }

  useEffect(() => {
    document.title = titre ? `Théo Sury | ${titre} (Paris/Lille)` : 'Théo Sury | Chef-opérateur & Électricien (Paris/Lille)';
  }, [titre]);

  // Arrivée depuis une autre page ou une ancienne adresse : on descend à la section
  useEffect(() => {
    // Retour d'une fiche : on reprend exactement où l'on était, sans animation
    const retourY = location.state?.retourY;
    if (retourY != null) {
      const timers = [0, 120, 400].map((d) => setTimeout(() => window.scrollTo(0, retourY), d));
      return () => timers.forEach(clearTimeout);
    }
    const section = location.state?.section;
    if (!section) return;
    const timer = setTimeout(() => allerA(section), 450);
    return () => clearTimeout(timer);
  }, [location]);

  // Présentation : portrait de plateau, accroche, puis la bio
  // /electro : Théo au réglage d'un Nanlux sur Mamie, « clairement celle de gauche » (Théo, 2026-12-08)
  const portrait = poste === 'electro'
    ? { src: '/images/portrait-electro.jpg', alt: 'Théo Sury règle un projecteur Nanlux sur le tournage de Mamie', legende: 'Sur le tournage de Mamie. Photo : Léo-Paul Pezza' }
    : { src: '/images/portrait-plateau.jpg', alt: 'Théo Sury au cadre sur le tournage de Super Vespapa', legende: 'Sur le tournage de Super Vespapa. Photo : Arthur Cassot' };
  const intro = (
    <section className="home-intro" id="home-intro">
      <figure className="home-intro__portrait">
        <img src={portrait.src} alt={portrait.alt} loading="lazy" />
        <figcaption>{portrait.legende}</figcaption>
      </figure>
      <div className="home-intro__texte">
        <p className="home-intro__accroche">{poste === 'electro' ? aboutData.accrocheElectro : 'Chef-opérateur & électricien à Paris et Lille.'}</p>
        {(poste === 'electro' ? aboutData.bioElectro : aboutData.bio).split('\n\n').map((paragraphe, i) => (
          <p key={i}>{paragraphe}</p>
        ))}
      </div>
    </section>
  );

  return (
    <div className="home">
      {/* Version électro : ni hero ni présentation, on arrive sur les films (Théo, 2026-12-04) */}
      {!titre && <Hero />}

      {!titre && intro}
      {/* Nom, poste et contact en tête, comme le site de Ludovic Pollet (Théo, 2026-12-04) */}
      {titre && (
        <header className="home-nom">
          <div>
            <h1 className="home-nom__nom">Théo Sury</h1>
            <p className="home-nom__poste">{titre}</p>
            {/* Accroche reprise du texte de présentation, qui reste plus bas (Théo, 2026-12-04) */}
            {poste === 'apercu' && <p className="home-nom__accroche">Fiction, publicité, clip et captation.</p>}
          </div>
          <p className="home-nom__contact">
            <span>Paris & Lille</span>
            {aboutData.contact.phone && (
              <a href={`tel:${aboutData.contact.phone.replace(/\s/g, '')}`}>{aboutData.contact.phone}</a>
            )}
            {aboutData.contact.email && <a href={`mailto:${aboutData.contact.email}`}>{aboutData.contact.email}</a>}
          </p>
        </header>
      )}

      <section id="films" className="home-section">
        <Films dansAccueil poste={poste} />
      </section>

      {/* Présentation après les films ; sur /electro depuis le 2026-12-08, on arrive toujours sur les films */}
      {(poste === 'apercu' || poste === 'electro') && intro}

      <section id="experiences" className="home-section">
        <Experiences dansAccueil />
      </section>

      <section id="contact" className="home-section">
        <Contact />
      </section>
    </div>
  );
};

export default Home;
