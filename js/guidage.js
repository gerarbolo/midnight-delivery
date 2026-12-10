// =========================================================
// guidage.js — trouver son chemin (F-064, F-066).
//
// La destination : celle que le joueur a touchée sur la mini-carte (F-036), jusqu'à sa livraison ;
// sinon, parmi les colis de la sacoche (ou les dépôts si elle est vide), celui qu'on atteint
// par le plus court trajet EN SUIVANT LES RUES.
// Le trajet n'utilise que ce que le scooter sait faire : à chaque carrefour, les trois
// choix du clignotant (choisirSortie de virages.js : gauche, tout droit, droite, ou demi-tour au
// bord de la ville). On le cherche « en largeur » : d'abord toutes les rues à 1 carrefour,
// puis à 2, etc. La première fois qu'on atteint une rue, c'est par le plus court chemin.
// Ce qui sert au joueur : la sortie à prendre au prochain carrefour. Elle est montrée par
//   - une flèche cyan au-dessus du scooter, qui pointe vers la rue à prendre ;
//   - le bouton ↰ ou ↱ à prendre, cerclé de jaune (interface.js).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { angleDe, choisirSortie } from './virages.js';
import { rattrapage } from './camera.js';

const CHOIX = [-1, 0, 1]; // tourner à gauche, tout droit, tourner à droite

/**
 * @param {{ graphe: Object }} ville  ce que renvoie creerVille()
 * @param {Object} joueur  ce que renvoie creerJoueur() (objet, cap(), sortie())
 * @param {Object} missions  ce que renvoie creerMissions() (sacoche(), depots())
 * @returns {{ mettreAJour: (delta: number) => Object, choisir: (adresse: Object) => void }}
 */
export function creerGuidage(scene, ville, joueur, missions) {
  const fleche = creerFleche();
  scene.add(fleche.racine);
  let destination = null;  // l'adresse visée
  let choix = null;        // l'adresse touchée sur la mini-carte (null : la plus proche)
  let conseil = null;      // ce que montrent les boutons ↰ ↱ (le dernier calculé hors d'un virage)
  let angleVise = joueur.objet.rotation.y; // radians : où la flèche doit pointer
  let angleFleche = angleVise;              // où elle pointe, en rattrapant angleVise en douceur

  return {
    /**
     * À chaque image, après les livraisons (la sacoche est à jour).
     * @returns {{ sorties: string[]|null, conseillee: string|null, choisie: string|null, cible: Object|null, destination: number }}
     *   sorties : ce que donne chaque choix (gauche, tout droit, droite) au prochain carrefour (null dans un virage) ;
     *   conseillee : la sortie qui mène à la destination (null si elle est dans cette rue, devant) ;
     *   choisie : la sortie fixée au point de virage (null avant) ; cible : l'adresse visée (pour la mini-carte) ;
     *   destination : sa case dans la sacoche (-1 : un dépôt)
     */
    mettreAJour(delta) {
      const cap = joueur.cap();
      const cibles = ciblesDe(missions);
      if (!cibles.includes(choix)) choix = null; // livré (ou dépôt atteint) : retour à la plus proche
      if (cap) { // dans un virage, on garde le conseil de la rue précédente
        const plan = planifier(ville, cap, choix ? [choix] : cibles, destination);
        destination = plan.cible;
        conseil = plan;
        angleVise = angleDe(plan.sortie ? plan.sortie.direction : cap.direction);
      }
      angleFleche += ecartAngle(angleVise, angleFleche) * rattrapage(delta, CONFIG.GUIDAGE.amorti);
      placerFleche(fleche, joueur.objet, angleFleche);
      return {
        sorties: cap ? conseil.sorties : null,
        conseillee: conseil.sortie?.sorte ?? null,
        choisie: joueur.sortie(),
        cible: destination,
        destination: missions.sacoche().findIndex((colis) => colis?.adresse === destination),
      };
    },
    /**
     * Le joueur a touché une adresse sur la mini-carte : elle devient la destination tout de suite
     * (la flèche suit dès la prochaine ligne droite). Sans effet si ce n'est pas une destination
     * possible : un dépôt quand la sacoche contient des colis.
     */
    choisir(adresse) {
      if (!ciblesDe(missions).includes(adresse)) return;
      choix = adresse;
      destination = adresse;
    },
  };
}

