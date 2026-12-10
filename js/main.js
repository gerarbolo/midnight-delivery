// =========================================================
// main.js — point d'entrée du jeu : démarrage et boucle de jeu.
// M2 : charge les 19 modèles, crée la ville de nuit et le scooter qui la parcourt ;
// le joueur change de voie au doigt ou au clavier, et choisit ainsi où tourner.
// M3 : dépôts, sacoche, livraisons, chrono de 23:00 à minuit, score, trafic, chantiers et chocs.
// M4 : le HUD (heure, barre de temps, sacoche, score, bouton frein), une pause simple, le guidage
// et la mini-carte.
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
import { creerTrafic } from './trafic.js';
import { creerPlots } from './plots.js';
import { creerChocs } from './chocs.js';
import { creerGuidage } from './guidage.js';
import { creerMiniCarte } from './minicarte.js';
import { creerCommandes } from './commandes.js';
import { creerMissions } from './missions.js';
import { creerChrono } from './chrono.js';
import { creerInterface } from './interface.js';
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

/** Les lignes du panneau sous les mesures : vitesse, prochain carrefour, vue, réglages d'essai. */
function legende(joueur, vueDessus, reglagesEssayes) {
  const kmh = Math.round(joueur.vitesse() * 3.6); // 1 m/s = 3,6 km/h
  const lignes = [
    TEXTES.infos.vitesse(kmh),
    TEXTES.infos.sortie(joueur.sortie()),
    TEXTES.infos.vue(vueDessus.active()),
  ];
  if (reglagesEssayes.length > 0) lignes.push(TEXTES.infos.essais(reglagesEssayes));
  return lignes.join('\n');
}

/**
 * Une image de partie : la pause, le chrono, puis tout ce qui bouge, puis l'affichage.
 * En pause, tout est figé, le chrono aussi (F-003).
 * À minuit pile, plus rien ne bouge et plus rien n'est livré (F-002) : le bilan s'affiche.
 */
function jouer(delta, jeu) {
  const { chrono, commandes, chocs, missions, hud, miniCarte, joueur } = jeu;
  if (chrono.finie()) return;
  // Les intentions du joueur d'abord, pour que le scooter y réponde dès cette image.
  // En pause, les glissements sont oubliés : ils ne doivent pas servir à la reprise.
  const intentions = commandes.prendre();
  if (intentions.includes('pause')) {
    jeu.enPause = !jeu.enPause;
    hud.montrerPause(jeu.enPause);
  }
  if (jeu.enPause) return;
  chrono.avancer(delta);
  if (!chrono.finie()) bouger(delta, jeu, intentions);
  hud.afficher({
    heure: chrono.heure(), partRestante: chrono.partRestante(),
    score: missions.score(), sacoche: missions.sacoche(), freine: commandes.freine(), guidage: jeu.conseil,
  });
  miniCarte.dessiner(joueur.objet, missions.sacoche(), missions.depots(), jeu.conseil.cible);
  if (chrono.finie()) {
    chocs.finir(); // le scooter ne doit pas rester caché par le clignotement
    hud.montrerFin(missions.livres(), missions.score());
  }
}

/** Les commandes, le scooter, le trafic, les chocs et les livraisons, dans cet ordre. */
function bouger(delta, jeu, intentions) {
  const { chrono, commandes, joueur, trafic, chocs, missions, hud } = jeu;
  for (const intention of intentions) {
    if (intention === 'voieGauche') joueur.changerVoie(-1);
    if (intention === 'voieDroite') joueur.changerVoie(+1);
  }
  joueur.avancer(delta, commandes.freine());
  trafic.avancer(delta, joueur.objet);
  if (chocs.verifier(delta)) {
    chrono.retirer(CONFIG.CHOCS.penalite); // F-041
    hud.annoncerChoc();                     // F-065
  }
  // Un choc à moins de 5 s de minuit termine la partie : plus de livraison après.
  if (chrono.finie()) return;
  const { x, z } = joueur.objet.position;
  missions.mettreAJour(joueur.situation(), x, z);
  jeu.conseil = jeu.guidage.mettreAJour(delta); // après les livraisons : la sacoche est à jour
}

// --- Démarrage ---

/**
 * La ville de nuit et ses chantiers, le trafic, les colis, le scooter, et tout ce qui les fait vivre.
 * @returns {Object}  « jeu » : ce que jouer() fait avancer à chaque image
 */
function creerPartie(scene, canvas, modeles) {
  const ville = creerVille(scene);
  const batiments = creerBatiments(scene, ville, modeles);
  creerReverberes(scene, ville);
  const plots = creerPlots(scene, ville);
  const trafic = creerTrafic(scene, ville, modeles);
  const missions = creerMissions(scene, ville, batiments.placements, modeles);
  const joueur = creerJoueur(scene, ville, modeles);
  const guidage = creerGuidage(scene, ville, joueur, missions);
  const el = (id) => document.getElementById(id);
  return {
    ville, batiments, joueur, trafic, missions, guidage,
    chrono: creerChrono(),
    commandes: creerCommandes(canvas, { frein: el('bouton-frein'), pause: el('bouton-pause'), voilePause: el('pause') }),
    chocs: creerChocs(joueur.objet, trafic, plots, modeles),
    hud: creerInterface(),
    miniCarte: creerMiniCarte(el('mini-carte'), ville, guidage.choisir), // toucher un colis = le viser
    conseil: null,   // le dernier conseil du guidage, pour le HUD et la mini-carte
    enPause: false,
  };
}

async function demarrer() {
  const reglagesEssayes = essayerReglages(); // avant tout le reste : ils changent CONFIG
  const canvas = document.getElementById('jeu');
  const { renderer, scene, camera } = creerScene(canvas);

  zoneInfos.textContent = TEXTES.chargement.enCours;
  const modeles = await chargerModeles((charges, total) => {
    zoneInfos.textContent = TEXTES.chargement.progression(charges, total);
  });

  // La partie, la caméra qui suit le scooter, et la vue de contrôle (provisoire).
  const jeu = creerPartie(scene, canvas, modeles);
  const { ville, batiments, joueur, trafic } = jeu;
  const cameraJoueur = creerCameraJoueur(camera, joueur);
  const vueDessus = creerVueDessus(scene, ville);

  // --- La boucle de jeu : appelée environ 60 fois par seconde ---
  let tempsPrecedent = performance.now();
  function boucle(maintenant) {
    // delta = temps écoulé depuis l'image précédente, en secondes, plafonné (piège P-08).
    // Jamais négatif : l'heure de la toute première image peut être un peu plus ancienne
    // que tempsPrecedent, et un delta négatif ferait reculer le chrono.
    const delta = Math.max(0, Math.min((maintenant - tempsPrecedent) / 1000, CONFIG.PERF.deltaMax));
    tempsPrecedent = maintenant;

    jouer(delta, jeu);
    cameraJoueur.suivre(delta); // après le scooter : la caméra le suit là où il vient d'arriver
    const cameraActive = vueDessus.active() ? vueDessus.camera : camera;
    batiments.mettreAJour(cameraActive); // une fois la caméra placée : on garde les immeubles qu'elle voit
    trafic.dessiner(cameraActive);       // et les voitures assez proches pour sortir du brouillard
    renderer.render(scene, cameraActive);
    mettreAJourInfos(renderer, maintenant, legende(joueur, vueDessus, reglagesEssayes));

    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
}

demarrer();
