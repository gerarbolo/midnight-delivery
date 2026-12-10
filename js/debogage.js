// =========================================================
// debogage.js — vues de contrôle PROVISOIRES (M1).
//   « dessus » : toute la ville vue d'avion, à plat, sans brouillard
//                (critère de fin de M1.1) ;
//   « rue »    : la caméra roule au milieu d'une rue, avec le brouillard
//                du jeu, pour voir la ville comme le joueur la verra.
// Toucher l'écran ou appuyer sur V passe d'une vue à l'autre.
// Ajouter ?vue=rue à l'adresse pour commencer dans la rue.
// Ce fichier sera remplacé par la caméra du joueur (M2).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { noeudEn } from './ville.js';

// Réglages propres aux vues de contrôle (provisoires, donc gardés ici plutôt que dans config.js)
const HAUTEUR_DESSUS = 500;  // m : altitude de la caméra vue de dessus
const MARGE_DESSUS = 1.05;   // la ville occupe 95 % de l'écran
const HAUTEUR_RUE = 2.5;     // m : hauteur de l'œil dans la vue « rue »
const VISEE_RUE = 15;        // m : distance du point regardé devant soi

const VUES = ['dessus', 'rue'];

/**
 * Installe les vues de contrôle.
 * @param {THREE.PerspectiveCamera} camera  la caméra du jeu (scene.js), utilisée pour la vue « rue »
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @returns {{ animer: (delta: number) => void, camera: () => THREE.Camera, nomVue: () => string }}
 */
export function creerVuesDebogage(scene, camera, ville) {
  const brouillardJeu = scene.fog;

  // --- Vue de dessus : caméra « orthographique » (sans perspective), comme un plan ---
  const cameraDessus = new THREE.OrthographicCamera();
  cameraDessus.position.set(0, HAUTEUR_DESSUS, 0);
  cameraDessus.up.set(0, 0, -1); // le nord (-z) en haut de l'écran
  cameraDessus.lookAt(0, 0, 0);
  cameraDessus.near = 1;
  cameraDessus.far = HAUTEUR_DESSUS * 2;

  // Cadre la ville entière, en paysage comme en portrait.
  function cadrerDessus() {
    const format = window.innerWidth / window.innerHeight;
    const demiHauteur = ville.dimensions.limite * MARGE_DESSUS * Math.max(1, 1 / format);
    cameraDessus.top = demiHauteur;
    cameraDessus.bottom = -demiHauteur;
    cameraDessus.left = -demiHauteur * format;
    cameraDessus.right = demiHauteur * format;
    cameraDessus.updateProjectionMatrix();
  }
  cadrerDessus();
  window.addEventListener('resize', cadrerDessus);

  // --- Vue « rue » : on roule vers l'est, sur la voie du milieu de la rue la plus centrale ---
  const n = CONFIG.VILLE.carrefours;
  const ligne = noeudEn(ville, 0, Math.floor(n / 2)); // 1er carrefour de la ligne du milieu
  const departRue = -ville.dimensions.bordRoutes;
  const finRue = ville.dimensions.bordRoutes;
  let xRue = departRue;

  // --- Changer de vue ---
  const nomDemande = new URLSearchParams(location.search).get('vue');
  let indexVue = Math.max(0, VUES.indexOf(nomDemande));
  function appliquerVue() {
    // Le brouillard cacherait presque toute la ville vue d'avion.
    scene.fog = VUES[indexVue] === 'dessus' ? null : brouillardJeu;
  }
  function vueSuivante() {
    indexVue = (indexVue + 1) % VUES.length;
    appliquerVue();
  }
  appliquerVue();
  window.addEventListener('pointerdown', vueSuivante);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'v' || e.key === 'V') vueSuivante();
  });

  return {
    animer(delta) {
      // La caméra de la vue « rue » avance à la vitesse du scooter et repart du début au bout de la ville.
      xRue += CONFIG.JOUEUR.vitesse * delta;
      if (xRue > finRue) xRue = departRue;
      camera.position.set(xRue, HAUTEUR_RUE, ligne.z);
      camera.lookAt(xRue + VISEE_RUE, 1, ligne.z);
    },
    camera: () => (VUES[indexVue] === 'dessus' ? cameraDessus : camera),
    nomVue: () => VUES[indexVue],
  };
}
