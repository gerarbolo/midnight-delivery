// =========================================================
// joueur.js — le scooter du joueur et sa conduite sur rails (F-010).
//
// Le scooter ne roule pas librement : il suit le graphe des rues (ville.js).
// Sa position est décrite par trois nombres :
//   - le carrefour qu'il vient de quitter et la direction prise ;
//   - la distance parcourue depuis ce carrefour (m) ;
//   - sa voie : -1 à gauche, 0 au milieu, +1 à droite.
// Il avance tout seul ; arrivé au carrefour suivant, il repart dans une nouvelle direction.
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { creerObjet } from './chargement.js';
import { DIRECTIONS, noeudEn } from './ville.js';
import { creerLivreur } from './livreur.js';

// Les quatre directions dans le sens des aiguilles d'une montre :
// celle qui suit est à droite, celle qui précède est à gauche.
const TOUR = ['nord', 'est', 'sud', 'ouest'];

/**
 * Crée le scooter et son livreur, et les pose au carrefour de départ.
 * @param {{ graphe: Object }} ville  ce que renvoie creerVille()
 * @param {Object} modeles  ce que renvoie chargerModeles()
 * @returns {{ objet: THREE.Group, avancer: (delta: number) => void }}
 */
export function creerJoueur(scene, ville, modeles) {
  const { i, j, direction } = CONFIG.JOUEUR.depart;
  const etat = {
    noeud: noeudEn(ville, i, j), // le carrefour qu'on vient de quitter
    direction,                   // 'nord', 'est', 'sud' ou 'ouest'
    distance: 0,                 // m parcourus depuis ce carrefour
    voie: 0,                     // -1 gauche, 0 milieu, +1 droite
  };

  const objet = creerObjet(modeles.scooter);
  objet.name = 'joueur';
  objet.add(creerLivreur());
  scene.add(objet);
  placer(objet, etat);

  return {
    objet,
    avancer(delta) {
      etat.distance += CONFIG.JOUEUR.vitesse * delta;
      // Au carrefour suivant : on continue dans la rue choisie avec ce qui dépasse.
      // (« while » et pas « if » : une image très lente pourrait faire passer deux carrefours.)
      while (etat.distance >= CONFIG.VILLE.longueurRue) {
        etat.distance -= CONFIG.VILLE.longueurRue;
        etat.noeud = ville.graphe.noeuds[etat.noeud.voisins[etat.direction]];
        etat.direction = choisirDirection(etat.noeud, etat.direction);
      }
      placer(objet, etat);
    },
  };
}

/** Place et oriente le scooter d'après sa position sur le graphe. */
function placer(objet, etat) {
  const d = DIRECTIONS[etat.direction];
  // La droite du scooter : sa direction tournée d'un quart de tour (vers l'est quand il va au nord).
  const droiteX = -d.dz;
  const droiteZ = d.dx;
  const ecart = etat.voie * CONFIG.VILLE.largeurVoie; // m à droite du milieu de la route
  objet.position.set(
    etat.noeud.x + d.dx * etat.distance + droiteX * ecart,
    0,
    etat.noeud.z + d.dz * etat.distance + droiteZ * ecart,
  );
  // Le modèle regarde vers +z : on le tourne vers sa direction.
  objet.rotation.y = Math.atan2(d.dx, d.dz);
}

/**
 * PROVISOIRE (M2.1) : la direction prise à un carrefour, en attendant le verrou de virage (M2.3).
 * Tout droit si la rue continue, sinon à droite, sinon à gauche, sinon demi-tour :
 * le scooter fait le tour de la ville en longeant ses bords.
 */
function choisirDirection(noeud, direction) {
  const index = TOUR.indexOf(direction);
  for (const quartsDeTour of [0, 1, 3, 2]) { // tout droit, droite, gauche, demi-tour
    const essai = TOUR[(index + quartsDeTour) % 4];
    if (noeud.voisins[essai] !== null) return essai;
  }
  return direction; // impossible : chaque carrefour a au moins deux voisins
}
