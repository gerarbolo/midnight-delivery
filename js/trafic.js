// =========================================================
// trafic.js — les voitures qui circulent dans la ville (F-040, F-043).
//
// Comme le scooter, les voitures roulent sur le graphe des rues (ville.js), mais
// toujours sur la voie de DROITE de leur sens : dans la rue du joueur, celles qui vont
// dans son sens sont à sa droite, celles d'en face à sa gauche. Le milieu reste aux plots.
// À chaque carrefour, une voiture choisit sa sortie au hasard (jamais de demi-tour).
//
// Pour qu'aucune voiture n'en traverse une autre :
//   - dans une rue, chacune règle sa vitesse sur la place libre devant elle (jusqu'à la
//     voiture de devant, ou jusqu'au scooter s'il roule devant elle dans sa voie) ;
//   - un carrefour n'accueille qu'une voiture à la fois : les autres attendent au bord.
// Les voitures sont créées une fois pour toutes. Celle qui s'éloigne trop du joueur est
// replacée ailleurs, toujours cachée par le brouillard : on ne la voit ni disparaître ni apparaître.
// Les phares et feux arrière sont les pièces lumineuses des modèles (CONFIG.MODELES).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { creerExemplaires, garderExemplaires } from './chargement.js';
import { DIRECTIONS } from './ville.js';
import { angleDe, choisirSortie, commencerVirage, placerDansVirage } from './virages.js';

// La direction de b vers a pour une rue tracée de a vers b (les rues vont vers l'est ou le sud).
const INVERSE = { est: 'ouest', sud: 'nord' };

/**
 * Crée les voitures et les pièces qui les dessinent. Elles se placent à la première image.
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @param {Object} modeles  ce que renvoie chargerModeles()
 * @param {() => number} [hasard]  tirage entre 0 et 1 (Math.random : un trafic différent à chaque partie)
 * @returns {{ avancer: (delta: number, scooter: THREE.Object3D) => void,
 *             dessiner: (camera: THREE.Camera) => void, voitures: () => Object[] }}
 */
export function creerTrafic(scene, ville, modeles, hasard = Math.random) {
  const T = CONFIG.TRAFIC;
  const monde = {
    ville,
    hasard,
    voitures: creerVoitures(modeles, hasard),
    occupes: new Map(),                               // numéro du carrefour → la voiture qui y passe
    demiRoute: ville.dimensions.largeurRoute / 2,     // m du centre au bord d'un carrefour
    ecart: ((CONFIG.VILLE.voies - 1) / 2) * CONFIG.VILLE.largeurVoie, // m : la voie de droite
    scooter: null,                                    // l'objet du joueur, donné à chaque image
    demiScooter: modeles.scooter.taille.clone().multiplyScalar(0.5), // m : demi-largeur (x), demi-longueur (z)
  };
  let premiereImage = true;
  // Pour chaque modèle : 2 dessins (corps et lumières) pour toutes ses voitures.
  const dessins = T.modeles.map((nom) => ({
    nom,
    exemplaires: creerExemplaires(scene, modeles[nom], monde.voitures.filter((v) => v.nom === nom).length),
  }));

  return {
    /**
     * À chaque image, après le scooter.
     * @param {THREE.Object3D} scooter  l'objet du joueur : les voitures freinent derrière lui,
     *   et celles trop loin de lui sont replacées
     */
    avancer(delta, scooter) {
      monde.scooter = scooter;
      const { x, z } = scooter.position;
      // À la toute première image, l'écran n'a encore rien montré : les voitures peuvent être
      // posées près du joueur. Ensuite, seulement dans le brouillard.
      const distanceMin = premiereImage ? T.distanceDepartMin : CONFIG.BROUILLARD.fin + T.margeBrouillard;
      premiereImage = false;
      for (const voiture of monde.voitures) {
        if (!voiture.noeud || loinDuJoueur(voiture, x, z)) replacer(voiture, monde, x, z, distanceMin);
        if (voiture.noeud) avancerVoiture(voiture, monde, delta);
      }
    },
    /** Après la caméra : envoie à l'écran les voitures qu'elle peut voir. */
    dessiner: (camera) => dessinerVoitures(dessins, monde.voitures, camera),
    /** Les voitures (position dans voiture.repere, taille) : pour les chocs (chocs.js). */
    voitures: () => monde.voitures,
  };
}

