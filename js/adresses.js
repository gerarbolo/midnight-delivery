// =========================================================
// adresses.js — où « passer devant » chaque bâtiment (F-030 à F-032).
//
// Une adresse = un bâtiment + le point de la rue juste devant sa façade.
// Ce point est repéré par la rue (son numéro dans le graphe) et la distance
// depuis le carrefour de départ de cette rue (rue.a). Le scooter « passe devant »
// quand il roule dans la même rue, à moins de MISSIONS.rayonPassage de ce point,
// dans un sens ou dans l'autre et sur n'importe quelle voie.
// =========================================================

import { CONFIG } from './config.js';
import { DIRECTIONS, noeudEn } from './ville.js';

/**
 * Toutes les adresses possibles : chaque bâtiment dont la façade donne sur une rue,
 * assez loin des carrefours pour que le point devant sa porte soit bien dans la rue.
 * Le campanile n'est pas une adresse.
 * @param {Object[]} placements  ce que renvoie creerBatiments() : { nom, x, z, direction, echelle }
 * @returns {Object[]}  { batiment, rue, position, x, z, face } : rue = numéro de la rue,
 *   position = m depuis rue.a, (x, z) = le point sur l'axe de la rue, face = direction de la façade
 */
export function listerAdresses(ville, placements) {
  const n = CONFIG.VILLE.carrefours;
  const L = CONFIG.VILLE.longueurRue;
  const marge = CONFIG.MISSIONS.margeCarrefour;
  const centre = (n - 1) / 2;
  const adresses = [];

  for (const batiment of placements) {
    if (batiment.nom === 'campanile') continue;
    const f = DIRECTIONS[batiment.direction];
    // Position du bâtiment comptée en carrefours (2,4 = entre la 3e et la 4e colonne).
    const ci = batiment.x / L + centre;
    const cj = batiment.z / L + centre;
    // La rue devant la façade : côté nord ou sud → une rue est-ouest ; côté est ou ouest → nord-sud.
    // On garde son carrefour de départ (le plus à l'ouest, ou le plus au nord).
    const estOuest = f.dz !== 0;
    const i = estOuest ? Math.floor(ci) : (f.dx > 0 ? Math.ceil(ci) : Math.floor(ci));
    const j = estOuest ? (f.dz > 0 ? Math.ceil(cj) : Math.floor(cj)) : Math.floor(cj);
    if (i < 0 || j < 0 || i >= n || j >= n) continue;
    const depart = noeudEn(ville, i, j);
    const rue = depart.rues[estOuest ? 'est' : 'sud'];
    if (rue === null) continue; // le long du bord de la ville, il n'y a pas de rue au-delà

    const position = estOuest ? batiment.x - depart.x : batiment.z - depart.z;
    if (position < marge || position > L - marge) continue;
    adresses.push({
      batiment,
      rue,
      position,
      x: estOuest ? batiment.x : depart.x,
      z: estOuest ? depart.z : batiment.z,
      face: batiment.direction,
    });
  }
  return adresses;
}

/**
 * Les deux dépôts, aux bords opposés de la ville : parmi les bâtiments du cadre ouest
 * (façade vers l'est) et du cadre est (façade vers l'ouest), ceux qui sont le plus près
 * du milieu de leur bord.
 * @returns {Object[]}  deux adresses : ouest puis est
 */
export function choisirDepots(ville, adresses) {
  const bord = ville.dimensions.bordRoutes;
  const auMilieu = (a, b) => Math.abs(a.z) - Math.abs(b.z);
  const ouest = adresses.filter((a) => a.face === 'est' && a.batiment.x < -bord).sort(auMilieu)[0];
  const est = adresses.filter((a) => a.face === 'ouest' && a.batiment.x > bord).sort(auMilieu)[0];
  return [ouest, est];
}

/**
 * Le point au milieu du trottoir, devant la façade : pour la colonne de lumière et la camionnette.
 * @returns {{ x: number, z: number }}
 */
export function devantLaPorte(ville, adresse) {
  const f = DIRECTIONS[adresse.face]; // de la façade vers la rue
  const recul = ville.dimensions.largeurRoute / 2 + CONFIG.VILLE.largeurTrottoir / 2; // m depuis l'axe de la rue
  return { x: adresse.x - f.dx * recul, z: adresse.z - f.dz * recul };
}
