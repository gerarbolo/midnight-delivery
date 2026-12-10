// =========================================================
// joueur.js — le scooter du joueur et sa conduite sur rails (F-010 à F-015).
//
// Le scooter ne roule pas librement : il suit le graphe des rues (ville.js).
// En ligne droite, sa position est décrite par :
//   - le carrefour qu'il vient de quitter et la direction prise ;
//   - la distance parcourue depuis ce carrefour (m) ;
//   - sa voie : -1 à gauche, 0 au milieu, +1 à droite.
// Il avance tout seul. Le joueur change de voie (changerVoie) : le scooter glisse
// vers la nouvelle voie en 0,18 s, vite au début puis en ralentissant.
// La voie occupée en passant la ligne de verrou fixe la sortie du carrefour suivant ;
// le virage lui-même est calculé par virages.js.
// Frein tenu : la vitesse baisse vite jusqu'à vitesseFrein ; lâché, elle remonte plus doucement.
// =========================================================

import { CONFIG } from './config.js';
import { creerObjet } from './chargement.js';
import { DIRECTIONS, noeudEn } from './ville.js';
import { creerLivreur } from './livreur.js';
import { angleDe, choisirSortie, commencerVirage, placerDansVirage } from './virages.js';
import { creerRepereVerrou, distanceDuVerrou } from './verrou.js';

// Numéro de la voie la plus à droite (1 avec 3 voies) ; la plus à gauche est son opposé.
const VOIE_BORD = (CONFIG.VILLE.voies - 1) / 2;

/**
 * Crée le scooter et son livreur, et les pose au carrefour de départ.
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @param {Object} modeles  ce que renvoie chargerModeles()
 * @returns {{ objet: THREE.Group, avancer: (delta: number, freine: boolean) => void,
 *             changerVoie: (sens: number) => void, allerVoie: (voie: number) => void, sortie: () => string|null, vitesse: () => number,
 *             voie: () => number,
 *             situation: () => ({ rue: number, position: number }|null),
 *             cap: () => ({ noeud: Object, direction: string, distance: number }|null) }}
 */
export function creerJoueur(scene, ville, modeles) {
  const etat = etatDeDepart(ville);
  // Ce dont les fonctions de déplacement ont besoin, en plus de l'état.
  const monde = { ville, repere: creerRepereVerrou(scene, ville), distanceVerrou: distanceDuVerrou(ville) };

  const objet = creerObjet(modeles.scooter);
  objet.name = 'joueur';
  objet.add(creerLivreur());
  // D'abord tourner vers la direction (y), puis pencher autour de l'axe du scooter (z).
  objet.rotation.order = 'YXZ';
  scene.add(objet);
  entrerDansLaRue(etat, monde);
  placer(objet, etat);

  return {
    objet,
    /** @param {number} sens  -1 pour la voie de gauche, +1 pour celle de droite */
    changerVoie: (sens) => commencerGlissement(etat, etat.voie + sens),
    allerVoie: (voie) => commencerGlissement(etat, voie), // -1, 0 ou +1, même deux voies plus loin
    /**
     * @param {number} delta  durée de l'image en s
     * @param {boolean} freine  vrai si le joueur tient le frein
     */
    avancer(delta, freine) {
      etat.vitesse = changerDeVitesse(etat.vitesse, freine, delta);
      etat.avancement = Math.min(1, etat.avancement + delta / CONFIG.JOUEUR.dureeChangementVoie);
      etat.ecartVoies = etat.departGlissement + (etat.voie - etat.departGlissement) * ralentirEnFin(etat.avancement);

      // Le trajet de cette image peut enjamber plusieurs étapes (fin de ligne droite, puis début
      // du virage…) : chaque fonction avance jusqu'à la fin de son étape et rend ce qui reste à parcourir.
      let reste = etat.vitesse * delta; // m
      while (reste > 0) {
        reste = etat.virage ? avancerDansVirage(etat, monde, reste) : avancerEnLigneDroite(etat, monde, reste);
      }
      placer(objet, etat);
    },
    /** La sortie choisie au prochain carrefour ('gauche', 'toutDroit'…), ou null avant la ligne de verrou. */
    sortie: () => etat.sortie?.sorte ?? null,
    /** La vitesse du moment, en m/s. */
    vitesse: () => etat.vitesse,
    voie: () => etat.voie, // la voie visée (-1 gauche, 0 milieu, +1 droite), même en plein glissement
    /**
     * La rue où roule le scooter (son numéro) et sa position dans cette rue, en m depuis
     * son carrefour de départ (rue.a), quel que soit le sens. null dans un carrefour (virage).
     */
    situation: () => situationDansLaRue(etat, ville),
    /** Pour le guidage : le carrefour quitté, la direction prise, les m parcourus depuis ; null dans un virage. */
    cap: () => (etat.virage ? null : { noeud: etat.noeud, direction: etat.direction, distance: etat.distance }),
  };
}

