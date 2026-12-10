// =========================================================
// colonnes.js — les colonnes de lumière au-dessus des dépôts et des adresses (F-033).
//
// Une colonne = un tube vertical de lumière qui s'ajoute à l'image (comme les taches
// des réverbères), plus vive en bas qu'en haut, et un symbole (◆ ● ▲ ■) qui flotte
// au-dessus des toits. Le symbole garde la même taille à l'écran, de loin comme de près,
// et répète la couleur par une forme, pour les daltoniens (DESIGN.md › Accessibilité).
// =========================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { reglerBrouillard } from './scene.js';

const TAILLE_DESSIN = 128; // pixels : côté de l'image du symbole

// Le tube, partagé par toutes les colonnes : posé au sol, ouvert en haut et en bas.
let geometrieTube = null;
// Le dégradé du tube, du bas (vif) vers le haut (pâle), partagé lui aussi.
let degrade = null;

/**
 * Crée une colonne, cachée au départ.
 * @param {string} couleur  ex. '#4DE3DC'
 * @param {string} symbole  'losange', 'rond', 'triangle' ou 'carre'
 * @returns {THREE.Group}  à placer avec position.set(x, 0, z) et à montrer avec visible = true
 */
export function creerColonne(couleur, symbole) {
  const C = CONFIG.COLONNES;
  if (!geometrieTube) {
    geometrieTube = new THREE.CylinderGeometry(C.rayon, C.rayon, C.hauteur, 16, 1, true);
    geometrieTube.translate(0, C.hauteur / 2, 0);
    degrade = creerDegrade();
  }

  const materiauTube = new THREE.MeshBasicMaterial({
    color: new THREE.Color(couleur).multiplyScalar(C.eclat),
    map: degrade,
    transparent: true,
    blending: THREE.AdditiveBlending, // la lumière s'ajoute à ce qui est derrière
    depthWrite: false,                // ne cache rien
    side: THREE.DoubleSide,           // on voit aussi l'intérieur du tube
  });
  // Lumière ajoutée : le brouillard l'éteint au lieu de la teinter (piège P-13), mais jamais tout à fait.
  reglerBrouillard(materiauTube, { versNoir: true, maximum: C.maxBrouillard });
  const tube = new THREE.Mesh(geometrieTube, materiauTube);

  const signe = new THREE.Sprite(new THREE.SpriteMaterial({
    map: dessinerSymbole(couleur, symbole),
    sizeAttenuation: false, // même taille à l'écran quelle que soit la distance
    fog: false,             // lisible même très loin
  }));
  signe.scale.set(C.tailleSymbole, C.tailleSymbole, 1);
  signe.position.y = C.hauteurSymbole;

  const colonne = new THREE.Group();
  colonne.name = 'colonne';
  colonne.add(tube, signe);
  colonne.visible = false;
  return colonne;
}

/** Une image de 1 × 64 pixels : blanc en bas, presque noir en haut (le noir n'ajoute rien). */
function creerDegrade() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  // Dans l'image, y = 0 est en haut ; sur le tube, le haut de l'image est en haut de la colonne.
  const d = ctx.createLinearGradient(0, 0, 0, 64);
  d.addColorStop(0, '#181818');
  d.addColorStop(0.7, '#808080');
  d.addColorStop(1, '#FFFFFF');
  ctx.fillStyle = d;
  ctx.fillRect(0, 0, 1, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Dessine le symbole dans sa couleur, cerclé de nuit pour se détacher sur le ciel comme sur les façades. */
function dessinerSymbole(couleur, symbole) {
  const canvas = document.createElement('canvas');
  canvas.width = TAILLE_DESSIN;
  canvas.height = TAILLE_DESSIN;
  const ctx = canvas.getContext('2d');
  const m = TAILLE_DESSIN / 2; // le centre
  const r = TAILLE_DESSIN * 0.38; // la « taille » de la forme

  ctx.beginPath();
  if (symbole === 'rond') {
    ctx.arc(m, m, r, 0, Math.PI * 2);
  } else if (symbole === 'carre') {
    ctx.rect(m - r * 0.85, m - r * 0.85, r * 1.7, r * 1.7);
  } else if (symbole === 'triangle') {
    ctx.moveTo(m, m - r);
    ctx.lineTo(m + r, m + r * 0.75);
    ctx.lineTo(m - r, m + r * 0.75);
  } else { // losange
    ctx.moveTo(m, m - r);
    ctx.lineTo(m + r, m);
    ctx.lineTo(m, m + r);
    ctx.lineTo(m - r, m);
  }
  ctx.closePath();
  ctx.fillStyle = couleur;
  ctx.fill();
  ctx.lineWidth = TAILLE_DESSIN * 0.06;
  ctx.strokeStyle = CONFIG.COULEURS.brouillard;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
