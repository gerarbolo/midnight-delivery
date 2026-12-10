// =========================================================
// camera.js — la caméra 3e personne qui suit le scooter (F-016).
//
// Elle se tient basse, juste derrière le scooter, et regarde un peu devant lui
// (DESIGN.md › Caméra). Dans les virages, elle ne pivote pas d'un coup :
// son angle rattrape celui du scooter en douceur (« amorti » dans config.js).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';

/**
 * Accroche la caméra du jeu au scooter.
 * @param {THREE.PerspectiveCamera} camera  la caméra du jeu (scene.js)
 * @param {{ objet: THREE.Object3D }} joueur  ce que renvoie creerJoueur()
 * @returns {{ suivre: (delta: number) => void }}
 */
export function creerCameraJoueur(camera, joueur) {
  const C = CONFIG.CAMERA;
  const scooter = joueur.objet;
  let angle = scooter.rotation.y; // radians : la direction dans laquelle la caméra regarde
  const visee = new THREE.Vector3();

  return {
    suivre(delta) {
      // 1. L'angle de la caméra se rapproche de celui du scooter.
      //    L'écart est ramené entre -π et +π pour tourner par le chemin le plus court
      //    (de « presque un tour » à « un peu dans l'autre sens »).
      const ecart = Math.atan2(Math.sin(scooter.rotation.y - angle), Math.cos(scooter.rotation.y - angle));
      // Part du retard rattrapée pendant cette image : la même vitesse de rattrapage à 30 ou 60 images/s.
      const rattrapage = 1 - Math.exp(-delta / C.amorti);
      angle += ecart * rattrapage;

      // 2. La caméra se place derrière le scooter, dans la direction de son angle…
      const avantX = Math.sin(angle);
      const avantZ = Math.cos(angle);
      camera.position.set(
        scooter.position.x - avantX * C.distanceDerriere,
        C.hauteur,
        scooter.position.z - avantZ * C.distanceDerriere,
      );
      // 3. …et regarde un point devant lui.
      visee.set(
        scooter.position.x + avantX * C.viseeDevant,
        C.hauteurVisee,
        scooter.position.z + avantZ * C.viseeDevant,
      );
      camera.lookAt(visee);
    },
  };
}
