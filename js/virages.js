// =========================================================
// virages.js — ce que fait le scooter à un carrefour (F-013, F-015).
//
// 1. Au point de virage, le clignotant du joueur fixe la « sortie » :
//    à gauche, tout droit (clignotant éteint) ou à droite.
//    Si cette rue n'existe pas (bord de ville) : tout droit, et sinon demi-tour.
// 2. Au carrefour, le scooter tourne en suivant un arc de cercle autour d'un
//    point fixe, le « pivot ». Sa voie est gardée pendant le virage : la voie
//    intérieure tourne serré, l'extérieure large. On peut donc tourner depuis n'importe quelle voie.
//
// Repère : un angle de 0 regarde vers le sud (+z), π/2 vers l'est (+x).
// Tourner à gauche fait monter l'angle, tourner à droite le fait baisser.
// =========================================================

import { CONFIG } from './config.js';
import { DIRECTIONS } from './ville.js';

// Les quatre directions dans le sens des aiguilles d'une montre :
// celle qui suit est à droite, celle qui précède est à gauche.
const TOUR = ['nord', 'est', 'sud', 'ouest'];

/** L'angle (radians) d'un scooter qui roule vers `direction`. */
export function angleDe(direction) {
  const d = DIRECTIONS[direction];
  return Math.atan2(d.dx, d.dz);
}

/**
 * La sortie que donne un choix au carrefour.
 * @param {Object} carrefour  le carrefour où l'on arrive
 * @param {string} direction  la direction dans laquelle on y arrive
 * @param {number} choix  -1 tourner à gauche, 0 tout droit, +1 tourner à droite
 * @returns {{ sorte: 'toutDroit'|'gauche'|'droite'|'demiTour', direction: string }}
 */
export function choisirSortie(carrefour, direction, choix) {
  const index = TOUR.indexOf(direction);
  const voulue = TOUR[(index + Math.sign(choix) + 4) % 4]; // un quart de tour à gauche (-1) ou à droite (+1)
  if (carrefour.voisins[voulue] !== null) {
    const sorte = choix < 0 ? 'gauche' : choix > 0 ? 'droite' : 'toutDroit';
    return { sorte, direction: voulue };
  }
  if (carrefour.voisins[direction] !== null) return { sorte: 'toutDroit', direction };
  return { sorte: 'demiTour', direction: TOUR[(index + 2) % 4] };
}

/**
 * Prépare le virage qui commence maintenant.
 * Un virage à gauche ou à droite commence à `rayonVirage` m avant le centre du carrefour
 * et finit autant après ; un demi-tour commence au centre du carrefour.
 * @param {Object} carrefour  le carrefour où l'on tourne
 * @param {string} direction  la direction d'arrivée
 * @param {{ sorte: string, direction: string }} sortie  ce que renvoie choisirSortie()
 * @param {number} ecart  m à droite du milieu de la route, au début du virage
 */
export function commencerVirage(carrefour, direction, sortie, ecart) {
  const d = DIRECTIONS[direction];
  const droiteX = -d.dz; // la droite du scooter au début du virage
  const droiteZ = d.dx;
  const virage = { carrefour, sortie, angleDepart: angleDe(direction), parcouru: 0 };

  if (sortie.sorte === 'demiTour') {
    // Un demi-cercle qui rejoint la voie du même côté dans l'autre sens : depuis la droite
    // ou le milieu, on tourne par la gauche jusqu'à la voie de droite ; depuis la gauche,
    // par la droite jusqu'à la voie de gauche. Son diamètre va d'une à deux largeurs de voie.
    virage.sens = ecart >= 0 ? 1 : -1;               // +1 par la gauche, -1 par la droite
    virage.rayon = (Math.abs(ecart) + CONFIG.VILLE.largeurVoie) / 2;
    const pivot = ecart - virage.sens * virage.rayon; // m à droite du milieu de la route
    virage.pivotX = carrefour.x + droiteX * pivot;
    virage.pivotZ = carrefour.z + droiteZ * pivot;
    virage.quartsDeTour = 2;
    virage.longueur = Math.PI * virage.rayon;        // m parcourus pendant le demi-tour
    virage.voieSortie = virage.sens;                 // la voie où l'on arrive
  } else {
    // Un quart de cercle de rayon R au milieu de la route, autour d'un pivot placé du côté
    // où l'on tourne : R m avant le centre du carrefour, et R m sur le côté.
    const R = CONFIG.JOUEUR.rayonVirage;
    virage.sens = sortie.sorte === 'gauche' ? 1 : -1;
    virage.rayon = R;
    virage.pivotX = carrefour.x - d.dx * R - virage.sens * R * droiteX;
    virage.pivotZ = carrefour.z - d.dz * R - virage.sens * R * droiteZ;
    virage.quartsDeTour = 1;
    virage.longueur = (Math.PI / 2) * R;             // m, mesurés au milieu de la route
  }
  return virage;
}

/**
 * Place et oriente le scooter dans son virage.
 * @param {THREE.Object3D} objet  le scooter
 * @param {Object} virage  ce que renvoie commencerVirage(), avec `parcouru` à jour
 * @param {number} ecart  m à droite du milieu de la route (ignoré pendant un demi-tour)
 */
export function placerDansVirage(objet, virage, ecart) {
  const part = virage.parcouru / virage.longueur; // de 0 (début) à 1 (fin du virage)
  const angle = virage.angleDepart + virage.sens * part * virage.quartsDeTour * (Math.PI / 2);
  // Le scooter est sur un cercle autour du pivot. « distance » est comptée vers sa droite :
  // positive quand le pivot est à sa gauche (virage à gauche).
  // Dans un virage à gauche, être à droite de la route éloigne du pivot ; à droite, en rapproche.
  const distance = virage.quartsDeTour === 2
    ? virage.sens * virage.rayon
    : virage.sens * virage.rayon + ecart;
  objet.position.x = virage.pivotX - Math.cos(angle) * distance; // (-cos, sin) : la droite du scooter
  objet.position.z = virage.pivotZ + Math.sin(angle) * distance;
  objet.rotation.y = angle;
  // Il penche vers l'intérieur, de plus en plus jusqu'au milieu du virage, puis se redresse.
  // (Pencher à gauche, c'est tourner autour de z dans le sens négatif : le modèle regarde vers +z.)
  objet.rotation.z = -virage.sens * CONFIG.JOUEUR.inclinaisonVirage * Math.sin(Math.PI * part);
}