/** Les voitures, pas encore placées : les modèles de TRAFIC.modeles à tour de rôle. */
function creerVoitures(modeles, hasard) {
  const T = CONFIG.TRAFIC;
  const voitures = [];
  for (let k = 0; k < T.nombreVoitures; k++) {
    const nom = T.modeles[k % T.modeles.length];
    voitures.push({
      nom,
      demiLongueur: modeles[nom].taille.z / 2,        // m du centre à l'avant (le modèle regarde vers +z)
      demiLargeur: modeles[nom].taille.x / 2,         // m du centre au côté
      vitesseMax: T.vitesse * (1 + T.ecartVitesse * (2 * hasard() - 1)), // m/s
      vitesse: 0,                                     // m/s
      noeud: null,                                    // le carrefour quitté (null : pas encore placée)
      direction: null,
      distance: 0,                                    // m depuis ce carrefour
      sortie: null,                                   // tirée en entrant dans la rue
      virage: null,                                   // le virage en cours, ou null en ligne droite
      reserve: null,                                  // le carrefour où elle a le droit d'entrer
      repere: new THREE.Object3D(),                   // sa position et son orientation dans la ville
    });
  }
  return voitures;
}

// ---------------------------------------------------------
// 1. Rouler
// ---------------------------------------------------------

/** Règle la vitesse sur la place libre devant, avance, et libère le carrefour une fois sortie. */
function avancerVoiture(voiture, monde, delta) {
  const T = CONFIG.TRAFIC;
  // Plus la place devant est petite, plus on roule lentement : on s'arrête à distanceSecurite
  // de l'obstacle. Dans un virage, la place a été vérifiée avant d'entrer dans le carrefour :
  // seul le scooter, qui ne demande rien, peut s'y trouver devant la voiture.
  const place = voiture.virage ? placeJusquAuScooter(voiture, monde) : placeDevant(voiture, monde);
  const cible = Math.min(voiture.vitesseMax, Math.max(0, place - T.distanceSecurite) / T.tempsSuivi);
  // On freine tout de suite (jamais de choc), mais on accélère progressivement.
  voiture.vitesse = Math.min(cible, voiture.vitesse + T.acceleration * delta);

  let reste = voiture.vitesse * delta; // m
  while (reste > 0) {
    reste = voiture.virage ? avancerDansVirage(voiture, monde, reste) : avancerEnLigneDroite(voiture, monde, reste);
  }
  placerVoiture(voiture, monde);

  // Sortie du carrefour : l'arrière de la voiture a passé son bord.
  const r = voiture.reserve;
  if (r && !voiture.virage && voiture.noeud === r && voiture.distance - voiture.demiLongueur >= monde.demiRoute) {
    monde.occupes.delete(r.id);
    voiture.reserve = null;
  }
}

/**
 * La place libre devant l'avant de la voiture, en m : jusqu'à l'arrière de la voiture de
 * devant (même rue, même sens), ou jusqu'au bord du carrefour si elle n'a pas le droit d'y entrer.
 */
function placeDevant(voiture, monde) {
  const placeVoiture = placeJusquALaVoitureDevant(voiture, monde);
  // Seule la première voiture de la file demande le carrefour : si la deuxième le réservait,
  // elle attendrait que la première avance, et la première attendrait le carrefour (blocage).
  if (placeVoiture === Infinity) demanderSiProche(voiture, monde);
  const place = Math.min(placeVoiture, placeJusquAuScooter(voiture, monde));
  if (voiture.reserve === carrefourSuivant(voiture, monde)) return place;
  return Math.min(place, bordDevant(voiture, monde));
}

/**
 * La place jusqu'à l'arrière du scooter s'il roule devant la voiture, dans sa voie et dans son
 * sens (Infinity sinon) : une voiture ne percute jamais le joueur par derrière.
 */
function placeJusquAuScooter(voiture, monde) {
  const { position, rotation } = monde.scooter;
  const angle = voiture.repere.rotation.y;
  const dx = position.x - voiture.repere.position.x;
  const dz = position.z - voiture.repere.position.z;
  const avant = dx * Math.sin(angle) + dz * Math.cos(angle); // m devant la voiture
  const cote = dx * Math.cos(angle) - dz * Math.sin(angle);  // m sur le côté
  const memeSens = Math.cos(rotation.y - angle) > 0.5;        // moins de 60° d'écart entre les deux
  const dansSaVoie = Math.abs(cote) < voiture.demiLargeur + monde.demiScooter.x;
  if (!memeSens || !dansSaVoie || avant <= 0) return Infinity;
  return avant - voiture.demiLongueur - monde.demiScooter.z;
}

