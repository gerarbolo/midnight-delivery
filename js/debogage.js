// =========================================================
// debogage.js — outils de contrôle PROVISOIRES, à supprimer pour le rendu (M5).
//   - Vue de dessus : toute la ville vue d'avion, à plat et sans brouillard.
//     La touche V passe de la caméra du joueur à cette vue, et inversement.
//     Ajouter ?vue=dessus à l'adresse pour commencer vue d'avion.
//   - Réglages d'essai : changer un réglage de config.js depuis l'adresse, pour
//     l'essayer sur téléphone sans toucher au code (M2.4), par exemple
//     ?JOUEUR.vitesse=14&JOUEUR.rayonVirage=8
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';

// Réglages propres à la vue de contrôle (provisoires, donc gardés ici plutôt que dans config.js)
const HAUTEUR_DESSUS = 500;  // m : altitude de la caméra vue de dessus
const MARGE_DESSUS = 1.05;   // la ville occupe 95 % de l'écran

/**
 * Applique les réglages d'essai écrits dans l'adresse, sous la forme SECTION.reglage=valeur.
 * Seuls les réglages qui existent déjà et sont des nombres peuvent être changés.
 * À appeler tout au début, avant de créer quoi que ce soit.
 * @returns {string[]}  les réglages changés, pour les afficher (ex. « JOUEUR.vitesse = 14 »)
 */
export function essayerReglages() {
  const changes = [];
  for (const [nom, texte] of new URLSearchParams(location.search)) {
    const [section, reglage] = nom.split('.');
    const valeur = Number(texte);
    if (typeof CONFIG[section]?.[reglage] !== 'number' || texte === '' || Number.isNaN(valeur)) continue;
    CONFIG[section][reglage] = valeur;
    changes.push(`${nom} = ${valeur}`);
  }
  return changes;
}

/**
 * Installe la vue de dessus.
 * @param {{ dimensions: Object }} ville  ce que renvoie creerVille()
 * @returns {{ active: () => boolean, camera: THREE.OrthographicCamera }}
 */
export function creerVueDessus(scene, ville) {
  const brouillardJeu = scene.fog;

  // Caméra « orthographique » (sans perspective), comme un plan.
  const camera = new THREE.OrthographicCamera();
  camera.position.set(0, HAUTEUR_DESSUS, 0);
  camera.up.set(0, 0, -1); // le nord (-z) en haut de l'écran
  camera.lookAt(0, 0, 0);
  camera.near = 1;
  camera.far = HAUTEUR_DESSUS * 2;

  // Cadre la ville entière, en paysage comme en portrait.
  function cadrer() {
    const format = window.innerWidth / window.innerHeight;
    const demiHauteur = ville.dimensions.limite * MARGE_DESSUS * Math.max(1, 1 / format);
    camera.top = demiHauteur;
    camera.bottom = -demiHauteur;
    camera.left = -demiHauteur * format;
    camera.right = demiHauteur * format;
    camera.updateProjectionMatrix();
  }
  cadrer();
  window.addEventListener('resize', cadrer);

  let active = new URLSearchParams(location.search).get('vue') === 'dessus';
  function appliquer() {
    // Le brouillard cacherait presque toute la ville vue d'avion.
    scene.fog = active ? null : brouillardJeu;
  }
  appliquer();
  window.addEventListener('keydown', (e) => {
    if (e.key === 'v' || e.key === 'V') {
      active = !active;
      appliquer();
    }
  });

  return { active: () => active, camera };
}
