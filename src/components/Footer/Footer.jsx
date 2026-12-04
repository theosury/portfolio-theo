import React from 'react';
import { Link } from 'react-router-dom';
import { aboutData } from '../../data/projectsData';
import { IconeInstagram, IconeLinkedin } from '../Icones';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__content">
          <div className="footer__socials">
            {aboutData.contact.instagram && (
              <a
                href={`https://instagram.com/${aboutData.contact.instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="Instagram"
              >
                <IconeInstagram />
              </a>
            )}
            {aboutData.contact.linkedin && (
              <a
                href={`https://linkedin.com/in/${aboutData.contact.linkedin.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="LinkedIn"
              >
                <IconeLinkedin />
              </a>
            )}
          </div>
          {/* Outils : pages autonomes servies depuis public/ */}
          <nav className="footer__outils" aria-label="Outils">
            <Link to="/photos" className="footer__outil">Photos</Link>
            <a href="/calculateur/" className="footer__outil">Calculateur de rushs</a>
            <Link to="/mentions-legales" className="footer__outil">Mentions légales</Link>
          </nav>
          <p className="footer__text">
            © {currentYear} Théo Sury
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