/** La place jusqu'à l'arrière de la voiture de devant, dans la même rue et le même sens (Infinity s'il n'y en a pas). */
function placeJusquALaVoitureDevant(voiture, monde) {
  const avant = voiture.distance + voiture.demiLongueur;
  let place = Infinity;
  for (const autre of monde.voitures) {
    if (autre === voiture || autre.virage || autre.noeud !== voiture.noeud || autre.direction !== voiture.direction) continue;
    if (autre.distance > voiture.distance) place = Math.min(place, autre.distance - autre.demiLongueur - avant);
  }
  return place;
}

/** La distance entre l'avant de la voiture et le bord du carrefour suivant, en m. */
function bordDevant(voiture, monde) {
  return CONFIG.VILLE.longueurRue - monde.demiRoute - (voiture.distance + voiture.demiLongueur);
}

/** Près du carrefour suivant, la voiture demande à y entrer (une fois acceptée, elle ne s'arrête plus). */
function demanderSiProche(voiture, monde) {
  const carrefour = carrefourSuivant(voiture, monde);
  if (voiture.reserve === carrefour || bordDevant(voiture, monde) > CONFIG.TRAFIC.distanceDemande) return;
  demanderCarrefour(voiture, carrefour, monde);
}

/**
 * La voiture peut entrer dans le carrefour s'il est libre et s'il reste de la place au début
 * de la rue de sortie : une fois entrée, elle pourra toujours en ressortir (pas de blocage).
 */
function demanderCarrefour(voiture, carrefour, monde) {
  if (monde.occupes.has(carrefour.id)) return;
  for (const autre of monde.voitures) {
    const dansLaSortie = !autre.virage && autre.noeud === carrefour && autre.direction === voiture.sortie.direction;
    if (dansLaSortie && autre.distance - autre.demiLongueur < CONFIG.TRAFIC.placeSortie) return;
  }
  monde.occupes.set(carrefour.id, voiture);
  voiture.reserve = carrefour;
}

/**
 * Avance en ligne droite jusqu'au début du virage (ou jusqu'au centre du carrefour pour tout droit).
 * @returns {number}  m qui restent à parcourir après la fin de la ligne droite (0 si on n'y est pas)
 */
function avancerEnLigneDroite(voiture, monde, reste) {
  const L = CONFIG.VILLE.longueurRue;
  const tourne = voiture.sortie.sorte !== 'toutDroit';
  const fin = tourne ? L - CONFIG.JOUEUR.rayonVirage : L; // même trajectoire que le scooter
  voiture.distance += reste;
  if (voiture.distance < fin) return 0;

  const surplus = voiture.distance - fin;
  const carrefour = carrefourSuivant(voiture, monde);
  if (tourne) {
    voiture.virage = commencerVirage(carrefour, voiture.direction, voiture.sortie, monde.ecart);
  } else {
    voiture.noeud = carrefour;
    voiture.distance = 0;
    entrerDansLaRue(voiture, monde);
  }
  return surplus;
}

/**
 * Avance dans le virage ; à la fin, la voiture entre dans la rue de sortie.
 * @returns {number}  m qui restent à parcourir après la fin du virage (0 si on n'y est pas)
 */
function avancerDansVirage(voiture, monde, reste) {
  const virage = voiture.virage;
  virage.parcouru += reste;
  if (virage.parcouru < virage.longueur) return 0;

  const surplus = virage.parcouru - virage.longueur;
  voiture.noeud = virage.carrefour;
  voiture.direction = virage.sortie.direction;
  voiture.distance = CONFIG.JOUEUR.rayonVirage; // le virage finit à R m du centre du carrefour
  voiture.virage = null;
  entrerDansLaRue(voiture, monde);
  return surplus;
}

/** En entrant dans une rue, la voiture tire au hasard ce qu'elle fera au bout : gauche, droite ou tout droit. */
function entrerDansLaRue(voiture, monde) {
  const carrefour = carrefourSuivant(voiture, monde);
  // choisirSortie() (virages.js) donne la sortie de chaque voie ; on écarte les demi-tours.
  // Au bord de la ville, deux voies peuvent mener tout droit : c'est alors un peu plus probable.
  const possibles = [-1, 0, 1]
    .map((voie) => choisirSortie(carrefour, voiture.direction, voie))
    .filter((sortie) => sortie.sorte !== 'demiTour');
  voiture.sortie = possibles[Math.floor(monde.hasard() * possibles.length)];
}

