// =========================================================
// commandes.js — traduit le doigt et le clavier en « intentions » (F-011, F-012).
//
// Le reste du jeu ne sait pas si le joueur a glissé le pouce ou appuyé sur
// une touche : il reçoit seulement des intentions ('tournerGauche', 'tournerDroite', 'voieGauche',
// 'voieDroite', 'pause'), et sait si le frein est tenu.
//   - Téléphone : bouton ↰ (en bas à gauche) ou ↱ (en bas à droite) : clignotant pour tourner
//     au prochain carrefour. Glisser le pouce vers la gauche ou la droite sur la MOITIÉ GAUCHE
//     de l'écran : une voie de côté, pour esquiver. Un glissement = une voie : il faut lever
//     le doigt pour changer encore. Bouton FREIN (au-dessus de ↱) tenu : frein. Bouton pause (en haut à gauche).
//   - Ordinateur : flèches gauche / droite pour tourner, Q / D pour changer de voie. Garder la
//     touche enfoncée ne compte qu'une fois. Flèche bas ou S, tenue : frein. Échap ou P : pause.
// =========================================================

import { CONFIG } from './config.js';

const TOUCHES = {
  ArrowLeft: 'tournerGauche',
  ArrowRight: 'tournerDroite',
  q: 'voieGauche',
  Q: 'voieGauche',
  d: 'voieDroite',
  D: 'voieDroite',
};
// En minuscules : on compare e.key.toLowerCase(), pour que « s » enfoncé puis « S » relâché
// (Maj appuyée entre-temps) soient bien la même touche.
const TOUCHES_FREIN = ['arrowdown', 's'];
const TOUCHES_PAUSE = ['escape', 'p'];

/**
 * Commence à écouter le doigt et le clavier.
 * @param {HTMLElement} zone  l'élément qu'on touche pour jouer (le canvas)
 * @param {{ frein: HTMLElement, pause: HTMLElement, gauche: HTMLElement, droite: HTMLElement }} boutons
 *   les boutons du HUD : frein, pause, ↰ (tourner à gauche) et ↱ (tourner à droite)
 *   (les boutons des écrans, Reprendre compris, sont écoutés par ecrans.js)
 * @returns {{ prendre: () => string[], freine: () => boolean }}  prendre() rend les intentions
 *   arrivées depuis l'image précédente, dans l'ordre, puis vide la liste ; freine() dit si
 *   le frein est tenu en ce moment.
 */
export function creerCommandes(zone, boutons) {
  // Ce que notent les écouteurs, et que le jeu vient lire à chaque image.
  const notes = {
    intentions: [],         // 'tournerGauche', 'voieDroite'…, dans l'ordre d'arrivée
    doigtsFrein: new Set(), // pointerId des doigts posés sur le bouton frein
    touchesFrein: new Set(), // touches de frein enfoncées
  };
  ecouterDoigts(zone, notes);
  ecouterBoutons(boutons, notes);
  ecouterClavier(notes);
  bloquerGestesDeLaPage();

  return {
    prendre() {
      const arrivees = notes.intentions;
      notes.intentions = [];
      return arrivees;
    },
    freine: () => notes.doigtsFrein.size > 0 || notes.touchesFrein.size > 0,
  };
}

/**
 * Le doigt sur le jeu : glissement sur la moitié gauche (la moitié droite ne fait rien).
 * Chaque doigt a son numéro (pointerId) : on peut freiner d'une main et changer de voie de l'autre.
 */
function ecouterDoigts(zone, notes) {
  const doigts = new Map(); // doigts posés sur la moitié gauche : pointerId → { x, y, aServi }

  zone.addEventListener('pointerdown', (e) => {
    if (e.clientX > window.innerWidth / 2) return;
    doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, aServi: false });
  });

  window.addEventListener('pointermove', (e) => {
    const doigt = doigts.get(e.pointerId);
    if (!doigt || doigt.aServi) return;
    const dx = e.clientX - doigt.x; // px : vers la droite si positif
    const dy = e.clientY - doigt.y;
    // Assez loin sur le côté, et plus de côté que vers le haut ou le bas.
    if (Math.abs(dx) >= CONFIG.COMMANDES.seuilGlissement && Math.abs(dx) > Math.abs(dy)) {
      notes.intentions.push(dx < 0 ? 'voieGauche' : 'voieDroite');
      doigt.aServi = true; // la voie change dès le seuil passé, sans attendre que le doigt se lève
    }
  });

  const leverDoigt = (e) => {
    doigts.delete(e.pointerId);
    notes.doigtsFrein.delete(e.pointerId);
  };
  window.addEventListener('pointerup', leverDoigt);
  window.addEventListener('pointercancel', leverDoigt);
}

/**
 * Les boutons du HUD. Le frein agit dès que le doigt se pose (pointerdown) et tant qu'il reste
 * posé, même s'il glisse hors du bouton : on le lâche en levant le doigt (écouté dans ecouterDoigts).
 * ↰ et ↱ agissent aussi dès que le doigt se pose : c'est plus rapide qu'un « click », qui attend
 * le doigt levé.
 */
function ecouterBoutons({ frein, pause, gauche, droite }, notes) {
  frein.addEventListener('pointerdown', (e) => notes.doigtsFrein.add(e.pointerId));
  gauche.addEventListener('pointerdown', () => notes.intentions.push('tournerGauche'));
  droite.addEventListener('pointerdown', () => notes.intentions.push('tournerDroite'));
  // « click » : au doigt comme à la souris, et seulement si le doigt est levé sur le bouton.
  pause.addEventListener('click', () => notes.intentions.push('pause'));
}

/** Le clavier : flèches pour tourner, Q / D pour changer de voie, flèche bas ou S tenue pour freiner, Échap ou P : pause. */
function ecouterClavier(notes) {
  window.addEventListener('keydown', (e) => {
    const nom = e.key.toLowerCase();
    if (TOUCHES_FREIN.includes(nom)) {
      e.preventDefault();
      notes.touchesFrein.add(nom);
      return;
    }
    if (TOUCHES_PAUSE.includes(nom)) {
      if (!e.repeat) notes.intentions.push('pause');
      return;
    }
    const intention = TOUCHES[e.key];
    if (!intention) return;
    e.preventDefault();
    if (!e.repeat) notes.intentions.push(intention); // touche gardée enfoncée : une seule fois
  });
  window.addEventListener('keyup', (e) => notes.touchesFrein.delete(e.key.toLowerCase()));
  // Si la fenêtre perd la main pendant qu'on freine, la touche relâchée ne serait jamais vue.
  window.addEventListener('blur', () => notes.touchesFrein.clear());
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
