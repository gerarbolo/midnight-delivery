// =========================================================
// camera.js — la caméra 3e personne qui suit le scooter (F-016).
//
// Elle se tient basse, juste derrière le scooter, et regarde un peu devant lui
// (DESIGN.md › Caméra). Dans les virages, elle ne pivote pas d'un coup :
// son angle rattrape celui du scooter en douceur (« amorti » dans config.js).
// Quand le scooter change de voie, elle le suit avec un léger retard (« amortiCote ») :
// on le voit glisser sur le côté, puis elle se recentre derrière lui.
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
  const suivi = scooter.position.clone(); // le point suivi : le scooter, avec un léger retard sur les côtés
  const visee = new THREE.Vector3();

  return {
    suivre(delta) {
      // 1. L'angle de la caméra se rapproche de celui du scooter.
      //    L'écart est ramené entre -π et +π pour tourner par le chemin le plus court
      //    (de « presque un tour » à « un peu dans l'autre sens »).
      const ecart = Math.atan2(Math.sin(scooter.rotation.y - angle), Math.cos(scooter.rotation.y - angle));
      angle += ecart * rattrapage(delta, C.amorti);
      const avantX = Math.sin(angle); // la direction de la caméra, vue de dessus
      const avantZ = Math.cos(angle);
      const droiteX = -avantZ;        // sa droite
      const droiteZ = avantX;

      // 2. Le point suivi rejoint le scooter : tout de suite dans le sens de la marche
      //    (la caméra ne traîne jamais derrière), avec un léger retard sur les côtés.
      const ecartX = scooter.position.x - suivi.x;
      const ecartZ = scooter.position.z - suivi.z;
      const versLAvant = ecartX * avantX + ecartZ * avantZ;   // m : part de l'écart devant la caméra
      const versLaDroite = ecartX * droiteX + ecartZ * droiteZ; // m : part de l'écart à sa droite
      const cote = versLaDroite * rattrapage(delta, C.amortiCote);
      suivi.x += avantX * versLAvant + droiteX * cote;
      suivi.z += avantZ * versLAvant + droiteZ * cote;

      // 3. La caméra se place derrière le point suivi…
      camera.position.set(suivi.x - avantX * C.distanceDerriere, C.hauteur, suivi.z - avantZ * C.distanceDerriere);
      // 4. …et regarde un point devant lui.
      visee.set(suivi.x + avantX * C.viseeDevant, C.hauteurVisee, suivi.z + avantZ * C.viseeDevant);
      camera.lookAt(visee);
    },
  };
}

/**
 * Part du retard rattrapée pendant une image, pour un temps de réaction donné.
 * Avec cette formule, la caméra rattrape à la même vitesse à 30 ou à 60 images/s.
 * Sert aussi à la flèche de guidage (guidage.js).
 * @param {number} delta  durée de l'image en s
 * @param {number} reaction  temps de réaction en s (95 % du retard rattrapé en 3 fois ce temps)
 * @returns {number}  de 0 (rien) à 1 (tout)
 */
export function rattrapage(delta, reaction) {
  return 1 - Math.exp(-delta / reaction);
}
