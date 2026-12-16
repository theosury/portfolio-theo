import React, { useEffect, useRef, useState } from 'react';
import './Defile.css';
import { sansCommandes } from '../sansCommandes';

// Grille vivante : chaque film est une carte avec son extrait en boucle.
// Utilisé sur l'accueil (sélection) et sur la page Films (tous les films).
// parLigne (essai grand format) : pour chaque film, le nombre de films sur sa ligne
const Defile = ({ films, onOuvrir, parLigne, parRang = 2, sansSeul = false, rythme }) => {
  if (parLigne) {
    return (
      <div className="defile defile--rythme">
        {films.map((film, i) => (
          <BandeFilm key={film.id} film={film} parLigne={parLigne[i]} onClick={() => onOuvrir(film)} />
        ))}
      </div>
    );
  }
  // Rangées de deux, justifiées : les deux films ont la même hauteur, chacun
  // prend une largeur à la mesure de son format (un film en scope n'est plus
  // tout petit à côté d'un 16:9). Un dernier film seul prend toute la largeur.
  const rangs = [];
  // rythme : tailles de rangées qui se répètent (ex. [2, 3]) ; sinon parRang partout
  for (let i = 0, k = 0; i < films.length; k++) {
    const n = rythme ? rythme[k % rythme.length] : parRang;
    rangs.push(films.slice(i, i + n));
    i += n;
  }
  // sansSeul : un dernier film seul rejoint la rangée d'avant, au lieu de prendre toute la largeur
  if (sansSeul && rangs.length > 1 && rangs[rangs.length - 1].length === 1) rangs[rangs.length - 2].push(...rangs.pop());
  return (
    <div className={`defile defile--justifie${parRang > 2 || rythme ? ' defile--serre' : ''}`}>
      {rangs.map((rang) => (
        <div key={rang[0].id} className={`defile__rang${rang.length === 1 ? ' defile__rang--seul' : ''}`}>
          {rang.map((film) => (
            <BandeFilm key={film.id} film={film} onClick={() => onOuvrir(film)} />
          ))}
        </div>
      ))}
    </div>
  );
};

// Format d'une bande : celui du film (« 1920 / 804 »), mais jamais plus haut
// que 1,6:1, pour qu'un film en 4:3 soit légèrement recadré plutôt que bordé de noir
const ratioBande = (ratio) => {
  if (!ratio) return '16 / 9';
  const [l, h] = ratio.split('/').map(Number);
  return String(Math.max(l / h, 1.6));
};

// Le même format en nombre, pour répartir la largeur d'une rangée
const ratioNum = (r) => {
  const [l, h = 1] = String(r).split('/').map(Number);
  return l / h;
};

// Image créditée à son chef-opérateur dès que Théo ne l'a pas signée lui-même
// (électro, assistant, régie, mais aussi réalisation ou cadre)
const creditImage = (film) => {
  if (/chef-op/i.test(film.role)) return null;
  if (film.tuileImagesDeTheo) return null; // la tuile montre ses propres images (Darwin : ses making-of)
  const nom = film.chefOp || film.cheffeOp || null;
  return nom && !/sury/i.test(nom) ? nom : null;
};

// Réalisation : créditée sauf quand c'est Théo lui-même
const creditReal = (film) => {
  const nom = film.realisateur || film.realisateurs || film.realisatrice || film.realisatrices;
  return nom && !/sury/i.test(nom) ? nom : null;
};

const credits = (film) =>
  [creditReal(film) && `Réal : ${creditReal(film)}`, creditImage(film) && `Image : ${creditImage(film)}`]
    .filter(Boolean)
    .join('\u2003');

// Type de projet, court : sans la précision entre parenthèses ni « fiction »
// (presque tous les films en sont), pour ne pas surcharger les vignettes
const typeProjet = (film) =>
  film.specs?.format?.replace(/\s*\(.*\)\s*/, '').replace(/\s+fiction$/i, '') || null;

