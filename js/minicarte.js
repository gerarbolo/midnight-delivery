// =========================================================
// minicarte.js — la mini-carte en haut à droite (F-063, F-036).
//
// Un canvas 2D (dessin à plat, sans 3D), redessiné à chaque image :
//   - les rues, vues d'avion ;
//   - les dépôts (◆ cyan) et les colis de la sacoche (● ▲ ■ dans leur couleur) ;
//     la destination du guidage est plus grande et cerclée de blanc ;
//   - le scooter, une flèche cyan, toujours au centre et pointée vers le haut.
// La carte tourne avec le scooter : le haut, c'est devant lui. Gauche sur la carte = gauche
// dans la rue. Un symbole plus loin que la carte reste collé au bord, dans sa direction.
// Toucher un symbole le choisit comme destination.
// =========================================================

import { CONFIG } from './config.js';
import { tracerSymbole } from './symboles.js';

/**
 * @param {HTMLCanvasElement} canvas  le canvas de la mini-carte (#mini-carte)
 * @param {{ graphe: Object, dimensions: Object }} ville  ce que renvoie creerVille()
 * @param {(adresse: Object) => void} choisir  appelée avec l'adresse du symbole touché
 * @returns {{ dessiner: (scooter: Object, sacoche: (Object|null)[], depots: Object[], destination: Object|null) => void }}
 */
export function creerMiniCarte(canvas, ville, choisir) {
  const M = CONFIG.MINICARTE;
  // Sur un écran très fin (2 ou 3 pixels réels par pixel CSS), on dessine plus fin pour rester net ;
  // plafonné à 2 : au-delà, la différence ne se voit pas et coûte plus cher.
  const finesse = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(M.taille * finesse);
  canvas.height = canvas.width;
  canvas.style.width = `${M.taille}px`; // la taille à l'écran, elle, en px CSS
  canvas.style.height = `${M.taille}px`;
  const ctx = canvas.getContext('2d');
  let reperes = []; // les symboles de la dernière image : { x, y } en px CSS dans la carte, et leur adresse

  canvas.addEventListener('pointerdown', (e) => {
    const cadre = canvas.getBoundingClientRect();
    const touche = plusProche(reperes, e.clientX - cadre.left, e.clientY - cadre.top);
    if (touche) choisir(touche.adresse);
  });

  return {
    /**
     * @param {THREE.Object3D} scooter  sa position (x, z) et son cap (rotation.y)
     * @param {(Object|null)[]} sacoche  ce que renvoie missions.sacoche()
     * @param {Object[]} depots  ce que renvoie missions.depots()
     * @param {Object|null} destination  l'adresse visée par le guidage
     */
    dessiner(scooter, sacoche, depots, destination) {
      const vue = projection(scooter);
      ctx.setTransform(finesse, 0, 0, finesse, 0, 0); // on dessine ensuite en px CSS
      ctx.clearRect(0, 0, M.taille, M.taille);        // le fond nuit est celui du CSS
      dessinerRues(ctx, ville, vue, finesse);
      reperes = [
        ...depots.map((adresse) => ({ adresse, couleur: CONFIG.COULEURS.joueur, symbole: CONFIG.SYMBOLES.depot })),
        ...sacoche.map((colis, k) => colis && {
          adresse: colis.adresse, couleur: CONFIG.COULEURS.colis[k], symbole: CONFIG.SYMBOLES.colis[k],
        }).filter(Boolean),
      ].map((repere) => ({ ...repere, ...dansLaCarte(vue.versCarte(repere.adresse)) }));
      // La destination en dernier : par-dessus les autres si deux symboles se chevauchent.
      const autres = reperes.filter((r) => r.adresse !== destination);
      for (const repere of autres) dessinerRepere(ctx, repere, M.rayonSymbole, false);
      const vise = reperes.find((r) => r.adresse === destination);
      if (vise) dessinerRepere(ctx, vise, M.rayonSymbole * M.agrandiDestination, true);
      dessinerScooter(ctx);
    },
  };
}

/**
 * Le passage des coordonnées de la ville (x, z en m) à celles de la carte (px CSS) :
 * le scooter au centre, son cap vers le haut, CONFIG.MINICARTE.largeurVue m d'un bord à l'autre.
 * En faisant le calcul : un point à `devant` m devant le scooter et `aDroite` m à sa droite
 * va en (centre + aDroite × e, centre − devant × e), e étant l'échelle en px par m.
 * @returns {{ a, b, c, d, e, f: number, versCarte: ({ x, z }) => { x: number, y: number } }}
 *   a…f : les 6 nombres que demande ctx.setTransform (x carte = a·x + c·z + e, y carte = b·x + d·z + f)
 */