/** Lance le glissement vers une voie (-1 gauche, 0 milieu, +1 droite ; au-delà, on s'arrête au bord). */
function commencerGlissement(etat, voulue) {
  if (etat.virage?.quartsDeTour === 2) return; // pendant un demi-tour, la trajectoire est fixée
  const nouvelle = Math.max(-VOIE_BORD, Math.min(VOIE_BORD, voulue));
  if (nouvelle === etat.voie) return; // déjà sur la voie du bord
  etat.departGlissement = etat.ecartVoies; // peut-être au milieu d'un glissement : on repart d'où l'on est
  etat.voie = nouvelle;
  etat.avancement = 0;
}

/** Voir situation() dans creerJoueur. */
function situationDansLaRue(etat, ville) {
  if (etat.virage) return null;
  const rue = ville.graphe.rues[etat.noeud.rues[etat.direction]];
  const position = etat.noeud.id === rue.a ? etat.distance : rue.longueur - etat.distance;
  return { rue: rue.id, position };
}

/** L'état du scooter au carrefour de départ (CONFIG.JOUEUR.depart), sur la voie du milieu. */
function etatDeDepart(ville) {
  const { i, j, direction } = CONFIG.JOUEUR.depart;
  return {
    noeud: noeudEn(ville, i, j), // le carrefour qu'on vient de quitter
    direction,                   // 'nord', 'est', 'sud' ou 'ouest'
    distance: 0,                 // m parcourus depuis ce carrefour
    vitesse: CONFIG.JOUEUR.vitesse, // m/s
    voie: 0,                     // voie visée : -1 gauche, 0 milieu, +1 droite
    // Le glissement d'une voie à l'autre :
    ecartVoies: 0,               // position de côté, comptée en voies (0,4 = presque à mi-chemin de la voie de droite)
    departGlissement: 0,         // ecartVoies au début du glissement
    avancement: 1,               // de 0 (début du glissement) à 1 (arrivé sur la voie)
    // Le carrefour suivant :
    sortie: null,                // fixée à la ligne de verrou (voir choisirSortie dans virages.js)
    virage: null,                // le virage en cours, ou null en ligne droite
  };
}

/** Le scooter vient d'entrer dans une rue : sa prochaine ligne de verrou s'allume. */
function entrerDansLaRue(etat, monde) {
  etat.sortie = null;
  monde.repere.montrer(etat.noeud, etat.direction);
}

/**
 * Avance en ligne droite. La ligne de verrou fixe la sortie ; au bout de la ligne droite,
 * on continue tout droit dans la rue suivante, ou on commence le virage.
 * @returns {number}  m qui restent à parcourir après la fin de la ligne droite (0 si on n'y est pas)
 */