// Une bande du défilé. L'extrait ne se charge et ne joue que lorsque la bande
// est à l'écran. Sans extrait (films en post-production, ou vidéo indisponible),
// l'image de la vignette avance en lent zoom pour garder du mouvement.
const BandeFilm = ({ film, parLigne, onClick }) => {
  // Plusieurs extraits enchaînés ; l'ancien champ « boucle » (un seul) reste accepté
  const extraits = film.boucles || (film.boucle ? [film.boucle] : null);

  return (
    <button
      type="button"
      className={`defile__bande${extraits ? ' defile__bande--video' : ''}`}
      style={{ '--ratio-bande': film.diaporamaRatio || ratioBande(film.boucleRatio), '--ratio-num': ratioNum(film.diaporamaRatio || ratioBande(film.boucleRatio)), '--ratio-natif': film.boucleRatio || film.diaporamaRatio || (film.boucles || film.boucle ? '16 / 9' : '3 / 2'), '--par-ligne': parLigne }}
      data-par-ligne={parLigne}
      onClick={onClick}
    >
      <div className="defile__media">
        {extraits ? (
          <Extraits sources={extraits} repli={film.thumbnail} />
        ) : film.diaporama ? (
          <>
            <Diaporama images={film.diaporama} fixe={film.diaporamaFixe} />
            {/* Essai, dernier palier : image fixe, le fondu se révèle au survol */}
            {parLigne === 4 && (
              <img className="defile__fixe" src={film.vignetteFixe || film.thumbnail} alt="" loading="lazy" />
            )}
          </>
        ) : (
          <img className={film.vignetteSansZoom ? 'defile__fixe-seule' : 'defile__zoom'} src={typeof film.couvertureTuile === 'string' ? film.couvertureTuile : film.thumbnail} alt="" loading="lazy" style={{ animationDelay: `-${(film.id.length * 1.7) % 6}s` }} />
        )}
        {(typeProjet(film) || film.status) && (
          <span className="defile__type">{[typeProjet(film), parLigne && film.status].filter(Boolean).join('\u2003')}</span>
        )}
      </div>
      <div className="defile__texte">
        {film.artiste && <span className="defile__artiste">{film.artiste}</span>}
        <span className="defile__nom">{film.title}</span>
        <span className="defile__meta">
          {film.year}{'\u2003'}{film.role}
        </span>
        {credits(film) && <span className="defile__credits">{credits(film)}</span>}
        {/* Essai : sans extrait, la vignette montre des photos de plateau ; on le dit */}
        {parLigne && !extraits && (
          <span className="defile__mention">{/post-prod/i.test(film.status || '') ? 'En post-production' : 'Photos de tournage'}</span>
        )}
      </div>
      <span className="defile__voir" aria-hidden="true">Voir le projet →</span>
    </button>
  );
};

// Enchaînement d'extraits muets : un seul est décodé à la fois (l'actif ;
// le suivant est seulement préchargé), fondu enchaîné sur la dernière
// demi-seconde, et tout est en pause tant que la carte n'est pas à l'écran.
// Coupe franche entre les plans (pas de fondu), juste avant la fin du plan actif
const FONDU = 0.05;