function projection(scooter) {
  const M = CONFIG.MINICARTE;
  const echelle = M.taille / M.largeurVue; // px par m
  const centre = M.taille / 2;
  const cap = scooter.rotation.y; // devant = (sin cap, cos cap) ; à droite = (−cos cap, sin cap)
  const a = -echelle * Math.cos(cap);
  const c = echelle * Math.sin(cap);
  const b = -echelle * Math.sin(cap);
  const d = -echelle * Math.cos(cap);
  const { x, z } = scooter.position;
  const e = centre - (a * x + c * z);
  const f = centre - (b * x + d * z);
  return { a, b, c, d, e, f, versCarte: (p) => ({ x: a * p.x + c * p.z + e, y: b * p.x + d * p.z + f }) };
}

/** Un point hors de la carte est ramené sur son bord (à margeBord px), dans la même direction depuis le centre. */
function dansLaCarte({ x, y }) {
  const M = CONFIG.MINICARTE;
  const centre = M.taille / 2;
  const limite = centre - M.margeBord;
  const dx = x - centre;
  const dy = y - centre;
  const plusLoin = Math.max(Math.abs(dx), Math.abs(dy)); // le carré : la plus grande des deux distances
  if (plusLoin <= limite) return { x, y };
  return { x: centre + (dx * limite) / plusLoin, y: centre + (dy * limite) / plusLoin };
}

/** Les rues : un trait épais de la largeur de la route par rue, d'un carrefour à l'autre. */
function dessinerRues(ctx, ville, vue, finesse) {
  const { noeuds, rues } = ville.graphe;
  // On dessine en mètres de ville : c'est la transformation qui tourne et réduit le dessin.
  ctx.setTransform(vue.a * finesse, vue.b * finesse, vue.c * finesse, vue.d * finesse, vue.e * finesse, vue.f * finesse);
  ctx.beginPath();
  for (const rue of rues) {
    const debut = noeuds[rue.a];
    const fin = noeuds[rue.b];
    ctx.moveTo(debut.x, debut.z);
    ctx.lineTo(fin.x, fin.z);
  }
  ctx.lineWidth = ville.dimensions.largeurRoute; // m
  ctx.lineCap = 'square'; // les bouts dépassent d'une demi-largeur : les carrefours sont remplis
  ctx.strokeStyle = CONFIG.COULEURS.rueCarte;
  ctx.stroke();
  ctx.setTransform(finesse, 0, 0, finesse, 0, 0); // retour aux px CSS
}

/** Un symbole (◆ ● ▲ ■), cerclé de nuit ; la destination a en plus un cercle blanc. */
function dessinerRepere(ctx, repere, rayon, estDestination) {
  if (estDestination) {
    ctx.beginPath();
    ctx.arc(repere.x, repere.y, rayon + 4, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = CONFIG.COULEURS.texte;
    ctx.stroke();
  }
  tracerSymbole(ctx, repere.symbole, repere.x, repere.y, rayon);
  ctx.fillStyle = repere.couleur;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = CONFIG.COULEURS.brouillard;
  ctx.stroke();
}

/** Le scooter : une flèche cyan au centre, pointée vers le haut (la carte tourne, pas lui). */
function dessinerScooter(ctx) {
  const M = CONFIG.MINICARTE;
  const centre = M.taille / 2;
  const t = M.tailleScooter;
  ctx.beginPath();
  ctx.moveTo(centre, centre - t);                // la pointe
  ctx.lineTo(centre + t * 0.7, centre + t * 0.8);
  ctx.lineTo(centre, centre + t * 0.4);          // l'encoche à l'arrière
  ctx.lineTo(centre - t * 0.7, centre + t * 0.8);
  ctx.closePath();
  ctx.fillStyle = CONFIG.COULEURS.joueur;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = CONFIG.COULEURS.brouillard;
  ctx.stroke();
}

/** Le repère le plus proche du doigt, s'il est à moins de rayonToucher px ; sinon null. */
function plusProche(reperes, x, y) {
  let meilleur = null;
  let meilleureDistance = CONFIG.MINICARTE.rayonToucher;
  for (const repere of reperes) {
    const distance = Math.hypot(repere.x - x, repere.y - y);
    if (distance <= meilleureDistance) {
      meilleur = repere;
      meilleureDistance = distance;
    }
  }
  return meilleur;
}
