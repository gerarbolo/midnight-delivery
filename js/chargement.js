// =========================================================
// chargement.js — chargement et préparation des modèles 3D.
//
// Un modèle brut contient 30 à 80 pièces, chacune avec sa couleur :
// le téléphone devrait faire 30 à 80 « dessins » par modèle, beaucoup trop.
// On le prépare donc pour n'en faire que 2 :
//   1. la couleur de chaque pièce est recopiée dans ses sommets ;
//   2. toutes les pièces sont fusionnées en un seul objet « corps » ;
//   3. les pièces lumineuses (fenêtres, phares…) sont fusionnées à part,
//      avec un matériau qui brille, pour pouvoir les allumer et les éteindre.
// =========================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from './config.js';
import { TEXTES } from './textes.js';

const DOSSIER_MODELES = 'assets/modeles/';

// Deux matériaux seulement, partagés par TOUS les modèles.
// vertexColors : la couleur est lue dans les sommets (étape 1).
export const MATERIAUX = {
  // Le corps réagit aux lumières de la scène (Lambert : l'éclairage le moins coûteux).
  corps: new THREE.MeshLambertMaterial({ vertexColors: true }),
  // Les pièces lumineuses ignorent l'éclairage : elles gardent leur couleur pleine, comme si elles brillaient.
  lumieres: new THREE.MeshBasicMaterial({ vertexColors: true }),
};

/**
 * Charge et prépare tous les modèles listés dans CONFIG.MODELES.
 * @param {(charges: number, total: number) => void} surProgression  appelée après chaque modèle chargé
 * @returns {Promise<Object>} les modèles préparés, rangés par nom (ex. modeles.scooter)
 */
export async function chargerModeles(surProgression) {
  const chargeur = new GLTFLoader();
  const noms = Object.keys(CONFIG.MODELES);
  const modeles = {};
  let charges = 0;

  // Les 19 fichiers sont demandés en même temps : c'est plus rapide qu'un par un.
  await Promise.all(noms.map(async (nom) => {
    const reglage = CONFIG.MODELES[nom];
    let gltf;
    try {
      gltf = await chargeur.loadAsync(DOSSIER_MODELES + reglage.fichier);
    } catch (erreur) {
      throw new Error(TEXTES.chargement.erreur(reglage.fichier));
    }
    modeles[nom] = preparerModele(nom, gltf.scene, reglage);
    charges++;
    surProgression(charges, noms.length);
  }));

  return modeles;
}

/**
 * Crée un objet 3D affichable à partir d'un modèle préparé.
 * Les géométries ne sont pas copiées : 100 voitures identiques partagent la même mémoire.
 * @returns {THREE.Group}
 */
export function creerObjet(modele) {
  const groupe = new THREE.Group();
  groupe.name = modele.nom;
  groupe.add(new THREE.Mesh(modele.geometrieCorps, MATERIAUX.corps));
  if (modele.geometrieLumieres) {
    groupe.add(new THREE.Mesh(modele.geometrieLumieres, MATERIAUX.lumieres));
  }
  return groupe;
}

// ---------------------------------------------------------
// Préparation d'un modèle (étapes 1 à 3 décrites en haut du fichier)
// ---------------------------------------------------------

