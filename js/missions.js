// =========================================================
// missions.js — les dépôts et la sacoche (F-030, F-031, F-033).
//
// Deux dépôts aux bords opposés de la ville, une camionnette garée devant chacun,
// sous une colonne de lumière cyan. En passant devant un dépôt, la sacoche se remplit
// jusqu'à 3 colis, chacun pour une adresse différente tirée au hasard parmi les
// bâtiments. Chaque case de la sacoche a sa couleur et son symbole (jaune ●,
// orange ▲, vert-jaune ■), repris par la colonne au-dessus de son adresse.
// La livraison arrive en M3.2.
// =========================================================

import { CONFIG } from './config.js';
import { creerObjet } from './chargement.js';
import { angleDe } from './virages.js';
import { listerAdresses, choisirDepots, devantLaPorte } from './adresses.js';
import { creerColonne } from './colonnes.js';

/**
 * Installe les dépôts et prépare la sacoche, vide au départ.
 * @param {Object[]} placements  ce que renvoie creerBatiments()
 * @param {Object} modeles  ce que renvoie chargerModeles()
 * @param {() => number} [hasard]  tirage entre 0 et 1 (Math.random par défaut : d'autres adresses à chaque partie)
 * @returns {{ mettreAJour: (situation: Object|null, x: number, z: number) => void, sacoche: () => (Object|null)[] }}
 */
export function creerMissions(scene, ville, placements, modeles, hasard = Math.random) {
  const adresses = listerAdresses(ville, placements);
  const depots = choisirDepots(ville, adresses);
  for (const depot of depots) installerDepot(scene, ville, depot, modeles);

  // La sacoche : une case par couleur de colis, null si elle est vide.
  const sacoche = CONFIG.COULEURS.colis.map(() => null);
  const colonnes = CONFIG.COULEURS.colis.map((couleur, k) => {
    const colonne = creerColonne(couleur, CONFIG.SYMBOLES.colis[k]);
    scene.add(colonne);
    return colonne;
  });

  return {
    /**
     * À appeler à chaque image, après avoir avancé le scooter.
     * @param {Object|null} situation  ce que renvoie joueur.situation() (null dans un carrefour)
     * @param {number} x, z  position du scooter (m), pour tirer des adresses assez loin de lui
     */
    mettreAJour(situation, x, z) {
      if (!situation) return;
      if (!depots.some((depot) => passeDevant(situation, depot))) return;
      sacoche.forEach((colis, k) => {
        if (colis) return; // case déjà pleine : une sacoche à moitié pleine se complète (F-031)
        const adresse = tirerAdresse(adresses, depots, sacoche, x, z, hasard);
        sacoche[k] = { adresse };
        const porte = devantLaPorte(ville, adresse);
        colonnes[k].position.set(porte.x, 0, porte.z);
        colonnes[k].visible = true;
      });
    },
    /** Les cases de la sacoche : { adresse } ou null. */
    sacoche: () => sacoche,
  };
}

/** Vrai si le scooter roule dans la rue de l'adresse, à moins de rayonPassage du point devant la porte. */
export function passeDevant(situation, adresse) {
  return situation.rue === adresse.rue
    && Math.abs(situation.position - adresse.position) <= CONFIG.MISSIONS.rayonPassage;
}

/** Une camionnette garée sur le trottoir devant le dépôt, dans le sens de la rue, sous une colonne cyan. */
function installerDepot(scene, ville, depot, modeles) {
  const porte = devantLaPorte(ville, depot);
  const camionnette = creerObjet(modeles.camionnette);
  camionnette.position.set(porte.x, CONFIG.VILLE.hauteurTrottoir, porte.z);
  // Le long de la rue : une façade tournée vers l'est ou l'ouest donne sur une rue nord-sud.
  camionnette.rotation.y = angleDe(depot.face === 'est' || depot.face === 'ouest' ? 'nord' : 'est');
  scene.add(camionnette);

  const colonne = creerColonne(CONFIG.COULEURS.joueur, CONFIG.SYMBOLES.depot);
  colonne.position.set(porte.x, 0, porte.z);
  colonne.visible = true;
  scene.add(colonne);
}

/**
 * Tire une adresse au hasard : pas un dépôt, pas déjà dans la sacoche, et à plus de
 * distanceMinAdresse du scooter (sinon on livrerait en sortant du dépôt).
 */
function tirerAdresse(adresses, depots, sacoche, x, z, hasard) {
  const prises = new Set(sacoche.filter(Boolean).map((colis) => colis.adresse));
  const loin = CONFIG.MISSIONS.distanceMinAdresse;
  const possibles = adresses.filter((a) => !depots.includes(a) && !prises.has(a)
    && Math.hypot(a.x - x, a.z - z) > loin);
  return possibles[Math.floor(hasard() * possibles.length)];
}
