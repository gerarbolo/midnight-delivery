// =========================================================
// batiments.js — les bâtiments de la ville (F-020, F-024, F-025).
//
// 1. Placement : chaque pâté reçoit 4 rangées d'immeubles, une par côté,
//    façade vers la rue. Les rangées tournent « en moulinet » : chacune
//    possède un coin du pâté, si bien que deux immeubles ne se traversent
//    jamais aux angles. Le pâté du centre est une place avec le campanile.
//    Un cadre d'immeubles tournés vers la ville l'entoure.
//    Le hasard a une graine fixe : la ville est la même à chaque partie.
//
// 2. Dessin : les immeubles identiques sont dessinés en une fois
//    (InstancedMesh). À chaque image, on ne garde que ceux qui sont devant
//    la caméra et pas cachés par le brouillard : quelques dizaines sur ~450.
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { MATERIAUX } from './chargement.js';
import { DIRECTIONS, listerPates } from './ville.js';
import { reglerBrouillard } from './scene.js';

// Angle (autour de l'axe vertical) qui tourne la façade d'un modèle (+z) vers chaque direction.
const ANGLES = { nord: Math.PI, est: Math.PI / 2, sud: 0, ouest: -Math.PI / 2 };

/**
 * Place et dessine tous les bâtiments.
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @param {Object} modeles  ce que renvoie chargerModeles()
 * @returns {{ placements: Object[], mettreAJour: (camera: THREE.Camera) => void }}
 */
export function creerBatiments(scene, ville, modeles) {
  const placements = placerBatiments(ville, modeles);

  // Le campanile est à part : le brouillard ne le cache jamais tout à fait, il reste visible de partout (F-024).
  const campanile = placements.find((p) => p.nom === 'campanile');
  scene.add(creerCampanile(modeles.campanile, campanile));

  const groupes = creerGroupes(scene, modeles, placements.filter((p) => p !== campanile));
  return { placements, mettreAJour: (camera) => trierVisibles(groupes, camera) };
}

// ---------------------------------------------------------
// 1. Placement
// ---------------------------------------------------------

/**
 * Calcule la place de chaque bâtiment.
 * @returns {Object[]} { nom, x, z, direction, echelle } : position du centre au sol (m),
 *   direction où regarde la façade ('nord'…), facteur de taille
 */
function placerBatiments(ville, modeles) {
  const V = CONFIG.VILLE;
  const hasard = creerHasard(V.graine);
  const retrait = V.largeurTrottoir; // du bord de la route à la façade
  const milieu = Math.floor((V.carrefours - 2) / 2); // le pâté du centre de la ville
  const placements = [];
  verifierPlace(V.longueurRue - ville.dimensions.largeurRoute - 2 * retrait, modeles);

  // Les pâtés, dans l'ordre de listerPates : le même ordre donne les mêmes tirages, donc la même ville.
  for (const pate of listerPates(ville)) {
    const carre = { x0: pate.x0 + retrait, x1: pate.x1 - retrait, z0: pate.z0 + retrait, z1: pate.z1 - retrait };
    if (pate.i === milieu && pate.j === milieu) placerPlace(carre, modeles, placements);
    else placerPate(carre, modeles, hasard, placements);
  }

  // Le cadre autour de la ville : 4 rangées tournées vers l'intérieur, d'un coin à l'autre.
  const e = ville.dimensions.bordRoutes + V.largeurTrottoir;
  const cadre = [
    { face: 'sud', depart: [-e, -e], sens: 'est' },
    { face: 'ouest', depart: [e, -e], sens: 'sud' },
    { face: 'nord', depart: [e, e], sens: 'ouest' },
    { face: 'est', depart: [-e, e], sens: 'nord' },
  ];
  for (const rangee of cadre) {
    poserRangee(rangee, remplir(2 * e, null, modeles, hasard), modeles, placements);
  }

  return placements;
}

/**
 * Les 4 rangées d'un pâté, « en moulinet » : la rangée nord part du coin nord-ouest
 * vers l'est et s'arrête là où commence le 1er immeuble de la rangée est, et ainsi de suite.
 */
function placerPate(carre, modeles, hasard, placements) {
  const rangees = rangeesDuCarre(carre);
  const cote = carre.x1 - carre.x0;

  // D'abord le bâtiment de chaque coin : sa profondeur raccourcit la rangée précédente.
  const coins = rangees.map(() => tirerCoin(hasard));

  rangees.forEach((rangee, k) => {
    const coinSuivant = modeles[coins[(k + 1) % 4]];
    const longueur = cote - coinSuivant.taille.z;
    const coin = { nom: coins[k], echelle: 1, espace: 0 };
    const suite = remplir(longueur - modeles[coins[k]].taille.x, coins[k], modeles, hasard);
    poserRangee(rangee, [coin, ...suite], modeles, placements);
  });
}