function avancerEnLigneDroite(etat, monde, reste) {
  const avant = etat.distance;
  etat.distance += reste;
  if (avant < monde.distanceVerrou && etat.distance >= monde.distanceVerrou) {
    // La voie visée compte, même si le glissement n'est pas fini (F-013, cas limite).
    etat.sortie = choisirSortie(carrefourSuivant(etat, monde), etat.direction, etat.voie);
    monde.repere.cacher();
  }

  // Les virages commencent avant le centre du carrefour ; tout droit et demi-tour, au centre.
  const L = CONFIG.VILLE.longueurRue;
  const tourne = etat.sortie?.sorte === 'gauche' || etat.sortie?.sorte === 'droite';
  const finLigneDroite = tourne ? L - CONFIG.JOUEUR.rayonVirage : L;
  if (etat.distance < finLigneDroite) return 0;

  const surplus = etat.distance - finLigneDroite;
  const carrefour = carrefourSuivant(etat, monde);
  // Sans sortie (impossible en partant d'un carrefour), on va où mène la voie du milieu.
  const sortie = etat.sortie ?? choisirSortie(carrefour, etat.direction, 0);
  if (sortie.sorte === 'toutDroit') {
    etat.noeud = carrefour;
    etat.distance = 0;
    entrerDansLaRue(etat, monde);
  } else {
    etat.virage = commencerVirage(carrefour, etat.direction, sortie, etat.ecartVoies * CONFIG.VILLE.largeurVoie);
  }
  return surplus;
}

/**
 * Avance dans le virage ; à la fin, on entre dans la rue de sortie.
 * @returns {number}  m qui restent à parcourir après la fin du virage (0 si on n'y est pas)
 */
function avancerDansVirage(etat, monde, reste) {
  const virage = etat.virage;
  virage.parcouru += reste;
  if (virage.parcouru < virage.longueur) return 0;

  const surplus = virage.parcouru - virage.longueur;
  etat.noeud = virage.carrefour;
  etat.direction = virage.sortie.direction;
  if (virage.quartsDeTour === 2) {
    // Demi-tour : on repart du centre du carrefour, sur la voie où le demi-cercle mène.
    etat.distance = 0;
    etat.voie = virage.voieSortie;
    etat.ecartVoies = virage.voieSortie;
    etat.departGlissement = virage.voieSortie;
    etat.avancement = 1;
  } else {
    etat.distance = CONFIG.JOUEUR.rayonVirage; // le virage finit à R m du centre du carrefour
  }
  etat.virage = null;
  entrerDansLaRue(etat, monde);
  return surplus;
}

/** Le carrefour au bout de la rue où roule le scooter. */
function carrefourSuivant(etat, monde) {
  return monde.ville.graphe.noeuds[etat.noeud.voisins[etat.direction]];
}

/** Place et oriente le scooter d'après sa position sur le graphe. */
function placer(objet, etat) {
  const ecart = etat.ecartVoies * CONFIG.VILLE.largeurVoie; // m à droite du milieu de la route
  if (etat.virage) {
    placerDansVirage(objet, etat.virage, ecart);
    return;
  }
  const d = DIRECTIONS[etat.direction];
  // La droite du scooter : sa direction tournée d'un quart de tour (vers l'est quand il va au nord).
  const droiteX = -d.dz;
  const droiteZ = d.dx;
  objet.position.set(
    etat.noeud.x + d.dx * etat.distance + droiteX * ecart,
    0,
    etat.noeud.z + d.dz * etat.distance + droiteZ * ecart,
  );
  objet.rotation.y = angleDe(etat.direction); // le modèle regarde vers +z : on le tourne vers sa direction
  objet.rotation.z = 0;                       // droit, hors des virages
}

/**
 * La vitesse rejoint celle visée (vitesseFrein si le frein est tenu, sinon vitesse), en ligne
 * droite : `freinage` m/s perdus par seconde en freinant, `reprise` m/s regagnés par seconde ensuite.
 * @returns {number}  la nouvelle vitesse en m/s
 */
function changerDeVitesse(vitesse, freine, delta) {
  const J = CONFIG.JOUEUR;
  if (freine) return Math.max(J.vitesseFrein, vitesse - J.freinage * delta);
  return Math.min(J.vitesse, vitesse + J.reprise * delta);
}

/**
 * Courbe « ease-out » : rapide au début, douce à l'arrivée.
 * @param {number} t  de 0 à 1 (part du temps écoulé)
 * @returns {number}  de 0 à 1 (part du chemin parcouru) : à mi-temps, 87 % du chemin est fait
 */
function ralentirEnFin(t) {
  const reste = 1 - t;
  return 1 - reste * reste * reste;
}
