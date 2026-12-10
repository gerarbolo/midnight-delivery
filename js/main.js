// =========================================================
// main.js — point d'entrée du jeu : démarrage et boucle de jeu.
// M1 : charge les 19 modèles et affiche la ville de nuit (vues de contrôle de debogage.js).
// =========================================================

import * as THREE from 'three';
import { TEXTES } from './textes.js';
import { CONFIG } from './config.js';
import { creerScene } from './scene.js';
import { chargerModeles } from './chargement.js';
import { creerVille } from './ville.js';
import { creerBatiments } from './batiments.js';
import { creerReverberes } from './reverberes.js';
import { creerVuesDebogage } from './debogage.js';

// --- Afficher les erreurs à l'écran (sur téléphone, on ne voit pas la console) ---
const zoneErreurs = document.getElementById('erreurs');
function afficherErreur(message) {
  zoneErreurs.hidden = false;
  zoneErreurs.textContent += TEXTES.erreur(message) + '\n';
}
window.addEventListener('error', (e) => afficherErreur(e.message));
window.addEventListener('unhandledrejection', (e) => afficherErreur(e.reason?.message ?? e.reason));

// --- Panneau d'infos : version, images par seconde, dessins et triangles par image ---
const zoneInfos = document.getElementById('infos');
let imagesComptees = 0;
let tempsComptage = 0;
let premiereImage = true;

function mettreAJourInfos(renderer, delta, legende) {
  imagesComptees++;
  tempsComptage += delta;
  // Une fois par seconde seulement (toucher au HTML coûte cher), plus une fois tout de suite
  // après le chargement, pour ne pas laisser « Chargement… » affiché.
  if (tempsComptage >= 1 || premiereImage) {
    const ips = premiereImage ? '…' : Math.round(imagesComptees / tempsComptage);
    const { calls, triangles } = renderer.info.render;
    zoneInfos.textContent = TEXTES.infos.ligne(THREE.REVISION, ips, calls, triangles.toLocaleString('fr-FR'))
      + '\n' + legende;
    imagesComptees = 0;
    tempsComptage = 0;
    premiereImage = false;
  }
}

// --- Démarrage ---
async function demarrer() {
  const canvas = document.getElementById('jeu');
  const { renderer, scene, camera } = creerScene(canvas);

  zoneInfos.textContent = TEXTES.chargement.enCours;
  const modeles = await chargerModeles((charges, total) => {
    zoneInfos.textContent = TEXTES.chargement.progression(charges, total);
  });

  // La ville de nuit et les vues de contrôle (provisoires, remplacées par la caméra du joueur en M2).
  const ville = creerVille(scene);
  const batiments = creerBatiments(scene, ville, modeles);
  creerReverberes(scene, ville);
  const vues = creerVuesDebogage(scene, camera, ville);

  // --- La boucle de jeu : appelée environ 60 fois par seconde ---
  let tempsPrecedent = performance.now();
  function boucle(maintenant) {
    // delta = temps écoulé depuis l'image précédente, en secondes, plafonné (piège P-08).
    const delta = Math.min((maintenant - tempsPrecedent) / 1000, CONFIG.PERF.deltaMax);
    tempsPrecedent = maintenant;

    vues.animer(delta);
    batiments.mettreAJour(vues.camera()); // une fois la caméra placée : on garde les immeubles qu'elle voit
    renderer.render(scene, vues.camera());
    mettreAJourInfos(renderer, delta, TEXTES.infos.vue(vues.nomVue()));

    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}

demarrer();
