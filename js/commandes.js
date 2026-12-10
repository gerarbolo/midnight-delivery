// =========================================================
// commandes.js — traduit le doigt et le clavier en « intentions » (F-011, F-012).
//
// Le reste du jeu ne sait pas si le joueur a glissé le pouce ou appuyé sur
// une touche : il reçoit seulement des intentions, ici 'voieGauche' et 'voieDroite'.
//   - Téléphone : glisser le pouce vers la gauche ou la droite sur la MOITIÉ GAUCHE
//     de l'écran (la moitié droite est gardée pour les boutons, M4).
//     Un glissement = une voie : il faut lever le doigt pour changer encore.
//   - Ordinateur : flèches gauche / droite, ou Q / D. Garder la touche enfoncée
//     ne change qu'une fois de voie.
// =========================================================

import { CONFIG } from './config.js';

const TOUCHES = {
  ArrowLeft: 'voieGauche',
  q: 'voieGauche',
  Q: 'voieGauche',
  ArrowRight: 'voieDroite',
  d: 'voieDroite',
  D: 'voieDroite',
};

/**
 * Commence à écouter le doigt et le clavier.
 * @param {HTMLElement} zone  l'élément qu'on touche pour jouer (le canvas)
 * @returns {{ prendre: () => string[] }}  prendre() rend les intentions arrivées depuis
 *   l'image précédente, dans l'ordre, puis vide la liste.
 */
export function creerCommandes(zone) {
  let intentions = [];

  // --- Glissements du pouce ---
  // Un doigt posé sur la moitié gauche est suivi jusqu'à ce qu'il se lève.
  // Chaque doigt a son numéro (pointerId) : un 2e doigt sur un bouton ne dérange pas le 1er.
  const doigts = new Map(); // pointerId → { x, y, aServi }

  zone.addEventListener('pointerdown', (e) => {
    if (e.clientX > window.innerWidth / 2) return; // moitié droite : boutons (M4)
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, aServi: false });
  });

  window.addEventListener('pointermove', (e) => {
    const doigt = doigts.get(e.pointerId);
    if (!doigt || doigt.aServi) return;
    const dx = e.clientX - doigt.x; // px : vers la droite si positif
    const dy = e.clientY - doigt.y;
    // Assez loin sur le côté, et plus de côté que vers le haut ou le bas.
    if (Math.abs(dx) >= CONFIG.COMMANDES.seuilGlissement && Math.abs(dx) > Math.abs(dy)) {
      intentions.push(dx < 0 ? 'voieGauche' : 'voieDroite');
      doigt.aServi = true; // la voie change dès le seuil passé, sans attendre que le doigt se lève
    }
  });

  const leverDoigt = (e) => doigts.delete(e.pointerId);
  window.addEventListener('pointerup', leverDoigt);
  window.addEventListener('pointercancel', leverDoigt);

  // --- Clavier ---
  window.addEventListener('keydown', (e) => {
    const intention = TOUCHES[e.key];
    if (!intention) return;
    e.preventDefault();
    if (!e.repeat) intentions.push(intention); // touche gardée enfoncée : une seule fois
  });

  bloquerGestesDeLaPage();

  return {
    prendre() {
      const arrivees = intentions;
      intentions = [];
      return arrivees;
    },
  };
}

/**
 * Empêche la page de défiler ou de zoomer pendant qu'on joue (piège P-04).
 * Le CSS (touch-action: none) et la balise viewport en font déjà l'essentiel ;
 * ces deux écouteurs couvrent ce que Safari sur iPhone laisse passer.
 */
function bloquerGestesDeLaPage() {
  // { passive: false } : sans cela, le navigateur n'attend pas notre réponse et défile quand même.
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  // « gesturestart » n'existe que sur Safari : le pincement pour zoomer.
  document.addEventListener('gesturestart', (e) => e.preventDefault());
}
