// =========================================================
// ville.js — la ville : grille de carrefours, graphe des rues,
// routes, trottoirs et marquages au sol.
//
// Le graphe (F-020) :
//   - un « nœud » = un carrefour, repéré par sa colonne i et sa ligne j ;
//   - une « rue » = le segment entre deux carrefours voisins.
// Le scooter et le trafic rouleront sur ce graphe (conduite sur rails, M2).
//
// Repère : la ville est centrée sur (0, 0). Le nord est vers -z,
// c'est-à-dire en haut de l'écran dans la vue de dessus.
//
// Les bâtiments sont dans batiments.js, les réverbères dans reverberes.js.
// =========================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';

/** Les 4 directions : de combien de carrefours on avance en i (dx) et en j (dz). */
export const DIRECTIONS = {
  nord: { dx: 0, dz: -1 },
  est: { dx: 1, dz: 0 },
  sud: { dx: 0, dz: 1 },
  ouest: { dx: -1, dz: 0 },
};

/**
 * Construit la ville et l'ajoute à la scène.
 * @returns {{ graphe: Object, dimensions: Object }}
 */
export function creerVille(scene) {
  const ville = { graphe: creerGraphe(), dimensions: calculerDimensions() };

  // 3 dessins pour toutes les rues de la ville : sol, trottoirs, marquages.
  scene.add(creerSol(ville.dimensions));
  scene.add(creerTrottoirs(ville));
  scene.add(creerMarquages(ville));

  return ville;
}

/** Le carrefour de la colonne i (d'ouest en est) et de la ligne j (du nord au sud). */
export function noeudEn(ville, i, j) {
  return ville.graphe.noeuds[j * CONFIG.VILLE.carrefours + i];
}

/**
 * Les pâtés de maisons : un entre les carrefours (i, j) et (i + 1, j + 1),
 * rangés ligne par ligne du nord au sud, et d'ouest en est dans chaque ligne.
 * @returns {{ i: number, j: number, x0: number, x1: number, z0: number, z1: number }[]}
 *   bords du pâté au ras des routes (m)
 */
export function listerPates(ville) {
  const n = CONFIG.VILLE.carrefours;
  const demiRoute = ville.dimensions.largeurRoute / 2;
  const pates = [];
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const a = noeudEn(ville, i, j);
      const b = noeudEn(ville, i + 1, j + 1);
      pates.push({ i, j, x0: a.x + demiRoute, x1: b.x - demiRoute, z0: a.z + demiRoute, z1: b.z - demiRoute });
    }
  }
  return pates;
}

/**
 * Le repère d'une rue, pour placer des choses le long d'elle sans se soucier de son orientation :
 *   u = position le long de la rue (en m, mêmes valeurs que x pour une rue est-ouest, que z pour une rue nord-sud) ;
 *   v = écart en travers depuis le milieu de la rue (en m ; négatif = côté nord ou ouest).
 * @returns {{ debut: number, fin: number, versXZ: (u: number, v: number) => { x: number, z: number } }}
 *   debut et fin : valeurs de u au bord des deux carrefours
 */
export function repereDeRue(ville, rue) {
  const a = ville.graphe.noeuds[rue.a];
  const b = ville.graphe.noeuds[rue.b];
  const demiRoute = ville.dimensions.largeurRoute / 2;
  const leLongDeX = rue.direction === 'est';
  const milieu = leLongDeX ? a.z : a.x;
  return {
    debut: (leLongDeX ? a.x : a.z) + demiRoute,
    fin: (leLongDeX ? b.x : b.z) - demiRoute,
    versXZ: (u, v) => (leLongDeX ? { x: u, z: milieu + v } : { x: milieu + v, z: u }),
  };
}

// ---------------------------------------------------------
// Le graphe des rues
// ---------------------------------------------------------

/**
 * Crée les carrefours (nœuds) et les rues qui les relient.
 * Chaque carrefour connaît, pour chaque direction, son voisin et la rue qui y mène
 * (null en bord de ville : c'est là que le demi-tour sera possible, F-015).
 */