/**
 * Prévient si les pâtés sont trop petits pour le placement en moulinet : dans le pire cas,
 * le bâtiment d'angle le plus large doit tenir à côté du plus profond. Sinon, des immeubles
 * se traverseraient sans que rien ne se voie dans le code (cas des rues de 40 m, M1.2).
 * @param {number} cote  m : côté constructible d'un pâté
 */
function verifierPlace(cote, modeles) {
  const candidats = [...CONFIG.VILLE.immeubles, 'cafeAngle'].map((nom) => modeles[nom].taille);
  const plusLarge = Math.max(...candidats.map((t) => t.x));
  const plusProfond = Math.max(...candidats.map((t) => t.z));
  if (plusLarge + plusProfond > cote) {
    console.warn(`Pâtés trop petits (${cote.toFixed(1)} m de côté constructible) : des immeubles risquent de se traverser.`
      + ' Allonger VILLE.longueurRue ou réduire VILLE.largeurTrottoir (config.js).');
  }
}

/** Le bâtiment d'un coin de pâté : un café d'angle avec la probabilité probabiliteCafe, sinon un immeuble. */
function tirerCoin(hasard) {
  if (hasard() < CONFIG.VILLE.probabiliteCafe) return 'cafeAngle';
  return tirer(CONFIG.VILLE.immeubles, null, hasard);
}

/** Le pâté du centre : une place avec le campanile au milieu et un café à chaque coin. */
function placerPlace(carre, modeles, placements) {
  for (const rangee of rangeesDuCarre(carre)) {
    poserRangee(rangee, [{ nom: 'cafeAngle', echelle: 1, espace: 0 }], modeles, placements);
  }
  placements.push({ nom: 'campanile', x: (carre.x0 + carre.x1) / 2, z: (carre.z0 + carre.z1) / 2, direction: 'sud', echelle: 1 });
}

/** Les 4 côtés d'un carré constructible : coin de départ, sens de la rangée, direction de la façade. */
function rangeesDuCarre({ x0, x1, z0, z1 }) {
  return [
    { face: 'nord', depart: [x0, z0], sens: 'est' },
    { face: 'est', depart: [x1, z0], sens: 'sud' },
    { face: 'sud', depart: [x1, z1], sens: 'ouest' },
    { face: 'ouest', depart: [x0, z1], sens: 'nord' },
  ];
}

/**
 * Choisit les immeubles d'une rangée de `longueur` mètres :
 * on en ajoute tant qu'il en rentre (rétrécis au minimum), puis on les agrandit
 * pour combler la rangée. S'il reste de la place, elle devient des ruelles entre eux.
 * @param {string|null} voisin  nom du bâtiment juste avant, pour éviter deux identiques côte à côte
 * @returns {{ nom: string, echelle: number, espace: number }[]}  espace = m de ruelle après l'immeuble
 */
function remplir(longueur, voisin, modeles, hasard) {
  const { immeubles, echelleMin, echelleMax } = CONFIG.VILLE;
  const noms = [];
  let largeurTotale = 0; // m, à la taille d'origine

  while (true) {
    const dernier = noms.length > 0 ? noms[noms.length - 1] : voisin;
    const possibles = immeubles.filter((nom) => (largeurTotale + modeles[nom].taille.x) * echelleMin <= longueur);
    if (possibles.length === 0) break;
    const nom = tirer(possibles, dernier, hasard);
    noms.push(nom);
    largeurTotale += modeles[nom].taille.x;
  }
  if (noms.length === 0) return [];

  const echelle = Math.min(echelleMax, longueur / largeurTotale);
  const espace = (longueur - largeurTotale * echelle) / noms.length;
  return noms.map((nom) => ({ nom, echelle, espace }));
}

/** Pose les bâtiments d'une rangée l'un après l'autre, en partant du coin de départ. */
function poserRangee(rangee, batiments, modeles, placements) {
  const sens = DIRECTIONS[rangee.sens];
  const face = DIRECTIONS[rangee.face];
  let parcouru = 0; // m depuis le coin de départ

  for (const { nom, echelle, espace } of batiments) {
    const largeur = modeles[nom].taille.x * echelle;
    const profondeur = modeles[nom].taille.z * echelle;
    // Centre = coin + le long de la rangée - vers l'intérieur du pâté (la façade est sur la ligne de départ).
    const leLong = parcouru + largeur / 2;
    placements.push({
      nom,
      x: rangee.depart[0] + sens.dx * leLong - face.dx * profondeur / 2,
      z: rangee.depart[1] + sens.dz * leLong - face.dz * profondeur / 2,
      direction: rangee.face,
      echelle,
    });
    parcouru += largeur + espace;
  }
}

