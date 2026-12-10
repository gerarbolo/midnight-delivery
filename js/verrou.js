// =========================================================
// verrou.js — la ligne de verrou du joueur (F-013).
//
// Chaque rue a deux lignes de verrou, une par sens : en roulant, on croise d'abord
// celle de l'autre sens. Pour que le joueur sache laquelle compte, SA prochaine
// ligne s'allume dans sa couleur (cyan), puis s'éteint une fois franchie.
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { DIRECTIONS } from './ville.js';

/**
 * Distance entre le centre du carrefour qu'on vient de quitter et la ligne de verrou
 * de la rue (m) : la longueur de la rue, moins la moitié du carrefour d'arrivée,
 * moins la distance du verrou (34,75 m avec des rues de 50 m).
 * @param {{ dimensions: Object }} ville  ce que renvoie creerVille()
 */
export function distanceDuVerrou(ville) {
  return CONFIG.VILLE.longueurRue - ville.dimensions.largeurRoute / 2 - CONFIG.VILLE.distanceVerrou;
}

/**
 * Crée la ligne lumineuse, cachée au départ.
 * @returns {{ montrer: (noeud: Object, direction: string) => void, cacher: () => void }}
 */
export function creerRepereVerrou(scene, ville) {
  // Un rectangle couché en travers de la route, aussi large qu'elle.
  const geometrie = new THREE.PlaneGeometry(ville.dimensions.largeurRoute, CONFIG.VILLE.epaisseurRepere);
  geometrie.rotateX(-Math.PI / 2); // à plat, tourné vers le ciel
  const ligne = new THREE.Mesh(geometrie, new THREE.MeshBasicMaterial({ color: CONFIG.COULEURS.joueur }));
  ligne.name = 'repereVerrou';
  ligne.position.y = 0.03; // 1 cm au-dessus des marquages (2 cm), pour les recouvrir
  ligne.visible = false;
  scene.add(ligne);
  const distance = distanceDuVerrou(ville);

  return {
    /** Allume la ligne de la rue qui part du carrefour `noeud` vers `direction`. */
    montrer(noeud, direction) {
      const d = DIRECTIONS[direction];
      ligne.position.x = noeud.x + d.dx * distance;
      ligne.position.z = noeud.z + d.dz * distance;
      ligne.rotation.y = Math.atan2(d.dx, d.dz); // en travers de la direction du joueur
      ligne.visible = true;
    },
    cacher() {
      ligne.visible = false;
    },
  };
}
