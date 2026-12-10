// =========================================================
// livreur.js — le livreur en blocs, assis sur le scooter (F-023).
//
// Il est fabriqué dans le code, sans modèle : une vingtaine de pavés
// colorés, fusionnés en un seul objet (un seul dessin).
// Repère : celui du scooter (avant = +z, sol = 0), mesuré en M2.1 :
//   selle à 0,81 m de haut (de z = -0,53 à -0,06), poignées à
//   (±0,37 ; 0,98 ; 0,54), plancher à 0,21 m.
// Le casque est cyan, la couleur du joueur (DESIGN.md › Livreur).
// =========================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { MATERIAUX, colorerSommets } from './chargement.js';

const PENCHE_EN_AVANT = 0.3; // radians (~17°) : le buste se penche vers le guidon

/**
 * Fabrique le livreur, à ajouter comme enfant du scooter pour qu'il le suive.
 * @returns {THREE.Mesh}
 */
export function creerLivreur() {
  const C = CONFIG.COULEURS;
  const hanches = new THREE.Vector3(0, 0.92, -0.27); // bas du buste, sur la selle
  const hautDuBuste = hanches.clone().add(new THREE.Vector3(0, Math.cos(PENCHE_EN_AVANT), Math.sin(PENCHE_EN_AVANT)).multiplyScalar(0.5));

  const blocs = [
    pave([0.36, 0.16, 0.42], [0, 0.89, -0.25], C.pantalon),                         // bassin, sur la selle
    pave([0.40, 0.52, 0.24], milieu(hanches, hautDuBuste), C.veste, PENCHE_EN_AVANT), // buste
    pave([0.22, 0.22, 0.22], [0, hautDuBuste.y + 0.14, hautDuBuste.z + 0.04], C.peau),  // tête
    pave([0.27, 0.17, 0.29], [0, hautDuBuste.y + 0.24, hautDuBuste.z + 0.03], C.joueur), // casque cyan
  ];

  // Les membres, à gauche (-1) puis à droite (+1)
  for (const cote of [-1, 1]) {
    const x = (decalage) => cote * decalage;
    const genou = [x(0.13), 0.9, 0.26];
    const cheville = [x(0.13), 0.27, 0.3];
    const epaule = [x(0.22), hautDuBuste.y - 0.06, hautDuBuste.z];
    const poignee = [x(0.34), 0.99, 0.52];
    blocs.push(
      membre([x(0.1), 0.88, -0.1], genou, 0.14, C.pantalon), // cuisse
      membre(genou, cheville, 0.12, C.pantalon),             // tibia
      pave([0.12, 0.08, 0.22], [x(0.13), 0.25, 0.36], C.pantalon), // chaussure, sur le plancher
      membre(epaule, poignee, 0.1, C.veste),                 // bras, jusqu'à la poignée
      pave([0.1, 0.1, 0.1], poignee, C.pantalon),            // gant
    );
  }

  const geometrie = mergeGeometries(blocs);
  blocs.forEach((b) => b.dispose());
  const livreur = new THREE.Mesh(geometrie, MATERIAUX.corps);
  livreur.name = 'livreur';
  return livreur;
}

/**
 * Un pavé coloré.
 * @param {number[]} taille  [largeur, hauteur, profondeur] en m
 * @param {number[]|THREE.Vector3} centre  position du centre en m
 * @param {number} [inclinaison]  rotation vers l'avant en radians (le haut part vers +z)
 */
function pave(taille, centre, couleur, inclinaison = 0) {
  const geometrie = new THREE.BoxGeometry(...taille);
  geometrie.rotateX(inclinaison);
  const c = Array.isArray(centre) ? centre : centre.toArray();
  geometrie.translate(...c);
  colorerSommets(geometrie, new THREE.Color(couleur));
  return geometrie;
}

/** Un membre : un pavé allongé, d'épaisseur carrée, tendu d'un point à un autre (m). */
function membre(depuis, vers, epaisseur, couleur) {
  const a = new THREE.Vector3(...depuis);
  const b = new THREE.Vector3(...vers);
  const geometrie = new THREE.BoxGeometry(epaisseur, epaisseur, a.distanceTo(b));
  // Le pavé est créé le long de +z : on le tourne dans la direction de a vers b, puis on le place entre les deux.
  geometrie.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize()));
  geometrie.translate(...milieu(a, b).toArray());
  colorerSommets(geometrie, new THREE.Color(couleur));
  return geometrie;
}

/** Le point au milieu de a et b. */
function milieu(a, b) {
  return a.clone().add(b).multiplyScalar(0.5);
}
