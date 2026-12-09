// =========================================================
// scene.js — moteur de rendu, caméra, lumières et brouillard.
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';

/**
 * Crée tout ce qu'il faut pour dessiner en 3D dans le canvas.
 * @param {HTMLCanvasElement} canvas  le <canvas id="jeu"> de index.html
 * @returns {{ renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera }}
 */
export function creerScene(canvas) {
  // --- Le moteur de rendu : il dessine la scène dans le canvas ---
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  // Densité de pixels plafonnée : un écran de téléphone « x3 » coûterait 9 fois plus de pixels.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.PERF.pixelRatioMax));

  // --- La scène : le « monde » qui contient tous les objets ---
  const scene = new THREE.Scene();
  // Brouillard bleu nuit : les objets lointains se fondent dans la nuit.
  scene.fog = new THREE.Fog(CONFIG.COULEURS.brouillard, CONFIG.BROUILLARD.debut, CONFIG.BROUILLARD.fin);
  // Le fond prend la couleur du brouillard, pour que l'horizon soit sans couture.
  scene.background = new THREE.Color(CONFIG.COULEURS.brouillard);

  // --- La caméra : l'œil du joueur ---
  // Elle voit loin pour que le campanile reste visible de partout. Ce qui est caché par le brouillard
  // n'est pas dessiné pour autant : batiments.js ne garde que les immeubles proches.
  const camera = new THREE.PerspectiveCamera(
    CONFIG.CAMERA.champDeVision,
    window.innerWidth / window.innerHeight,
    CONFIG.CAMERA.procheMin,
    CONFIG.CAMERA.loin,
  );
  camera.position.set(0, 2, 5); // 2 m de haut, 5 m en arrière
  camera.lookAt(0, 0.5, 0);

  // --- Lumières de nuit ---
  // Lumière d'ambiance : bleu nuit venant du ciel, plus sombre venant du sol.
  const ambiance = new THREE.HemisphereLight('#6F86B8', '#1A2236', 1.2);
  scene.add(ambiance);
  // Lumière principale douce, comme la lune.
  const lune = new THREE.DirectionalLight('#C9D6FF', 1.5);
  lune.position.set(3, 6, 4);
  scene.add(lune);

  // --- Adapter l'image quand la fenêtre change de taille (ou qu'on tourne le téléphone) ---
  function adapterTaille() {
    const largeur = window.innerWidth;
    const hauteur = window.innerHeight;
    renderer.setSize(largeur, hauteur, false); // false : on laisse le CSS gérer la taille affichée
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
  }
  adapterTaille();
  window.addEventListener('resize', adapterTaille);

  return { renderer, scene, camera };
}
