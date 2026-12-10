// =========================================================
// main.js — point d'entrée du jeu : démarrage et boucle de jeu.
// M2 : charge les 19 modèles, crée la ville de nuit et le scooter qui la parcourt ;
// le joueur change de voie au doigt ou au clavier, et choisit ainsi où tourner.
// M3 : dépôts, sacoche et adresses.
// =========================================================

import * as THREE from 'three';
import { TEXTES } from './textes.js';
import { CONFIG } from './config.js';
import { creerScene } from './scene.js';
import { chargerModeles } from './chargement.js';
import { creerVille } from './ville.js';
import { creerBatiments } from './batiments.js';
import { creerReverberes } from './reverberes.js';
import { creerJoueur } from './joueur.js';
import { creerCommandes } from './commandes.js';
import { creerMissions } from './missions.js';
import { creerCameraJoueur } from './camera.js';
import { creerVueDessus, essayerReglages } from './debogage.js';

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
let debutComptage = null; // ms : moment du dernier affichage (null avant la première image)

/**
 * @param {number} maintenant  heure de l'image en ms (celle que donne requestAnimationFrame)
 */
function mettreAJourInfos(renderer, maintenant, legende) {
  imagesComptees++;
  // Le temps RÉEL écoulé, et non le delta plafonné du jeu : sinon un téléphone
  // à 5 images/s (0,2 s par image, plafonnées à 0,1 s) afficherait 10 images/s.
  const ecoule = debutComptage === null ? 0 : (maintenant - debutComptage) / 1000; // s
  // Une fois par seconde seulement (toucher au HTML coûte cher), plus une fois tout de suite
  // après le chargement, pour ne pas laisser « Chargement… » affiché.
  if (debutComptage === null || ecoule >= 1) {
    const ips = debutComptage === null ? '…' : Math.round(imagesComptees / ecoule);
    const { calls, triangles } = renderer.info.render;
    zoneInfos.textContent = TEXTES.infos.ligne(THREE.REVISION, ips, calls, triangles.toLocaleString('fr-FR'))
      + '\n' + legende;
    imagesComptees = 0;
    debutComptage = maintenant;
  }
}

/** Les lignes du panneau sous les mesures : vitesse, prochain carrefour, sacoche, vue, réglages d'essai. */
function legende(joueur, missions, vueDessus, reglagesEssayes) {
  const kmh = Math.round(joueur.vitesse() * 3.6); // 1 m/s = 3,6 km/h
  const symboles = missions.sacoche().map((colis, k) => (colis ? TEXTES.symboles[CONFIG.SYMBOLES.colis[k]] : null));
  const lignes = [
    TEXTES.infos.vitesse(kmh),
    TEXTES.infos.sortie(joueur.sortie()),
    TEXTES.infos.sacoche(symboles),
    TEXTES.infos.vue(vueDessus.active()),
  ];
  if (reglagesEssayes.length > 0) lignes.push(TEXTES.infos.essais(reglagesEssayes));
  return lignes.join('\n');
}

// --- Démarrage ---
async function demarrer() {
  const reglagesEssayes = essayerReglages(); // avant tout le reste : ils changent CONFIG
  const canvas = document.getElementById('jeu');
  const { renderer, scene, camera } = creerScene(canvas);

  zoneInfos.textContent = TEXTES.chargement.enCours;
  const modeles = await chargerModeles((charges, total) => {
    zoneInfos.textContent = TEXTES.chargement.progression(charges, total);
  });

  // La ville de nuit, le scooter, la caméra qui le suit, et la vue de contrôle (provisoire).
  const ville = creerVille(scene);
  const batiments = creerBatiments(scene, ville, modeles);
  creerReverberes(scene, ville);
  const missions = creerMissions(scene, ville, batiments.placements, modeles);
  const joueur = creerJoueur(scene, ville, modeles);
  const cameraJoueur = creerCameraJoueur(camera, joueur);
  const commandes = creerCommandes(canvas);
  const vueDessus = creerVueDessus(scene, ville);

  // --- La boucle de jeu : appelée environ 60 fois par seconde ---
  let tempsPrecedent = performance.now();
  function boucle(maintenant) {
    // delta = temps écoulé depuis l'image précédente, en secondes, plafonné (piège P-08).
    // Jamais négatif : l'heure de la toute première image peut être un peu plus ancienne
    // que tempsPrecedent, et un delta négatif ferait reculer le chrono.
    const delta = Math.max(0, Math.min((maintenant - tempsPrecedent) / 1000, CONFIG.PERF.deltaMax));
    tempsPrecedent = maintenant;

    // Les intentions du joueur d'abord, pour que le scooter y réponde dès cette image.
    for (const intention of commandes.prendre()) {
      if (intention === 'voieGauche') joueur.changerVoie(-1);
      if (intention === 'voieDroite') joueur.changerVoie(+1);
    }
    joueur.avancer(delta, commandes.freine());
    missions.mettreAJour(joueur.situation(), joueur.objet.position.x, joueur.objet.position.z);
    cameraJoueur.suivre(delta); // après le scooter : la caméra le suit là où il vient d'arriver
    const cameraActive = vueDessus.active() ? vueDessus.camera : camera;
    batiments.mettreAJour(cameraActive); // une fois la caméra placée : on garde les immeubles qu'elle voit
    renderer.render(scene, cameraActive);
    mettreAJourInfos(renderer, maintenant, legende(joueur, missions, vueDessus, reglagesEssayes));

    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}

demarrer();