/** Les destinations possibles : les adresses des colis de la sacoche, ou les dépôts si elle est vide. */
function ciblesDe(missions) {
  const sacoche = missions.sacoche().filter(Boolean).map((colis) => colis.adresse);
  return sacoche.length > 0 ? sacoche : missions.depots();
}

// ---------------------------------------------------------
// 1. Le plus court chemin
// ---------------------------------------------------------

/**
 * Choisit la destination et la sortie à prendre au prochain carrefour.
 * @param {{ noeud: Object, direction: string, distance: number }} cap  ce que renvoie joueur.cap()
 * @param {Object[]} cibles  les adresses possibles (colis de la sacoche, ou dépôts)
 * @param {Object|null} actuelle  la destination de l'image précédente : on la garde si une autre
 *   n'est pas plus proche d'au moins GUIDAGE.margeDestination (sinon la flèche hésiterait entre deux)
 * @returns {{ cible: Object, sortie: Object|null, sorties: string[] }}
 */
function planifier(ville, cap, cibles, actuelle) {
  const { graphe } = ville;
  const carrefour = graphe.noeuds[cap.noeud.voisins[cap.direction]]; // le prochain carrefour
  const rues = cheminsDepuis(graphe, carrefour, cap.direction);
  const L = CONFIG.VILLE.longueurRue;

  let meilleur = null;
  for (const cible of cibles) {
    const trajet = trajetVers(graphe, cap, rues, cible, L);
    if (cible === actuelle) trajet.longueur -= CONFIG.GUIDAGE.margeDestination;
    if (!meilleur || trajet.longueur < meilleur.longueur) meilleur = { cible, ...trajet };
  }
  return {
    cible: meilleur.cible,
    sortie: meilleur.sortie,
    sorties: CHOIX.map((choix) => choisirSortie(carrefour, cap.direction, choix).sorte),
  };
}

/**
 * Le trajet jusqu'à une adresse : sa longueur (m) et la sortie à prendre au prochain carrefour
 * (null si l'adresse est devant, dans la rue où l'on roule : il suffit de continuer).
 */
function trajetVers(graphe, cap, rues, adresse, L) {
  const rue = graphe.rues[adresse.rue];
  // Dans la rue où l'on roule ? « devant » = position plus loin dans le sens de la marche.
  if (rue.id === cap.noeud.rues[cap.direction]) {
    const depuisLeNoeud = cap.noeud.id === rue.a ? adresse.position : L - adresse.position;
    if (depuisLeNoeud >= cap.distance) return { longueur: depuisLeNoeud - cap.distance, sortie: null };
  }
  // Sinon : la fin de cette rue, les rues entières jusqu'à celle de l'adresse, puis jusqu'à la porte.
  let meilleur = { longueur: Infinity, sortie: null };
  for (const entree of rues.get(rue.id) ?? []) {
    const jusquALaPorte = entree.depuis.id === rue.a ? adresse.position : L - adresse.position;
    const longueur = (L - cap.distance) + entree.rang * L + jusquALaPorte;
    if (longueur < meilleur.longueur) meilleur = { longueur, sortie: entree.premiere };
  }
  return meilleur;
}

/**
 * Parcours « en largeur » depuis le prochain carrefour : pour chaque rue, comment on y entre
 * au plus court, par chacun de ses deux bouts.
 * @returns {Map<number, { depuis: Object, rang: number, premiere: Object }[]>}  numéro de rue →
 *   entrées : le carrefour par lequel on y entre, le nombre de rues entières parcourues avant,
 *   et la sortie prise au prochain carrefour pour suivre ce chemin
 */
