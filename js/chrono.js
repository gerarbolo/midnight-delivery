// =========================================================
// chrono.js — le temps de la partie (F-001, F-002).
//
// Une partie dure PARTIE.duree secondes réelles (120 s), pendant lesquelles l'heure
// du jeu va de 23:00 à minuit : une minute de jeu = 2 s réelles.
// On compte le temps qui RESTE : c'est ce qui compte pour le joueur, et un choc
// (−5 s, F-041) n'a qu'à le diminuer.
// =========================================================

import { CONFIG } from './config.js';

/**
 * Crée le chrono, plein au départ.
 * @returns {{ avancer: (delta: number) => void, retirer: (secondes: number) => void,
 *             finie: () => boolean, partRestante: () => number, heure: () => number }}
 */
export function creerChrono() {
  const P = CONFIG.PARTIE;
  let reste = P.duree; // s réelles avant minuit

  return {
    /** Fait passer `delta` secondes ; s'arrête à 0, minuit pile. */
    avancer(delta) {
      reste = Math.max(0, reste - delta);
    },
    /** Un choc : le temps restant baisse d'un coup (jusqu'à minuit au plus). */
    retirer(secondes) {
      reste = Math.max(0, reste - secondes);
    },
    finie: () => reste === 0,
    /** La part du temps qui reste, de 1 (23:00) à 0 (minuit) : la longueur de la barre de temps. */
    partRestante: () => reste / P.duree,
    /** L'heure du jeu en minutes depuis 0:00, sans les secondes (23 h 42 → 1422). */
    heure() {
      const ecoule = 1 - reste / P.duree; // de 0 (23:00) à 1 (minuit)
      // + 1e-6 : additionner 3 600 fois 1/60 s donne 59,9999… s et non 60 s ; sans cette petite
      // marge, l'heure passerait à la minute suivante une image trop tard.
      return Math.floor(P.heureDebut + ecoule * (P.heureFin - P.heureDebut) + 1e-6);
    },
  };
}
