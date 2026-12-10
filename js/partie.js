// =========================================================
// partie.js — une partie, de 23:00 à minuit (F-001, F-002, F-004).
//
// Le décor ne change jamais : la ville, ses immeubles, ses réverbères et ses chantiers
// sont créés une seule fois (creerMonde). Tout ce qui bouge ou se compte pendant une
// partie (le scooter, le trafic, les colis, le chrono, les chocs, le guidage) est créé
// par creerPartie, dans un groupe à part de la scène.
// Recommencer = retirer ce groupe (retirerPartie) et créer une partie neuve : tout repart
// exactement comme au premier lancement, sans rien oublier de remettre à zéro.
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { MATERIAUX } from './chargement.js';
import { creerVille } from './ville.js';
import { creerBatiments } from './batiments.js';
import { creerReverberes } from './reverberes.js';
import { creerPlots } from './plots.js';
import { creerJoueur } from './joueur.js';
import { creerTrafic } from './trafic.js';
import { creerChocs } from './chocs.js';
import { creerMissions } from './missions.js';
import { creerGuidage } from './guidage.js';
import { creerChrono } from './chrono.js';
import { creerCameraJoueur } from './camera.js';
import { VOIES_DES_FLECHES } from './commandes.js';

/**
 * Le décor, créé une fois au chargement.
 * @returns {{ ville: Object, batiments: Object, plots: Object[] }}
 */
export function creerMonde(scene, modeles) {
  const ville = creerVille(scene);
  const batiments = creerBatiments(scene, ville, modeles);
  creerReverberes(scene, ville);
  const plots = creerPlots(scene, ville);
  return { ville, batiments, plots };
}

/**
 * Une partie neuve : le scooter à son départ, la sacoche vide, 23:00, 0 point.
 * @param {THREE.PerspectiveCamera} camera  la caméra du jeu, que la partie fait suivre le scooter
 * @returns {Object}  la partie : groupe, chrono, joueur, cameraJoueur, trafic, chocs, missions,
 *   guidage, conseil (le dernier conseil du guidage) et enPause
 */
export function creerPartie(scene, camera, monde, modeles) {
  const { ville, batiments, plots } = monde;
  const groupe = new THREE.Group(); // tout ce que la partie ajoute à la scène
  scene.add(groupe);
  const joueur = creerJoueur(groupe, ville, modeles);
  const trafic = creerTrafic(groupe, ville, modeles);
  const missions = creerMissions(groupe, ville, batiments.placements, modeles);
  const guidage = creerGuidage(groupe, ville, joueur, missions);
  return {
    groupe, joueur, trafic, missions, guidage,
    chrono: creerChrono(),
    cameraJoueur: creerCameraJoueur(camera, joueur),
    chocs: creerChocs(joueur.objet, trafic, plots, modeles),
    conseil: guidage.mettreAJour(0), // dès la première image : le HUD et la mini-carte en ont besoin
    enPause: false,
  };
}

/**
 * Retire la partie de la scène et libère la mémoire de la carte graphique qu'elle occupait
 * (formes, matières, images). Sans cela, chaque partie recommencée en laisserait un peu.
 * Les deux matières communes (MATERIAUX) servent aussi aux immeubles : on les garde.
 * Une forme partagée par les modèles et libérée ici est simplement renvoyée à la carte
 * graphique par Three.js la prochaine fois qu'elle sert.
 */
export function retirerPartie(scene, partie) {
  scene.remove(partie.groupe);
  const communes = Object.values(MATERIAUX);
  partie.groupe.traverse((objet) => {
    if (objet.isInstancedMesh) objet.dispose(); // la liste des positions des exemplaires
    objet.geometry?.dispose();
    const materiau = objet.material;
    if (materiau && !communes.includes(materiau)) {
      materiau.map?.dispose(); // l'image du symbole des colonnes
      materiau.dispose();
    }
  });
}

/**
 * Une image de partie : les commandes, le scooter, le trafic, les chocs, les livraisons,
 * le guidage, dans cet ordre. Rien ne bouge en pause.
 * @param {string[]} intentions  ce que commandes.prendre() a rendu (sans 'pause', géré par main.js)
 * @param {boolean} freine  le frein est-il tenu ?
 * @returns {{ choc: boolean, finie: boolean }}  un choc a eu lieu ; minuit est passé (F-002)
 */
export function avancerPartie(partie, delta, intentions, freine) {
  const { chrono, joueur, trafic, chocs, missions, guidage } = partie;
  const resultat = { choc: false, finie: chrono.finie() };
  if (partie.enPause || resultat.finie) return resultat;
  chrono.avancer(delta);
  if (chrono.finie()) return { choc: false, finie: true };

  for (const intention of intentions) {
    if (intention === 'voieGauche') joueur.changerVoie(-1);
    if (intention === 'voieDroite') joueur.changerVoie(+1);
    if (intention in VOIES_DES_FLECHES) joueur.allerVoie(VOIES_DES_FLECHES[intention]);
  }
  joueur.avancer(delta, freine);
  trafic.avancer(delta, joueur.objet);
  if (chocs.verifier(delta)) {
    chrono.retirer(CONFIG.CHOCS.penalite); // F-041
    resultat.choc = true;
  }
  // Un choc à moins de 5 s de minuit termine la partie : plus de livraison après.
  if (chrono.finie()) return { choc: resultat.choc, finie: true };
  const { x, z } = joueur.objet.position;
  missions.mettreAJour(joueur.situation(), x, z);
  partie.conseil = guidage.mettreAJour(delta); // après les livraisons : la sacoche est à jour
  return resultat;
}
