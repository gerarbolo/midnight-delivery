// =========================================================
// textes.js — TOUS les textes affichés à l'écran (français).
// Les regrouper ici permettra de traduire le jeu sans toucher au reste.
// =========================================================

export const TEXTES = {
  titre: 'Midnight Delivery',

  chargement: {
    enCours: 'Chargement…',
    progression: (charges, total) => `Chargement des modèles : ${charges} / ${total}`,
    erreur: (fichier) => `Impossible de charger ${fichier}`,
  },

  infos: {
    // Panneau de contrôle en haut à gauche (développement)
    ligne: (revision, ips, dessins, triangles) =>
      `Three.js r${revision} · ${ips} images/s · ${dessins} dessins · ${triangles} triangles`,
    vue: (nom) => `Vue : ${nom} (toucher l'écran ou touche V pour changer)`,
    vitrine: 'Vitrine des modèles',
  },

  erreur: (message) => `Erreur : ${message}`,
};
