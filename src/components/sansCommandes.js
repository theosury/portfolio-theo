// Firefox iOS (bug #36967) ajoute `controls` aux vidéos créées par script :
// on le retire sur les boucles muettes, à chaque chargement et lecture.
const retirer = (e) => { e.currentTarget.controls = false; };
export const sansCommandes = { onLoadStart: retirer, onLoadedData: retirer, onPlay: retirer, onPlaying: retirer };
