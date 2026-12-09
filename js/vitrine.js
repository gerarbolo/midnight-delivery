// =========================================================
// vitrine.js — scène de contrôle PROVISOIRE (M0.2 et M0.3).
// Les 19 modèles sont alignés côte à côte, la caméra tourne autour.
// Sert à vérifier taille, orientation et lumières des modèles.
// Ce fichier sera supprimé quand la vraie ville existera (M1).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { creerObjet } from './chargement.js';

// Réglages propres à la vitrine (provisoires, donc gardés ici plutôt que dans config.js)
const ECART_VEHICULES = 2;   // m entre deux véhicules
const ECART_BATIMENTS = 4;   // m entre deux bâtiments
const RANGEE_VEHICULES = 14; // m : position (z) de la rangée des véhicules, devant
const RANGEE_BATIMENTS = -12; // m : position (z) de la rangée des bâtiments, derrière
const RAYON_CAMERA = 85;     // m : distance de la caméra au centre
const HAUTEUR_CAMERA = 22;   // m
const TOUR_CAMERA = 60;      // s pour faire un tour complet
const VUE_MAX = 260;         // m : la vitrine est plus grande que la vue normale du jeu

const VEHICULES = ['scooter', 'vespa', 'veloCargo', 'voiture1', 'voiture2', 'voiture3',
  'voiture4', 'voiture5', 'police', 'pompiers', 'camionnette'];
const BATIMENTS = ['immeuble1', 'immeuble2', 'immeuble3', 'immeuble4', 'immeuble5',
  'immeuble6', 'cafeAngle', 'campanile'];

/**
 * Installe la vitrine dans la scène.
 * @returns {(delta: number) => void} fonction à appeler à chaque image pour faire tourner la caméra
 */
export function creerVitrine(scene, camera, modeles) {
  // On voit plus loin que dans le jeu, sinon le brouillard cacherait la moitié de la vitrine.
  scene.fog.near = VUE_MAX * 0.5;
  scene.fog.far = VUE_MAX;
  camera.far = VUE_MAX;
  camera.updateProjectionMatrix();

  // Sol
  const sol = new THREE.Mesh(
    new THREE.PlaneGeometry(VUE_MAX * 2, VUE_MAX * 2),
    new THREE.MeshLambertMaterial({ color: CONFIG.COULEURS.sol }),
  );
  sol.rotation.x = -Math.PI / 2;
  scene.add(sol);

  // Par défaut, la caméra tourne autour de toute la vitrine.
  let rayon = RAYON_CAMERA;
  let hauteur = HAUTEUR_CAMERA;
  let viser = 6; // m : hauteur du point que regarde la caméra

  // Mode « un seul modèle » : ajouter ?modele=police (ou un autre nom de CONFIG.MODELES) à l'adresse.
  const nomChoisi = new URLSearchParams(location.search).get('modele');
  const modeleChoisi = modeles[nomChoisi];
  if (modeleChoisi) {
    scene.add(creerObjet(modeleChoisi));
    const t = modeleChoisi.taille;
    rayon = Math.max(t.x, t.y, t.z) * 1.1 + 2;
    hauteur = t.y * 0.7 + 1;
    viser = t.y * 0.4;
  } else {
    alignerEnRangee(scene, modeles, VEHICULES, RANGEE_VEHICULES, ECART_VEHICULES);
    alignerEnRangee(scene, modeles, BATIMENTS, RANGEE_BATIMENTS, ECART_BATIMENTS);
  }

  // La caméra tourne lentement autour.
  let angle = 0;
  return function animerVitrine(delta) {
    angle += (delta / TOUR_CAMERA) * Math.PI * 2;
    camera.position.set(Math.sin(angle) * rayon, hauteur, Math.cos(angle) * rayon);
    camera.lookAt(0, viser, 0);
  };
}

/** Place des modèles côte à côte sur une ligne, centrée sur x = 0, tous tournés vers +z. */
function alignerEnRangee(scene, modeles, noms, z, ecart) {
  const largeurTotale = noms.reduce((somme, nom) => somme + modeles[nom].taille.x, 0) + ecart * (noms.length - 1);
  let x = -largeurTotale / 2;
  for (const nom of noms) {
    const modele = modeles[nom];
    const objet = creerObjet(modele);
    objet.position.set(x + modele.taille.x / 2, 0, z);
    scene.add(objet);
    x += modele.taille.x + ecart;
  }
}