function cheminsDepuis(graphe, carrefour, direction) {
  const rues = new Map();
  const vus = new Set(); // « carrefour-direction » déjà atteints
  const file = [];
  // Un « pas » : on quitte le carrefour `noeud` dans la direction `dir`, donc on entre dans sa rue.
  const ajouter = (noeud, dir, rang, premiere) => {
    const cle = `${noeud.id}-${dir}`;
    if (vus.has(cle)) return;
    vus.add(cle);
    const rue = noeud.rues[dir];
    if (!rues.has(rue)) rues.set(rue, []);
    rues.get(rue).push({ depuis: noeud, rang, premiere });
    file.push({ noeud, dir, rang, premiere });
  };
  for (const choix of CHOIX) {
    const sortie = choisirSortie(carrefour, direction, choix);
    ajouter(carrefour, sortie.direction, 0, sortie);
  }
  // La file grandit pendant qu'on la parcourt : chaque pas ajoute ceux du carrefour suivant.
  for (let k = 0; k < file.length; k++) {
    const { noeud, dir, rang, premiere } = file[k];
    const suivant = graphe.noeuds[noeud.voisins[dir]];
    for (const choix of CHOIX) ajouter(suivant, choisirSortie(suivant, dir, choix).direction, rang + 1, premiere);
  }
  return rues;
}

// ---------------------------------------------------------
// 2. La flèche au-dessus du scooter
// ---------------------------------------------------------

/**
 * Une flèche plate, cyan, en trois étages :
 *   racine : au-dessus du scooter, tournée comme lui ;
 *   inclinaison : relevée vers la caméra (sinon, vue de derrière et presque à plat, elle disparaît) ;
 *   forme : la flèche elle-même, qui tourne dans son plan pour pointer vers la rue à prendre.
 */
function creerFleche() {
  const G = CONFIG.GUIDAGE;
  const l = G.longueurFleche;
  // Le contour, à plat, pointe vers +y : une tige puis une tête en triangle.
  const contour = new THREE.Shape([
    [-0.14, -0.5], [0.14, -0.5], [0.14, 0], [0.36, 0], [0, 0.5], [-0.36, 0], [-0.14, 0],
  ].map(([x, y]) => new THREE.Vector2(x * l, y * l)));
  const geometrie = new THREE.ShapeGeometry(contour);
  geometrie.rotateX(Math.PI / 2); // couchée : la pointe vers +z, comme l'avant des modèles
  // depthTest: false et renderOrder : dessinée en dernier, par-dessus tout, pour que la tête
  // du livreur ne la coupe jamais (rien d'autre ne passe entre la caméra et elle).
  const materiau = new THREE.MeshBasicMaterial({ color: CONFIG.COULEURS.joueur, side: THREE.DoubleSide, depthTest: false });

  const racine = new THREE.Object3D();
  const inclinaison = new THREE.Object3D();
  inclinaison.rotation.x = -G.inclinaison; // la pointe (+z) monte
  const forme = new THREE.Mesh(geometrie, materiau);
  forme.name = 'flèche de guidage';
  forme.renderOrder = 1;
  racine.add(inclinaison);
  inclinaison.add(forme);
  return { racine, forme };
}

/** Pose la flèche au-dessus et devant le scooter, pointée vers l'angle (radians) de la rue visée. */
function placerFleche(fleche, scooter, angle) {
  const G = CONFIG.GUIDAGE;
  const cap = scooter.rotation.y;
  fleche.racine.position.set(
    scooter.position.x + Math.sin(cap) * G.avanceFleche,
    G.hauteurFleche,
    scooter.position.z + Math.cos(cap) * G.avanceFleche,
  );
  fleche.racine.rotation.y = cap;
  fleche.forme.rotation.y = angle - cap; // dans le plan de la flèche : l'écart avec le scooter
}

/** L'écart entre deux angles, ramené entre -π et +π (pour tourner par le chemin le plus court). */
function ecartAngle(vise, actuel) {
  return Math.atan2(Math.sin(vise - actuel), Math.cos(vise - actuel));
}