function creerGraphe() {
  const n = CONFIG.VILLE.carrefours;
  const L = CONFIG.VILLE.longueurRue;
  const centre = (n - 1) / 2; // décalage pour que la ville soit centrée sur (0, 0)

  const noeuds = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      noeuds.push({
        id: j * n + i, // le carrefour (i, j) est toujours noeuds[j * n + i]
        i,
        j,
        x: (i - centre) * L, // m
        z: (j - centre) * L, // m
        voisins: { nord: null, est: null, sud: null, ouest: null }, // id du carrefour voisin
        rues: { nord: null, est: null, sud: null, ouest: null },    // id de la rue qui y mène
      });
    }
  }

  // Chaque rue n'est créée qu'une fois : en partant de chaque carrefour vers l'est et vers le sud.
  const rues = [];
  const opposee = { est: 'ouest', sud: 'nord' };
  for (const noeud of noeuds) {
    for (const direction of ['est', 'sud']) {
      const i = noeud.i + DIRECTIONS[direction].dx;
      const j = noeud.j + DIRECTIONS[direction].dz;
      if (i >= n || j >= n) continue; // bord de la ville : pas de rue de ce côté

      const voisin = noeuds[j * n + i];
      const rue = {
        id: rues.length,
        a: noeud.id,   // carrefour de départ (à l'ouest ou au nord)
        b: voisin.id,  // carrefour d'arrivée (à l'est ou au sud)
        direction,     // sens de a vers b : 'est' ou 'sud'
        longueur: L,   // m, d'un centre de carrefour à l'autre
      };
      rues.push(rue);

      noeud.voisins[direction] = voisin.id;
      noeud.rues[direction] = rue.id;
      voisin.voisins[opposee[direction]] = noeud.id;
      voisin.rues[opposee[direction]] = rue.id;
    }
  }

  return { noeuds, rues };
}

/** Les mesures utiles de la ville, calculées une fois à partir de config.js (en m). */
function calculerDimensions() {
  const V = CONFIG.VILLE;
  const largeurRoute = V.voies * V.largeurVoie;
  const ecart = (V.carrefours - 1) * V.longueurRue; // du premier au dernier carrefour
  return {
    largeurRoute,
    // Bord extérieur des rues du bord : la route s'arrête ici, le cadre de trottoir commence.
    bordRoutes: ecart / 2 + largeurRoute / 2,
    // Demi-côté de toute la ville, cadre compris : le sol va de -limite à +limite.
    limite: ecart / 2 + largeurRoute / 2 + V.bordure,
  };
}

// ---------------------------------------------------------
// Le dessin : sol, trottoirs, marquages
// ---------------------------------------------------------

/** Le sol en asphalte : là où il n'y a pas de trottoir, c'est la route. */
function creerSol(dimensions) {
  const cote = dimensions.limite * 2;
  const sol = new THREE.Mesh(
    new THREE.PlaneGeometry(cote, cote),
    new THREE.MeshLambertMaterial({ color: CONFIG.COULEURS.sol }),
  );
  sol.rotation.x = -Math.PI / 2; // le plan est vertical à la création : on le couche
  sol.name = 'sol';
  return sol;
}

/**
 * Les pâtés de maisons : une dalle un peu surélevée entre quatre carrefours,
 * plus un cadre tout autour de la ville. Tout est fusionné en un seul objet.
 */
function creerTrottoirs(ville) {
  // Une dalle par pâté, bord à bord avec les routes.
  const dalles = listerPates(ville).map((p) => creerDalle(p.x0, p.x1, p.z0, p.z1));

  // Le cadre : 4 bandes autour de la ville. Les bandes est et ouest s'arrêtent
  // aux bandes nord et sud, pour que deux dalles ne se superposent pas (scintillement).
  const { bordRoutes, limite } = ville.dimensions;
  dalles.push(creerDalle(-limite, limite, -limite, -bordRoutes));          // nord
  dalles.push(creerDalle(-limite, limite, bordRoutes, limite));            // sud
  dalles.push(creerDalle(-limite, -bordRoutes, -bordRoutes, bordRoutes)); // ouest
  dalles.push(creerDalle(bordRoutes, limite, -bordRoutes, bordRoutes));   // est

  const geometrie = mergeGeometries(dalles);
  dalles.forEach((d) => d.dispose());

  const trottoirs = new THREE.Mesh(geometrie, new THREE.MeshLambertMaterial({ color: CONFIG.COULEURS.trottoir }));
  trottoirs.name = 'trottoirs';
  return trottoirs;
}

