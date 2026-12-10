// =========================================================
// plots.js — les plots de chantier (F-042).
//
// Quelques rues ont un petit chantier : des plots alignés au milieu de la rue, sur la
// voie du milieu (les voitures n'y roulent jamais). Le joueur doit passer à gauche
// (en face du trafic) ou à droite. Les rues sont tirées avec une graine : les chantiers
// sont toujours aux mêmes endroits, comme les immeubles.
// Aucun des modèles 3D n'est un plot : il est fabriqué ici, en blocs simples, comme le livreur.
// Deux dessins pour tous les plots : le plastique orange (avec son socle) et la bande qui brille.
// =========================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { MATERIAUX, colorerSommets } from './chargement.js';
import { DIRECTIONS, noeudEn } from './ville.js';
import { creerHasard } from './hasard.js';

// Largeur du socle, en part de la hauteur du plot : c'est aussi la taille du plot pour les chocs.
const SOCLE = 0.55;

/**
 * Place et dessine tous les plots.
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @returns {{ rue: number, position: number, x: number, z: number, demiTaille: number }[]}  chaque plot :
 *   sa rue, sa position dans la rue (m depuis rue.a), sa place dans la ville et la moitié de
 *   la largeur de son socle (m), pour les chocs
 */
export function creerPlots(scene, ville) {
  const plots = placerPlots(ville);
  const { plastique, bande } = fabriquerPlot();

  const corps = new THREE.InstancedMesh(plastique, MATERIAUX.corps, plots.length);
  const reflets = new THREE.InstancedMesh(bande, MATERIAUX.lumieres, plots.length);
  reflets.instanceMatrix = corps.instanceMatrix; // mêmes positions, envoyées une seule fois
  const matrice = new THREE.Matrix4();
  plots.forEach((p, k) => corps.setMatrixAt(k, matrice.makeTranslation(p.x, 0, p.z)));

  for (const mesh of [corps, reflets]) {
    mesh.name = 'plots';
    mesh.frustumCulled = false; // une centaine de petits objets : plus simple de tous les envoyer
    scene.add(mesh);
  }
  return plots;
}

/**
 * Tire les rues en chantier et aligne leurs plots, centrés sur le milieu de la rue :
 * ils restent loin des lignes de verrou des deux sens (le choix au carrefour n'est pas gêné).
 * La rue de départ du joueur n'a jamais de chantier : il y roule sur la voie du milieu.
 */
function placerPlots(ville) {
  const P = CONFIG.PLOTS;
  const hasard = creerHasard(CONFIG.VILLE.graine + 1); // une autre suite que celle des immeubles
  const { i, j, direction } = CONFIG.JOUEUR.depart;
  const rueDeDepart = noeudEn(ville, i, j).rues[direction];
  const plots = [];

  for (const rue of ville.graphe.rues) {
    if (hasard() >= P.partRues || rue.id === rueDeDepart) continue;
    const a = ville.graphe.noeuds[rue.a];
    const d = DIRECTIONS[rue.direction];
    for (let k = 0; k < P.parChantier; k++) {
      const position = rue.longueur / 2 + (k - (P.parChantier - 1) / 2) * P.espacement; // m depuis a
      plots.push({ rue: rue.id, position, x: a.x + d.dx * position, z: a.z + d.dz * position, demiTaille: (SOCLE * P.hauteur) / 2 });
    }
  }
  return plots;
}

/**
 * Un plot : un socle carré, un cône orange et, à mi-hauteur, une bande qui brille
 * (comme une bande réfléchissante prise dans les phares). Mesures en part de la hauteur.
 * @returns {{ plastique: THREE.BufferGeometry, bande: THREE.BufferGeometry }}
 */
function fabriquerPlot() {
  const h = CONFIG.PLOTS.hauteur;
  const C = CONFIG.COULEURS;
  const socle = new THREE.BoxGeometry(SOCLE * h, 0.05 * h, SOCLE * h).translate(0, 0.025 * h, 0);
  colorerSommets(socle, new THREE.Color(C.soclePlot));
  // Un cône à 8 côtés, presque pointu (un cylindre au rayon du haut presque nul).
  const cone = new THREE.CylinderGeometry(0.04 * h, 0.22 * h, 0.95 * h, 8).translate(0, 0.525 * h, 0);
  colorerSommets(cone, new THREE.Color(C.plot));
  // La bande entoure le cône entre 47 % et 63 % de la hauteur, un peu au-dessus de sa surface ;
  // c'est un tube ouvert (true) : sans couvercles, qui se verraient comme des disques blancs.
  const bande = new THREE.CylinderGeometry(0.135 * h, 0.16 * h, 0.15 * h, 8, 1, true).translate(0, 0.55 * h, 0);
  colorerSommets(bande, new THREE.Color(C.bandePlot));
  return { plastique: mergeGeometries([socle, cone]), bande };
}
