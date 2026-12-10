// =========================================================
// missions.js — dépôts, sacoche, livraisons et score (F-030 à F-034, F-050).
//
// Deux dépôts aux bords opposés de la ville, une camionnette garée devant chacun,
// sous une colonne de lumière cyan. En passant devant un dépôt, la sacoche se remplit
// jusqu'à 3 colis, chacun pour une adresse différente tirée au hasard parmi les
// bâtiments. Chaque case de la sacoche a sa couleur et son symbole (jaune ●,
// orange ▲, vert-jaune ■), repris par la colonne au-dessus de son adresse.
// En passant devant l'adresse d'un colis, il est livré : +100 points, sa case se vide
// et sa colonne s'éteint. Il n'y a pas de plafond : on livre jusqu'à minuit (F-034).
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
 * @returns {{ mettreAJour: (situation: Object|null, x: number, z: number) => void,
 *             sacoche: () => (Object|null)[], score: () => number, livres: () => number,
 *             depots: () => Object[] }}
 */
export function creerMissions(scene, ville, placements, modeles, hasard = Math.random) {
  const adresses = listerAdresses(ville, placements);
  const depots = choisirDepots(ville, adresses);
  for (const depot of depots) installerDepot(scene, ville, depot, modeles);

  const etat = {
    sacoche: CONFIG.COULEURS.colis.map(() => null), // une case par couleur : { adresse } ou null si vide
    colonnes: CONFIG.COULEURS.colis.map((couleur, k) => creerColonne(couleur, CONFIG.SYMBOLES.colis[k])),
    score: 0,   // points
    livres: 0,  // colis livrés depuis le début de la partie
  };
  etat.colonnes.forEach((colonne) => scene.add(colonne));

  return {
    /**
     * À appeler à chaque image, après avoir avancé le scooter (et jamais après minuit).
     * @param {Object|null} situation  ce que renvoie joueur.situation() (null dans un carrefour)
     * @param {number} x, z  position du scooter (m), pour tirer des adresses assez loin de lui
     */
    mettreAJour(situation, x, z) {
      if (!situation) return;
      livrer(etat, situation);
      if (depots.some((depot) => passeDevant(situation, depot))) {
        remplir(etat, ville, adresses, depots, x, z, hasard);
      }
    },
    sacoche: () => etat.sacoche,
    score: () => etat.score,
    livres: () => etat.livres,
    /** Les adresses des deux dépôts (pour le guidage quand la sacoche est vide). */
    depots: () => depots,
  };
}

/**
 * Livre chaque colis dont le scooter passe devant l'adresse. Sa case est vidée aussitôt :
 * un colis ne peut donc rapporter qu'une fois (F-032).
 */
function livrer(etat, situation) {
  etat.sacoche.forEach((colis, k) => {
    if (!colis || !passeDevant(situation, colis.adresse)) return;
    etat.sacoche[k] = null;
    etat.colonnes[k].visible = false;
    etat.score += CONFIG.SCORE.livraison;
    etat.livres += 1;
  });
}

/** Au dépôt : chaque case vide reçoit une nouvelle adresse, et sa colonne s'y allume (F-031). */
function remplir(etat, ville, adresses, depots, x, z, hasard) {
  etat.sacoche.forEach((colis, k) => {
    if (colis) return; // case déjà pleine : une sacoche à moitié pleine se complète
    const adresse = tirerAdresse(adresses, depots, etat.sacoche, x, z, hasard);
    etat.sacoche[k] = { adresse };
    const porte = devantLaPorte(ville, adresse);
    etat.colonnes[k].position.set(porte.x, 0, porte.z);
    etat.colonnes[k].visible = true;
  });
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
