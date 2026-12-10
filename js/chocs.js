// =========================================================
// chocs.js — les chocs du scooter contre une voiture ou un plot (F-041, F-042).
//
// Vus de dessus, le scooter, les voitures et les plots sont des rectangles.
// Il y a choc quand le rectangle du scooter touche celui d'un obstacle.
// Un choc ne compte qu'une fois :
//   - un obstacle déjà touché à l'image précédente ne compte pas à nouveau
//     (rester collé à une voiture ne coûte qu'un seul choc) ;
//   - pendant CHOCS.dureeInvincibilite après un choc, plus rien ne compte,
//     et le scooter clignote pour le montrer.
// Le jeu ne fait pas rebondir le scooter : il passe au travers, et perd du temps (main.js).
// =========================================================

import { CONFIG } from './config.js';

/**
 * @param {THREE.Object3D} scooter  l'objet du joueur (sa position et son orientation)
 * @param {{ voitures: () => Object[] }} trafic  ce que renvoie creerTrafic()
 * @param {Object[]} plots  ce que renvoie creerPlots()
 * @param {Object} modeles  ce que renvoie chargerModeles() (pour la taille du scooter)
 * @returns {{ verifier: (delta: number) => boolean, finir: () => void }}
 */
export function creerChocs(scooter, trafic, plots, modeles) {
  const C = CONFIG.CHOCS;
  const taille = modeles.scooter.taille; // m : largeur (x) et longueur (z)
  const demiLongueur = taille.z / 2 - C.tolerance;
  const demiLargeur = taille.x / 2 - C.tolerance;
  let contacts = new Set(); // les obstacles touchés à l'image précédente
  let invincible = 0;       // s d'invincibilité qui restent

  return {
    /**
     * À chaque image, après le scooter et le trafic.
     * @returns {boolean}  vrai s'il y a un nouveau choc à cette image
     */
    verifier(delta) {
      invincible = Math.max(0, invincible - delta);
      const joueur = {
        x: scooter.position.x, z: scooter.position.z, angle: scooter.rotation.y, demiLongueur, demiLargeur,
      };
      const obstacles = [...trafic.voitures().filter((v) => v.noeud), ...plots]; // les voitures déjà placées
      const touches = new Set(obstacles.filter((o) => seTouchent(joueur, rectangleDe(o))));
      const nouveau = [...touches].some((obstacle) => !contacts.has(obstacle));
      contacts = touches;

      const choc = nouveau && invincible === 0;
      if (choc) invincible = C.dureeInvincibilite;
      // Clignotement : visible, caché, visible… `clignotements` fois par seconde.
      scooter.visible = invincible === 0 || Math.floor(invincible * C.clignotements * 2) % 2 === 0;
      return choc;
    },
    /** À minuit : le scooter reste visible, même s'il clignotait. */
    finir() {
      scooter.visible = true;
    },
  };
}

/**
 * Le rectangle d'un obstacle vu de dessus : une voiture (position dans voiture.repere),
 * ou un plot (carré qui ne tourne pas).
 */
function rectangleDe(obstacle) {
  if (obstacle.repere) {
    const { position, rotation } = obstacle.repere;
    return { x: position.x, z: position.z, angle: rotation.y, demiLongueur: obstacle.demiLongueur, demiLargeur: obstacle.demiLargeur };
  }
  return { x: obstacle.x, z: obstacle.z, angle: 0, demiLongueur: obstacle.demiTaille, demiLargeur: obstacle.demiTaille };
}

/**
 * Deux rectangles se touchent-ils ? Chacun est { x, z, angle, demiLongueur, demiLargeur } :
 * son centre, l'angle de sa longueur (comme rotation.y), ses demi-dimensions en m.
 * On regarde chacun « depuis » l'autre : s'il existe un côté d'où on voit un écart, ils ne se touchent pas.
 */
function seTouchent(a, b) {
  return chevaucheVuDe(a, b) && chevaucheVuDe(b, a);
}

/**
 * Dans le repère de a (sa longueur et sa largeur), b déborde-t-il sur a dans les deux sens ?
 * b est remplacé par l'ombre qu'il fait sur chaque axe de a (sa demi-longueur et sa demi-largeur
 * comptent plus ou moins selon l'angle entre les deux).
 */
function chevaucheVuDe(a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  // L'axe de la longueur de a (vers l'avant) et celui de sa largeur (vers le côté).
  const avant = dx * Math.sin(a.angle) + dz * Math.cos(a.angle);
  const cote = dx * Math.cos(a.angle) - dz * Math.sin(a.angle);
  const cos = Math.abs(Math.cos(b.angle - a.angle));
  const sin = Math.abs(Math.sin(b.angle - a.angle));
  const ombreAvant = b.demiLongueur * cos + b.demiLargeur * sin;
  const ombreCote = b.demiLongueur * sin + b.demiLargeur * cos;
  return Math.abs(avant) < a.demiLongueur + ombreAvant && Math.abs(cote) < a.demiLargeur + ombreCote;
}