/** Tire un nom au hasard dans la liste, en évitant `sauf` si c'est possible. */
function tirer(liste, sauf, hasard) {
  const choix = liste.length > 1 ? liste.filter((nom) => nom !== sauf) : liste;
  return choix[Math.floor(hasard() * choix.length)];
}

/**
 * Générateur de hasard « mulberry32 » : pour une même graine, il donne
 * toujours la même suite de nombres entre 0 et 1. Math.random() changerait à chaque partie.
 * C'est un algorithme public recopié tel quel : ne pas modifier ces calculs (décalages de bits) ;
 * pour obtenir une autre ville, on change seulement VILLE.graine dans config.js.
 */
function creerHasard(graine) {
  let etat = graine >>> 0;
  return function hasard() {
    etat = (etat + 0x6D2B79F5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------
// 2. Dessin
// ---------------------------------------------------------

/** La matrice d'un bâtiment : sa position, sa rotation et sa taille, en un seul tableau de 16 nombres. */
function matriceDe(p) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(p.x, 0, p.z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ANGLES[p.direction]),
    new THREE.Vector3(p.echelle, p.echelle, p.echelle),
  );
}

/** Le campanile : un objet seul, avec ses propres matériaux que le brouillard ne recouvre qu'en partie. */
function creerCampanile(modele, p) {
  const groupe = new THREE.Group();
  groupe.name = 'campanile';
  for (const [geometrie, materiau] of [[modele.geometrieCorps, MATERIAUX.corps], [modele.geometrieLumieres, MATERIAUX.lumieres]]) {
    if (!geometrie) continue;
    const materiauCampanile = materiau.clone();
    reglerBrouillard(materiauCampanile, { maximum: CONFIG.BROUILLARD.maxCampanile });
    groupe.add(new THREE.Mesh(geometrie, materiauCampanile));
  }
  groupe.applyMatrix4(matriceDe(p));
  return groupe;
}

/**
 * Un « groupe » par modèle : deux InstancedMesh (corps et lumières) qui partagent
 * la même liste de positions, plus la position et la taille de chaque exemplaire pour le tri.
 */
function creerGroupes(scene, modeles, placements) {
  const groupes = [];
  for (const nom of new Set(placements.map((p) => p.nom))) {
    const exemplaires = placements.filter((p) => p.nom === nom);
    const modele = modeles[nom];
    const nombre = exemplaires.length;

    const corps = new THREE.InstancedMesh(modele.geometrieCorps, MATERIAUX.corps, nombre);
    const lumieres = modele.geometrieLumieres ? new THREE.InstancedMesh(modele.geometrieLumieres, MATERIAUX.lumieres, nombre) : null;
    if (lumieres) lumieres.instanceMatrix = corps.instanceMatrix; // mêmes positions, envoyées une seule fois
    for (const mesh of [corps, lumieres]) {
      if (!mesh) continue;
      mesh.name = nom;
      mesh.frustumCulled = false; // le tri est fait par trierVisibles()
      scene.add(mesh);
    }

    // Toutes les matrices, rangées à la suite ; et une sphère qui englobe chaque exemplaire.
    const matrices = new Float32Array(nombre * 16);
    const spheres = exemplaires.map((p, k) => {
      matriceDe(p).toArray(matrices, k * 16);
      return new THREE.Sphere(new THREE.Vector3(p.x, modele.taille.y * p.echelle / 2, p.z), modele.taille.length() * p.echelle / 2);
    });

    groupes.push({ corps, lumieres, matrices, spheres });
  }
  return groupes;
}

const champDeVue = new THREE.Frustum();
const matriceVue = new THREE.Matrix4();

/**
 * À chaque image : ne garde que les exemplaires devant la caméra et plus proches
 * que la fin du brouillard. La vue de dessus (sans perspective) les garde tous.
 */
function trierVisibles(groupes, camera) {
  camera.updateMatrixWorld();
  matriceVue.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  champDeVue.setFromProjectionMatrix(matriceVue);
  const distanceMax = camera.isOrthographicCamera ? Infinity : CONFIG.BROUILLARD.fin;

  for (const { corps, lumieres, matrices, spheres } of groupes) {
    const tableau = corps.instanceMatrix.array;
    let visibles = 0;
    for (let k = 0; k < spheres.length; k++) {
      const sphere = spheres[k];
      if (camera.position.distanceTo(sphere.center) - sphere.radius > distanceMax) continue; // dans le brouillard
      if (!champDeVue.intersectsSphere(sphere)) continue; // hors de l'écran
      // On recopie la matrice de cet exemplaire à la suite des exemplaires déjà gardés.
      tableau.set(matrices.subarray(k * 16, k * 16 + 16), visibles * 16);
      visibles++;
    }
    corps.count = visibles;
    corps.visible = visibles > 0;
    corps.instanceMatrix.needsUpdate = true;
    if (lumieres) {
      lumieres.count = visibles;
      lumieres.visible = visibles > 0;
    }
  }
}