function preparerModele(nom, racine, reglage) {
  racine.updateMatrixWorld(true); // calcule la position finale de chaque pièce

  const couleursLumieres = lireLumieres(reglage.lumieres);
  const morceauxCorps = [];
  const morceauxLumieres = [];
  const lumieresTrouvees = new Set();

  racine.traverse((piece) => {
    if (!piece.isMesh) return;
    if (reglage.masquer.includes(piece.name)) return;

    const geometrie = preparerGeometrie(piece);
    const estLumiere = couleursLumieres.has(piece.name);

    if (estLumiere) {
      // null = « garder la couleur d'origine » (gyrophares)
      const couleur = couleursLumieres.get(piece.name) ?? piece.material.color;
      colorerSommets(geometrie, couleur);
      morceauxLumieres.push(geometrie);
      lumieresTrouvees.add(piece.name);
    } else {
      colorerSommets(geometrie, piece.material.color);
      morceauxCorps.push(geometrie);
    }
  });

  // Une faute de frappe dans config.js se voit tout de suite dans la console.
  for (const nomPiece of couleursLumieres.keys()) {
    if (!lumieresTrouvees.has(nomPiece)) {
      console.warn(`Modèle « ${nom} » : pièce lumineuse « ${nomPiece} » introuvable (voir CONFIG.MODELES)`);
    }
  }

  const geometrieCorps = mergeGeometries(morceauxCorps);
  const geometrieLumieres = morceauxLumieres.length > 0 ? mergeGeometries(morceauxLumieres) : null;
  // Les morceaux ont été recopiés dans la fusion : on libère leur mémoire.
  [...morceauxCorps, ...morceauxLumieres].forEach((g) => g.dispose());

  // Mise en place : posé au sol (y = 0), centré, puis mis à l'échelle.
  const boite = new THREE.Box3().setFromBufferAttribute(geometrieCorps.attributes.position);
  if (geometrieLumieres) {
    boite.union(new THREE.Box3().setFromBufferAttribute(geometrieLumieres.attributes.position));
  }
  const centre = boite.getCenter(new THREE.Vector3());
  for (const g of [geometrieCorps, geometrieLumieres]) {
    if (!g) continue;
    g.translate(-centre.x, -boite.min.y, -centre.z);
    g.scale(reglage.echelle, reglage.echelle, reglage.echelle);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }

  const triangles = (geometrieCorps.attributes.position.count +
    (geometrieLumieres ? geometrieLumieres.attributes.position.count : 0)) / 3;

  return {
    nom,
    geometrieCorps,
    geometrieLumieres,
    taille: boite.getSize(new THREE.Vector3()).multiplyScalar(reglage.echelle), // m : largeur (x), hauteur (y), longueur (z)
    triangles,
  };
}

/**
 * Transforme { phare: ['headlamps'], gyrophare: [...] } en une table
 * « nom de pièce → couleur » (null pour garder la couleur d'origine).
 */
function lireLumieres(lumieres) {
  const table = new Map();
  for (const [sorte, pieces] of Object.entries(lumieres)) {
    const couleur = sorte === 'gyrophare' ? null : new THREE.Color(CONFIG.COULEURS[sorte]);
    for (const nomPiece of pieces) table.set(nomPiece, couleur);
  }
  return table;
}

/**
 * Copie la géométrie d'une pièce, la place à sa position finale
 * et ne garde que ce qui sert : position et normale (orientation des faces).
 */
function preparerGeometrie(piece) {
  let geometrie = piece.geometry.clone();
  geometrie.applyMatrix4(piece.matrixWorld);

  // Toutes les pièces doivent avoir la même forme pour être fusionnées :
  // certaines ont un « index » (sommets partagés), d'autres non. On les met toutes sans index.
  if (geometrie.index) geometrie = geometrie.toNonIndexed();

  // Les coordonnées de texture (uv) ne servent à rien : aucun modèle n'a de texture.
  for (const nomAttribut of Object.keys(geometrie.attributes)) {
    if (nomAttribut !== 'position' && nomAttribut !== 'normal') geometrie.deleteAttribute(nomAttribut);
  }

  // Une pièce « en miroir » (échelle négative, ex. la roue droite copiée de la gauche)
  // a ses faces retournées après applyMatrix4 : on remet les triangles à l'endroit.
  if (piece.matrixWorld.determinant() < 0) retournerTriangles(geometrie);

  return geometrie;
}

/** Remplit l'attribut « color » : chaque sommet reçoit la couleur de sa pièce. */
function colorerSommets(geometrie, couleur) {
  const nombre = geometrie.attributes.position.count;
  const couleurs = new Float32Array(nombre * 3);
  for (let i = 0; i < nombre; i++) {
    couleurs[i * 3] = couleur.r;
    couleurs[i * 3 + 1] = couleur.g;
    couleurs[i * 3 + 2] = couleur.b;
  }
  geometrie.setAttribute('color', new THREE.BufferAttribute(couleurs, 3));
}

/** Échange le 2e et le 3e sommet de chaque triangle, pour que la face regarde à nouveau vers l'extérieur. */
function retournerTriangles(geometrie) {
  for (const attribut of Object.values(geometrie.attributes)) {
    const t = attribut.itemSize;
    const a = attribut.array;
    for (let triangle = 0; triangle < attribut.count; triangle += 3) {
      const s2 = (triangle + 1) * t;
      const s3 = (triangle + 2) * t;
      for (let k = 0; k < t; k++) {
        const temp = a[s2 + k];
        a[s2 + k] = a[s3 + k];
        a[s3 + k] = temp;
      }
    }
  }
}