const Extraits = ({ sources, repli }) => {
  const conteneur = useRef(null);
  const videos = useRef([]);
  const [actif, setActif] = useState(0);
  // Vidéo affichée : seulement une fois qu'elle joue vraiment. Avant, le
  // navigateur peint du noir entre l'image fixe et la première image décodée
  // (clignotement au noir, Théo 2026-12-16). L'image fixe reste dessous.
  const [affiche, setAffiche] = useState(null);
  const [visible, setVisible] = useState(false);
  const [ongletActif, setOngletActif] = useState(!document.hidden);
  // Lecture auto refusée ou bloquée (iPhone en économie d'énergie, Firefox iOS…) :
  // iOS affiche alors ses commandes sur la vidéo ; on montre l'image fixe à la place
  const [bloque, setBloque] = useState(false);

  // Ne joue que si la carte est à moitié à l'écran (sous la barre de menu) :
  // les cartes qui débordent en haut ou en bas restent en pause, moins de
  // vidéos décodées en même temps pendant le défilement
  useEffect(() => {
    const el = conteneur.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.5, rootMargin: '-70px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Onglet en arrière-plan : tout en pause
  useEffect(() => {
    const maj = () => setOngletActif(!document.hidden);
    document.addEventListener('visibilitychange', maj);
    return () => document.removeEventListener('visibilitychange', maj);
  }, []);

  const joue = visible && ongletActif;

  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (i === actif && joue) {
        video.play().catch((e) => { if (e.name === 'NotAllowedError') setBloque(true); });
      } else {
        video.pause();
      }
    });
  }, [actif, joue]);

  // Visible depuis 4 s et toujours à 0 : la vidéo ne démarre pas
  useEffect(() => {
    if (!joue || bloque) return;
    const t = setTimeout(() => {
      const v = videos.current[actif];
      if (v && v.currentTime === 0) setBloque(true);
    }, 4000);
    return () => clearTimeout(t);
  }, [joue, actif, bloque]);

  const suivant = () => {
    if (sources.length < 2) return;
    const prochain = (actif + 1) % sources.length;
    const video = videos.current[prochain];
    if (video) video.currentTime = 0;
    setActif(prochain);
  };

  // Démarre le plan suivant juste avant la fin du plan actif, pour le fondu
  const surTemps = (e) => {
    const v = e.currentTarget;
    if (v.duration && v.duration - v.currentTime <= FONDU) suivant();
  };

  if (bloque) {
    return (
      <div className="defile__extraits" style={{ position: 'absolute', inset: 0 }}>
        <img src={`${sources[0]}.jpg`} alt="" onError={(e) => { if (repli && !e.currentTarget.src.endsWith(repli)) e.currentTarget.src = repli; }} />
      </div>
    );
  }

  return (
    <div ref={conteneur} className="defile__extraits" style={{ position: 'absolute', inset: 0 }}>
      <img src={`${sources[0]}.jpg`} alt="" onError={(e) => { if (repli && !e.currentTarget.src.endsWith(repli)) e.currentTarget.src = repli; }} />
      {sources.map((src, i) => {
        const proche = i === actif || i === (actif + 1) % sources.length;
        return (
          <video
            key={src}
            ref={(el) => { videos.current[i] = el; if (el) el.controls = false; }}
            {...sansCommandes}
            className={i === actif ? 'actif' : ''}
            poster={i === 0 ? `${src}.jpg` : undefined}
            preload={visible && proche ? 'auto' : 'none'}
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            loop={sources.length === 1}
            onTimeUpdate={i === actif ? surTemps : undefined}
            onEnded={i === actif ? suivant : undefined}
            onPlaying={i === actif ? () => setAffiche(i) : undefined}
            style={{
              opacity: i === affiche ? 1 : 0,
              transition: 'transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1)',
            }}
          >
            <source src={`${src}.mp4`} type="video/mp4" />
          </video>
        );
      })}
    </div>
  );
};

// Quelques photos enchaînées, chacune en lent zoom. Chaque carte a son
// propre rythme et son propre départ : les diaporamas voisins ne changent
// pas d'image en même temps
const Diaporama = ({ images, fixe = false }) => {
  const [actif, setActif] = useState(() => Math.floor(Math.random() * images.length));
  // Images déjà chargées : on ne passe qu'à l'une d'elles, sinon l'image en cours
  // s'effaçait sur un fond noir avant que la suivante arrive (Théo, 2026-12-04)
  const chargees = useRef(new Set());
  const suivante = (i) => {
    for (let k = 1; k < images.length; k++) {
      const j = (i + k) % images.length;
      if (chargees.current.has(j)) return j;
    }
    return i;
  };

  useEffect(() => {
    const rythme = 2000 + Math.random() * 1200;
    let timer;
    const depart = setTimeout(() => {
      setActif(suivante);
      timer = setInterval(() => setActif(suivante), rythme);
    }, Math.random() * rythme);
    return () => { clearTimeout(depart); clearInterval(timer); };
  }, [images.length]);

  return images.map((src, i) => (
    <img
      key={src}
      ref={(el) => { if (el?.complete && el.naturalWidth) chargees.current.add(i); }}
      // Première image arrivée : affichée tout de suite si celle tirée au sort n'est pas encore là
      onLoad={() => { chargees.current.add(i); setActif((a) => (chargees.current.has(a) ? a : i)); }}
      className={`defile__diapo${fixe ? ' defile__diapo--fixe' : ''}${i === actif ? ' actif' : ''}`}
      src={src}
      alt=""
      loading="lazy"
    />
  ));
};

export default Defile;