/** Une dalle de trottoir posée au sol, de xMin à xMax et de zMin à zMax (m). */
function creerDalle(xMin, xMax, zMin, zMax) {
  const hauteur = CONFIG.VILLE.hauteurTrottoir;
  const dalle = new THREE.BoxGeometry(xMax - xMin, hauteur, zMax - zMin);
  dalle.translate((xMin + xMax) / 2, hauteur / 2, (zMin + zMax) / 2);
  return dalle;
}

/**
 * Les marquages de toutes les rues, fusionnés en un seul objet :
 *   - des tirets entre les voies ;
 *   - une ligne de verrou en travers de la rue, distanceVerrou mètres avant
 *     le bord de chaque carrefour (une à chaque bout, pour les deux sens).
 * Ils sont posés juste au-dessus de l'asphalte et ignorent l'éclairage, pour rester lisibles la nuit.
 */
function creerMarquages(ville) {
  const V = CONFIG.VILLE;
  const demiRoute = ville.dimensions.largeurRoute / 2;
  const couleurTiret = new THREE.Color(CONFIG.COULEURS.marquage);
  const couleurVerrou = new THREE.Color(CONFIG.COULEURS.verrou);
  const positions = [];
  const couleurs = [];

  for (const rue of ville.graphe.rues) {
    // On travaille « le long de la rue » (u) et « en travers » (v), puis on convertit en x et z.
    const { debut, fin, versXZ } = repereDeRue(ville, rue);
    const ajouter = (u0, u1, v0, v1, couleur) => {
      const p = versXZ(u0, v0);
      const q = versXZ(u1, v1);
      const bords = { x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) };
      ajouterRectangle(positions, couleurs, bords, couleur);
    };

    // Tirets : une ligne entre chaque paire de voies voisines.
    for (let k = 1; k < V.voies; k++) {
      const v = -demiRoute + k * V.largeurVoie;
      for (let u = debut + V.espaceTiret / 2; u + V.longueurTiret <= fin; u += V.longueurTiret + V.espaceTiret) {
        ajouter(u, u + V.longueurTiret, v - V.largeurLigne / 2, v + V.largeurLigne / 2, couleurTiret);
      }
    }

    // Lignes de verrou : en roulant vers b, on franchit celle qui est proche de b, et inversement.
    const e = V.epaisseurVerrou;
    ajouter(fin - V.distanceVerrou - e / 2, fin - V.distanceVerrou + e / 2, -demiRoute, demiRoute, couleurVerrou);
    ajouter(debut + V.distanceVerrou - e / 2, debut + V.distanceVerrou + e / 2, -demiRoute, demiRoute, couleurVerrou);
  }

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometrie.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));

  const marquages = new THREE.Mesh(geometrie, new THREE.MeshBasicMaterial({ vertexColors: true }));
  marquages.position.y = 0.02; // 2 cm au-dessus de l'asphalte, pour ne pas se mélanger avec lui
  marquages.name = 'marquages';
  return marquages;
}

/**
 * Ajoute un rectangle à plat (2 triangles tournés vers le ciel) de x0 à x1 et de z0 à z1 (x0 < x1, z0 < z1).
 * L'ordre des sommets compte : vu d'en haut, il doit tourner dans le sens inverse des aiguilles d'une montre.
 */
function ajouterRectangle(positions, couleurs, { x0, x1, z0, z1 }, couleur) {
  positions.push(
    x0, 0, z0, x0, 0, z1, x1, 0, z1, // 1er triangle
    x0, 0, z0, x1, 0, z1, x1, 0, z0, // 2e triangle
  );
  for (let s = 0; s < 6; s++) couleurs.push(couleur.r, couleur.g, couleur.b);
}
