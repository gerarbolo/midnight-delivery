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
      // On garde l'erreur d'origine : fichier absent (404, piège P-02) ou fichier abîmé ?
      console.error(erreur);
      throw new Error(TEXTES.chargement.erreur(reglage.fichier), { cause: erreur });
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

/**
 * Crée `nombre` exemplaires d'un modèle dessinés en 2 dessins seulement (InstancedMesh) :
 * le corps et les lumières, qui partagent la même liste de positions (envoyée une seule fois).
 * Three.js ne sait pas trier les exemplaires un par un (piège P-12) : c'est à celui qui les
 * utilise de ne garder que ceux qui se voient, avec garderExemplaires().
 * @returns {{ corps: THREE.InstancedMesh, lumieres: THREE.InstancedMesh|null }}
 */
export function creerExemplaires(scene, modele, nombre) {
  const corps = new THREE.InstancedMesh(modele.geometrieCorps, MATERIAUX.corps, nombre);
  const lumieres = modele.geometrieLumieres
    ? new THREE.InstancedMesh(modele.geometrieLumieres, MATERIAUX.lumieres, nombre)
    : null;
  if (lumieres) lumieres.instanceMatrix = corps.instanceMatrix; // mêmes positions
  for (const mesh of [corps, lumieres]) {
    if (!mesh) continue;
    mesh.name = modele.nom;
    mesh.frustumCulled = false; // le tri est fait par celui qui les utilise
    scene.add(mesh);
  }
  return { corps, lumieres };
}

/**
 * Après avoir recopié les matrices des exemplaires visibles au début de la liste :
 * n'en dessine que `nombre`, et rien du tout s'il n'y en a aucun.
 * @param {{ corps: THREE.InstancedMesh, lumieres: THREE.InstancedMesh|null }} exemplaires
 */
export function garderExemplaires({ corps, lumieres }, nombre) {
  for (const mesh of [corps, lumieres]) {
    if (!mesh) continue;
    mesh.count = nombre;
    mesh.visible = nombre > 0;
  }
  corps.instanceMatrix.needsUpdate = true; // une seule liste pour les deux
}

// ---------------------------------------------------------
// Préparation d'un modèle (étapes 1 à 3 décrites en haut du fichier)
// ---------------------------------------------------------

/** Prépare un modèle chargé : tri des pièces (étapes 1 et 3), fusion (étape 2), puis mise en place. */
function preparerModele(nom, racine, reglage) {
  const { morceauxCorps, morceauxLumieres } = trierPieces(nom, racine, reglage);

  const geometrieCorps = mergeGeometries(morceauxCorps);
  const geometrieLumieres = morceauxLumieres.length > 0 ? mergeGeometries(morceauxLumieres) : null;
  // Les morceaux ont été recopiés dans la fusion : on libère leur mémoire.
  [...morceauxCorps, ...morceauxLumieres].forEach((g) => g.dispose());

  const taille = poserAuSol([geometrieCorps, geometrieLumieres], reglage.echelle);
  return { nom, geometrieCorps, geometrieLumieres, taille };
}

/**
 * Parcourt les pièces du modèle : retire celles à masquer, colore les sommets des autres
 * et les range en deux tas, corps et lumières. Signale les noms de config.js introuvables.
 * @returns {{ morceauxCorps: THREE.BufferGeometry[], morceauxLumieres: THREE.BufferGeometry[] }}
 */
function trierPieces(nom, racine, reglage) {
  racine.updateMatrixWorld(true); // calcule la position finale de chaque pièce

  const couleursLumieres = lireLumieres(nom, reglage.lumieres);
  const morceauxCorps = [];
  const morceauxLumieres = [];
  const lumieresTrouvees = new Set();
  const piecesMasquees = new Set();

  racine.traverse((piece) => {
    if (!piece.isMesh) return;
    if (reglage.masquer.includes(piece.name)) {
      piecesMasquees.add(piece.name);
      return;
    }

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
  for (const nomPiece of reglage.masquer) {
    if (!piecesMasquees.has(nomPiece)) {
      console.warn(`Modèle « ${nom} » : pièce à masquer « ${nomPiece} » introuvable (voir CONFIG.MODELES)`);
    }
  }

  return { morceauxCorps, morceauxLumieres };
}

/**
 * Mise en place : pose le modèle au sol (y = 0), le centre, puis le met à l'échelle.
 * Corps et lumières bougent ensemble, pour que les phares restent à leur place.
 * @param {(THREE.BufferGeometry|null)[]} geometries  corps, puis lumières (null s'il n'y en a pas)
 * @returns {THREE.Vector3} taille finale en m : largeur (x), hauteur (y), longueur (z)
 */
function poserAuSol(geometries, echelle) {
  const presentes = geometries.filter((g) => g !== null);
  const boite = new THREE.Box3();
  for (const g of presentes) boite.union(new THREE.Box3().setFromBufferAttribute(g.attributes.position));

  const centre = boite.getCenter(new THREE.Vector3());
  for (const g of presentes) {
    g.translate(-centre.x, -boite.min.y, -centre.z);
    g.scale(echelle, echelle, echelle);
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
  return boite.getSize(new THREE.Vector3()).multiplyScalar(echelle);
}

/**
 * Transforme { phare: ['headlamps'], gyrophare: [...] } en une table
 * « nom de pièce → couleur » (null pour garder la couleur d'origine).
 * @param {string} nom  nom du modèle, pour les messages d'avertissement
 */
function lireLumieres(nom, lumieres) {
  const table = new Map();
  for (const [sorte, pieces] of Object.entries(lumieres)) {
    // Une sorte mal écrite (« feuxArriere ») donnerait du blanc sans prévenir : on la signale et on l'ignore.
    if (sorte !== 'gyrophare' && !(sorte in CONFIG.COULEURS)) {
      console.warn(`Modèle « ${nom} » : sorte de lumière « ${sorte} » inconnue (voir CONFIG.COULEURS)`);
      continue;
    }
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

/**
 * Remplit l'attribut « color » : chaque sommet reçoit la couleur de sa pièce.
 * Exportée pour les objets fabriqués dans le code (livreur.js), qui utilisent les mêmes matériaux.
 * @param {THREE.Color} couleur
 */
export function colorerSommets(geometrie, couleur) {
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
