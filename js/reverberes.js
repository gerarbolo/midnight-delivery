// =========================================================
// reverberes.js — les réverbères de la ville (F-022).
//
// Un vrai éclairage par réverbère coûterait beaucoup trop cher au téléphone
// (des centaines de lampes). La lumière est donc simulée :
//   - une lanterne qui brille (elle ignore l'éclairage, comme les fenêtres) ;
//   - une tache de lumière chaude peinte au sol, qui s'ajoute à la couleur de la route.
// Deux réverbères par rue, un de chaque côté, en quinconce.
// Trois dessins pour toute la ville : poteaux, lanternes, taches.
// =========================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { repereDeRue } from './ville.js';
import { reglerBrouillard } from './scene.js';

/**
 * Place et dessine tous les réverbères.
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 */
export function creerReverberes(scene, ville) {
  const places = placerReverberes(ville);
  const nombre = places.length;

  const poteaux = new THREE.InstancedMesh(fabriquerPoteau(), new THREE.MeshLambertMaterial({ color: CONFIG.COULEURS.poteau }), nombre);
  const lanternes = new THREE.InstancedMesh(fabriquerLanterne(), new THREE.MeshBasicMaterial({ color: CONFIG.COULEURS.fenetre }), nombre);
  lanternes.instanceMatrix = poteaux.instanceMatrix; // mêmes positions, envoyées une seule fois
  const taches = new THREE.InstancedMesh(fabriquerTache(), creerMateriauTache(), nombre);

  const matrice = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const vertical = new THREE.Vector3(0, 1, 0);
  const taille = new THREE.Vector3(1, 1, 1);
  const hauteurTache = CONFIG.VILLE.hauteurTrottoir + 0.02; // juste au-dessus des trottoirs, pour éclairer aussi ceux-ci
  places.forEach((p, k) => {
    rotation.setFromAxisAngle(vertical, p.angle);
    poteaux.setMatrixAt(k, matrice.compose(new THREE.Vector3(p.x, 0, p.z), rotation, taille));
    taches.setMatrixAt(k, matrice.makeTranslation(p.xLumiere, hauteurTache, p.zLumiere));
  });

  for (const [mesh, nom] of [[poteaux, 'poteaux'], [lanternes, 'lanternes'], [taches, 'taches de lumière']]) {
    mesh.name = nom;
    mesh.frustumCulled = false; // ~200 petits objets : plus simple de tous les envoyer
    scene.add(mesh);
  }
}

/**
 * Deux réverbères par rue : côté nord (ou ouest) au premier tiers, côté sud (ou est) aux deux tiers.
 * @returns {{ x, z, angle, xLumiere, zLumiere }[]}  pied du poteau, rotation (le bras pointe vers la rue),
 *   centre de la tache de lumière (sous la lanterne)
 */
function placerReverberes(ville) {
  const R = CONFIG.REVERBERES;
  const ecartPoteau = ville.dimensions.largeurRoute / 2 + R.ecartBord; // du milieu de la rue au poteau
  const places = [];

  for (const rue of ville.graphe.rues) {
    const { debut, fin, versXZ } = repereDeRue(ville, rue);
    for (const [cote, part] of [[-1, 1 / 3], [1, 2 / 3]]) {
      const u = debut + (fin - debut) * part;
      const pied = versXZ(u, cote * ecartPoteau);
      const lumiere = versXZ(u, cote * (ecartPoteau - R.longueurBras));
      places.push({
        x: pied.x,
        z: pied.z,
        // Le modèle du réverbère a son bras vers +z : on le tourne vers la lanterne.
        angle: Math.atan2(lumiere.x - pied.x, lumiere.z - pied.z),
        xLumiere: lumiere.x,
        zLumiere: lumiere.z,
      });
    }
  }
  return places;
}

/** Le poteau et son bras (vers +z), en une seule géométrie. */
function fabriquerPoteau() {
  const { hauteur, longueurBras } = CONFIG.REVERBERES;
  const poteau = new THREE.CylinderGeometry(0.07, 0.1, hauteur, 6).translate(0, hauteur / 2, 0);
  const bras = new THREE.BoxGeometry(0.08, 0.08, longueurBras).translate(0, hauteur - 0.1, longueurBras / 2);
  const geometrie = mergeGeometries([poteau, bras]);
  poteau.dispose();
  bras.dispose();
  return geometrie;
}

/** La lanterne, accrochée sous le bout du bras. */
function fabriquerLanterne() {
  const { hauteur, longueurBras } = CONFIG.REVERBERES;
  return new THREE.BoxGeometry(0.35, 0.2, 0.5).translate(0, hauteur - 0.25, longueurBras);
}

/** Un carré couché au sol, de la taille de la tache de lumière. */
function fabriquerTache() {
  const diametre = CONFIG.REVERBERES.rayonLumiere * 2;
  return new THREE.PlaneGeometry(diametre, diametre).rotateX(-Math.PI / 2);
}

/**
 * La tache : un dégradé rond, peint une seule fois dans un petit canvas,
 * qui s'AJOUTE à la couleur du sol (blending additif) comme le ferait une lumière.
 */
function creerMateriauTache() {
  const taille = 64; // pixels : un dégradé n'a pas besoin de plus
  const canvas = document.createElement('canvas');
  canvas.width = taille;
  canvas.height = taille;
  const pinceau = canvas.getContext('2d');
  const degrade = pinceau.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2);
  degrade.addColorStop(0, 'rgba(255, 255, 255, 1)');
  degrade.addColorStop(0.4, 'rgba(255, 255, 255, 0.55)');
  degrade.addColorStop(1, 'rgba(255, 255, 255, 0)');
  pinceau.fillStyle = degrade;
  pinceau.fillRect(0, 0, taille, taille);

  const materiau = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    color: new THREE.Color(CONFIG.COULEURS.fenetre).multiplyScalar(CONFIG.REVERBERES.intensite),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false, // les taches qui se chevauchent s'additionnent au lieu de se cacher
  });
  // Au loin, le brouillard doit éteindre la tache, pas la peindre en bleu nuit.
  reglerBrouillard(materiau, { versNoir: true });
  return materiau;
}
