// =========================================================
// main.js — point d'entrée du jeu : démarrage, boucle de jeu et enchaînement des écrans.
//   Chargement → Accueil → Partie ⇄ Pause → Résultat → Rejouer (ou Accueil), sans recharger la page.
// La ville est créée une fois ; chaque partie est créée neuve par partie.js (F-004).
// Les écrans sont dans ecrans.js, le HUD dans interface.js, la mini-carte dans minicarte.js.
// =========================================================

import * as THREE from 'three';
import { TEXTES } from './textes.js';
import { CONFIG } from './config.js';
import { creerScene } from './scene.js';
import { chargerModeles } from './chargement.js';
import { creerMonde, creerPartie, retirerPartie, avancerPartie } from './partie.js';
import { creerCommandes } from './commandes.js';
import { creerInterface } from './interface.js';
import { creerMiniCarte } from './minicarte.js';
import { creerEcrans } from './ecrans.js';
import { enregistrerScore } from './sauvegarde.js';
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
    TEXTES.infos.clignotant(joueur.clignotant()),
    TEXTES.infos.vue(vueDessus.active()),
  ];
  if (reglagesEssayes.length > 0) lignes.push(TEXTES.infos.essais(reglagesEssayes));
  return lignes.join('\n');
}

/**
 * Une image de jeu, selon l'état : en partie, tout avance ; sur un écran (accueil, pause, résultat),
 * rien ne bouge et les gestes sont oubliés (ils ne doivent pas servir à la partie suivante).
 */
function jouer(delta, jeu) {
  const intentions = jeu.commandes.prendre();
  if (jeu.etat !== 'partie') return;
  const { partie, commandes, hud, miniCarte } = jeu;
  if (intentions.includes('pause')) mettreEnPause(jeu, !partie.enPause); // bouton, Échap ou P
  const { choc, finie } = avancerPartie(partie, delta, intentions, commandes.freine());
  if (choc) hud.annoncerChoc(); // F-065
  const { chrono, missions, joueur } = partie;
  hud.afficher({
    heure: chrono.heure(), partRestante: chrono.partRestante(),
    score: missions.score(), sacoche: missions.sacoche(), freine: commandes.freine(), guidage: partie.conseil,
    clignotant: joueur.clignotant(),
  });
  miniCarte.dessiner(joueur.objet, missions.sacoche(), missions.depots(), partie.conseil.cible);
  if (finie) finirPartie(jeu);
}

/** Pause (F-003, F-075) : le chrono et le trafic s'arrêtent, l'écran de pause s'affiche. */
function mettreEnPause(jeu, enPause) {
  if (jeu.etat !== 'partie') return;
  jeu.partie.enPause = enPause;
  jeu.ecrans.montrer(enPause ? 'pause' : null);
}

/** Minuit (F-002) : le score est comparé au record (F-051), puis le résultat s'affiche. */
function finirPartie(jeu) {
  const { chocs, missions } = jeu.partie;
  chocs.finir(); // le scooter ne doit pas rester caché par le clignotement
  jeu.etat = 'resultat';
  jeu.ecrans.montrerResultat(missions.livres(), missions.score(), enregistrerScore(missions.score()));
}

/**
 * Une partie neuve à la place de l'ancienne (F-004) : le scooter au départ, la sacoche vide,
 * 23:00, 0 point. Puis la partie commence (etat 'partie') ou attend derrière l'accueil.
 */
function nouvellePartie(jeu, etat) {
  if (jeu.partie) retirerPartie(jeu.scene, jeu.partie);
  jeu.partie = creerPartie(jeu.scene, jeu.camera, jeu.monde, jeu.modeles);
  jeu.etat = etat;
  jeu.ecrans.montrer(etat === 'partie' ? null : etat);
}

/** Jouer, depuis l'accueil : la partie créée derrière lui n'a pas encore bougé, elle commence. */
function commencer(jeu) {
  jeu.etat = 'partie';
  jeu.ecrans.montrer(null);
}

/** Le jeu se met en pause tout seul si on quitte l'appli (F-075) ou si on tient le téléphone en portrait (F-074). */
function pauseAutomatique(jeu) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) mettreEnPause(jeu, true);
  });
  const portrait = window.matchMedia('(orientation: portrait)');
  portrait.addEventListener('change', () => {
    if (portrait.matches) mettreEnPause(jeu, true);
  });
}

// --- Démarrage ---
async function demarrer() {
  const reglagesEssayes = essayerReglages(); // avant tout le reste : ils changent CONFIG
  const canvas = document.getElementById('jeu');
  const { renderer, scene, camera } = creerScene(canvas);
  const el = (id) => document.getElementById(id);

  // « jeu » : tout ce qui dure d'une partie à l'autre, et la partie en cours.
  const jeu = { scene, camera, etat: 'chargement', partie: null };
  jeu.ecrans = creerEcrans({
    jouer: () => commencer(jeu), // la partie attend derrière l'accueil, immobile
    reprendre: () => mettreEnPause(jeu, false),
    recommencer: () => nouvellePartie(jeu, 'partie'),
    accueil: () => nouvellePartie(jeu, 'accueil'),
  });
  jeu.ecrans.montrer('chargement');
  jeu.modeles = await chargerModeles((charges, total) => jeu.ecrans.progression(charges / total));
  jeu.monde = creerMonde(scene, jeu.modeles);
  jeu.commandes = creerCommandes(canvas, { frein: el('bouton-frein'), pause: el('bouton-pause'),
    gauche: el('bouton-gauche'), droite: el('bouton-droite') });
  jeu.hud = creerInterface();
  jeu.miniCarte = creerMiniCarte(el('mini-carte'), jeu.monde.ville, (adresse) => jeu.partie.guidage.choisir(adresse));
  pauseAutomatique(jeu);
  nouvellePartie(jeu, 'accueil'); // la ville et le scooter derrière l'accueil
  const vueDessus = creerVueDessus(scene, jeu.monde.ville);
  const { batiments } = jeu.monde;

  // --- La boucle de jeu : appelée environ 60 fois par seconde ---
  let tempsPrecedent = performance.now();
  function boucle(maintenant) {
    // delta = temps écoulé depuis l'image précédente, en secondes, plafonné (piège P-08).
    // Jamais négatif : l'heure de la toute première image peut être un peu plus ancienne
    // que tempsPrecedent, et un delta négatif ferait reculer le chrono.
    const delta = Math.max(0, Math.min((maintenant - tempsPrecedent) / 1000, CONFIG.PERF.deltaMax));
    tempsPrecedent = maintenant;

    jouer(delta, jeu);
    const { cameraJoueur, trafic, joueur } = jeu.partie;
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
