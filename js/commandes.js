// =========================================================
// commandes.js — traduit le doigt et le clavier en « intentions » (F-011, F-012, F-019).
//
// Le reste du jeu ne sait pas si le joueur a touché un bouton ou appuyé sur une touche :
// il reçoit seulement des intentions ('voieGauche', 'voieDroite', 'tournerGauche',
// 'tournerDroite', 'pause'), et sait si le frein est tenu.
//   - Téléphone : deux boutons sous les pouces, ↰ (en bas à gauche) et ↱ (en bas à droite).
//     Un toucher BREF change de voie de ce côté (pour esquiver) ; un appui MAINTENU
//     (COMMANDES.dureeAppuiLong) allume le clignotant pour tourner au prochain carrefour.
//     Bouton FREIN (au-dessus de ↱) tenu : frein. Bouton pause (en haut à gauche).
//   - Ordinateur : flèches gauche / droite, ou Q / D, comme ↰ et ↱ (brève = voie, maintenue =
//     clignotant). Flèche bas ou S, tenue : frein. Échap ou P : pause.
// =========================================================

import { CONFIG } from './config.js';

// Les touches qui font comme ↰ (-1) et ↱ (+1), en minuscules : on compare e.key.toLowerCase(),
// pour que « q » enfoncé puis « Q » relâché (Maj appuyée entre-temps) soient bien la même touche.
const TOUCHES_COTE = { arrowleft: -1, q: -1, arrowright: 1, d: 1 };
const TOUCHES_FREIN = ['arrowdown', 's'];
const TOUCHES_PAUSE = ['escape', 'p'];

/**
 * Commence à écouter le doigt et le clavier.
 * @param {{ frein: HTMLElement, pause: HTMLElement, gauche: HTMLElement, droite: HTMLElement }} boutons
 *   les boutons du HUD : frein, pause, ↰ et ↱
 *   (les boutons des écrans, Reprendre compris, sont écoutés par ecrans.js)
 * @returns {{ prendre: () => string[], freine: () => boolean }}  prendre() rend les intentions
 *   arrivées depuis l'image précédente, dans l'ordre, puis vide la liste ; freine() dit si
 *   le frein est tenu en ce moment.
 */
export function creerCommandes(boutons) {
  // Ce que notent les écouteurs, et que le jeu vient lire à chaque image.
  const notes = {
    intentions: [],         // 'voieGauche', 'tournerDroite'…, dans l'ordre d'arrivée
    doigtsFrein: new Set(), // pointerId des doigts posés sur le bouton frein
    touchesFrein: new Set(), // touches de frein enfoncées
  };
  const appuis = creerAppuis(notes);
  ecouterBoutons(boutons, notes, appuis);
  ecouterClavier(notes, appuis);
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
 * Les appuis sur ↰ ↱ (doigt) ou ← → Q D (clavier), chacun repéré par une clé ('doigt 3', 'touche q').
 * Appui maintenu COMMANDES.dureeAppuiLong : l'intention de tourner part à cet instant, sans
 * attendre qu'on lâche (le joueur sent le clignotant s'allumer sous son doigt). Lâché avant :
 * c'est un toucher bref, l'intention de changer de voie part au lâcher.
 * Pendant l'appui, le bouton a la classe « appuye » : le CSS le remplit peu à peu.
 */
function creerAppuis(notes) {
  const enCours = new Map(); // clé → { sens, bouton, minuterie }
  const intention = (sens, debut) => debut + (sens < 0 ? 'Gauche' : 'Droite');

  return {
    /** @param {number} sens  -1 côté gauche, +1 côté droit ; @param {HTMLElement|null} bouton */
    commencer(cle, sens, bouton) {
      if (enCours.has(cle)) return;
      bouton?.classList.add('appuye');
      const minuterie = setTimeout(() => {
        enCours.delete(cle); // servi : le lâcher ne changera pas de voie en plus
        bouton?.classList.remove('appuye');
        notes.intentions.push(intention(sens, 'tourner'));
      }, CONFIG.COMMANDES.dureeAppuiLong * 1000); // en millisecondes
      enCours.set(cle, { sens, bouton, minuterie });
    },
    /** @param {boolean} compte  faux si l'appui est annulé (doigt repris par le système, fenêtre quittée) */
    finir(cle, compte) {
      const appui = enCours.get(cle);
      if (!appui) return; // déjà servi comme appui long, ou jamais commencé
      clearTimeout(appui.minuterie);
      appui.bouton?.classList.remove('appuye');
      enCours.delete(cle);
      if (compte) notes.intentions.push(intention(appui.sens, 'voie'));
    },
    /** Annule tous les appuis en cours (la fenêtre perd la main : on ne verrait jamais le lâcher). */
    annulerTout() {
      for (const cle of [...enCours.keys()]) this.finir(cle, false);
    },
  };
}

/**
 * Les boutons du HUD. Le frein agit dès que le doigt se pose (pointerdown) et tant qu'il reste
 * posé, même s'il glisse hors du bouton : on le lâche en levant le doigt. Pareil pour ↰ ↱ :
 * le lâcher est écouté sur toute la fenêtre. Chaque doigt a son numéro (pointerId) : on peut
 * freiner d'un pouce et changer de voie de l'autre.
 */
function ecouterBoutons({ frein, pause, gauche, droite }, notes, appuis) {
  frein.addEventListener('pointerdown', (e) => notes.doigtsFrein.add(e.pointerId));
  gauche.addEventListener('pointerdown', (e) => appuis.commencer(`doigt ${e.pointerId}`, -1, gauche));
  droite.addEventListener('pointerdown', (e) => appuis.commencer(`doigt ${e.pointerId}`, 1, droite));
  const lever = (e, compte) => {
    notes.doigtsFrein.delete(e.pointerId);
    appuis.finir(`doigt ${e.pointerId}`, compte);
  };
  window.addEventListener('pointerup', (e) => lever(e, true));
  window.addEventListener('pointercancel', (e) => lever(e, false)); // le système a repris le doigt
  // « click » : au doigt comme à la souris, et seulement si le doigt est levé sur le bouton.
  pause.addEventListener('click', () => notes.intentions.push('pause'));
}

/** Le clavier : ← → Q D comme ↰ ↱, flèche bas ou S tenue pour freiner, Échap ou P : pause. */
function ecouterClavier(notes, appuis) {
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
    if (!(nom in TOUCHES_COTE)) return;
    e.preventDefault();
    if (!e.repeat) appuis.commencer(`touche ${nom}`, TOUCHES_COTE[nom], null); // gardée enfoncée : un seul appui
  });
  window.addEventListener('keyup', (e) => {
    const nom = e.key.toLowerCase();
    notes.touchesFrein.delete(nom);
    appuis.finir(`touche ${nom}`, true);
  });
  // Si la fenêtre perd la main pendant un appui, la touche relâchée ne serait jamais vue.
  window.addEventListener('blur', () => {
    notes.touchesFrein.clear();
    appuis.annulerTout();
  });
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