/** Le carrefour au bout de la rue où roule la voiture. */
function carrefourSuivant(voiture, monde) {
  return monde.ville.graphe.noeuds[voiture.noeud.voisins[voiture.direction]];
}

/** Met à jour voiture.repere : sur la voie de droite, ou sur l'arc du virage. */
function placerVoiture(voiture, monde) {
  const repere = voiture.repere;
  if (voiture.virage) {
    placerDansVirage(repere, voiture.virage, monde.ecart);
    repere.rotation.z = 0; // une voiture ne penche pas comme le scooter
  } else {
    const d = DIRECTIONS[voiture.direction];
    // La droite de la voiture : sa direction tournée d'un quart de tour (comme pour le scooter).
    repere.position.set(
      voiture.noeud.x + d.dx * voiture.distance - d.dz * monde.ecart,
      0,
      voiture.noeud.z + d.dz * voiture.distance + d.dx * monde.ecart,
    );
    repere.rotation.set(0, angleDe(voiture.direction), 0);
  }
  repere.updateMatrix();
}

// ---------------------------------------------------------
// 2. Replacer les voitures autour du joueur
// ---------------------------------------------------------

/** Vrai si la voiture est trop loin du joueur et peut être replacée (pas au milieu d'un carrefour). */
function loinDuJoueur(voiture, x, z) {
  if (voiture.virage || voiture.reserve) return false;
  const p = voiture.repere.position;
  return Math.hypot(p.x - x, p.z - z) > CONFIG.TRAFIC.rayonRecyclage;
}

/**
 * Pose la voiture sur la voie de droite d'une rue tirée au hasard, entre `distanceMin` et
 * rayonRecyclage du joueur, loin des autres voitures. Si aucune place ne convient après
 * quelques essais, la voiture reste où elle est (on réessaiera à l'image suivante).
 */
function replacer(voiture, monde, x, z, distanceMin) {
  const { rues, noeuds } = monde.ville.graphe;
  const T = CONFIG.TRAFIC;
  for (let essai = 0; essai < 30; essai++) {
    const rue = rues[Math.floor(monde.hasard() * rues.length)];
    const dansLeSens = monde.hasard() < 0.5;
    const noeud = noeuds[dansLeSens ? rue.a : rue.b];
    const direction = dansLeSens ? rue.direction : INVERSE[rue.direction];
    // Entre 15 et 35 m du carrefour : loin des virages, et avant la zone d'attente du carrefour.
    const distance = 15 + 20 * monde.hasard();

    const d = DIRECTIONS[direction];
    const px = noeud.x + d.dx * distance - d.dz * monde.ecart;
    const pz = noeud.z + d.dz * distance + d.dx * monde.ecart;
    const eloignement = Math.hypot(px - x, pz - z);
    if (eloignement < distanceMin || eloignement > T.rayonRecyclage - 5) continue;
    const prise = monde.voitures.some((autre) => autre !== voiture && !autre.virage
      && autre.noeud === noeud && autre.direction === direction && Math.abs(autre.distance - distance) < 12);
    if (prise) continue;

    Object.assign(voiture, { noeud, direction, distance, virage: null, vitesse: voiture.vitesseMax });
    entrerDansLaRue(voiture, monde);
    placerVoiture(voiture, monde);
    return;
  }
}

// ---------------------------------------------------------
// 3. Dessin
// ---------------------------------------------------------

/**
 * Ne garde que les voitures plus proches de la caméra que la fin du brouillard (piège P-12) ;
 * la vue de dessus (sans perspective) les garde toutes.
 */
function dessinerVoitures(dessins, voitures, camera) {
  const distanceMax = camera.isOrthographicCamera ? Infinity : CONFIG.BROUILLARD.fin;
  for (const { nom, exemplaires } of dessins) {
    let visibles = 0;
    for (const voiture of voitures) {
      if (voiture.nom !== nom || !voiture.noeud) continue;
      if (camera.position.distanceTo(voiture.repere.position) - voiture.demiLongueur > distanceMax) continue;
      exemplaires.corps.setMatrixAt(visibles, voiture.repere.matrix);
      visibles++;
    }
    garderExemplaires(exemplaires, visibles);
  }
}
