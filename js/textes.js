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
    vue: (dessus) => `Vue : ${dessus ? 'dessus' : 'joueur'} (touche V pour changer)`,
    vitesse: (kmh) => `${kmh} km/h · frein : flèche bas, S, ou un doigt sur la moitié droite`,
    essais: (liste) => `Réglages d'essai : ${liste.join(', ')}`,
    // Les cases de la sacoche : le symbole du colis, ou un tiret si la case est vide
    sacoche: (symboles) => `Sacoche : ${symboles.map((s) => s ?? '–').join(' ')} (dépôts : colonnes cyan ◆)`,
    // La sortie fixée à la ligne de verrou (null : la ligne cyan n'est pas encore passée)
    sortie: (sorte) => `Prochain carrefour : ${{
      gauche: 'à gauche',
      toutDroit: 'tout droit',
      droite: 'à droite',
      demiTour: 'demi-tour',
    }[sorte] ?? 'choisir sa voie avant la ligne cyan'}`,
  },

  // Les symboles des couleurs de jeu, écrits comme du texte (CONFIG.SYMBOLES)
  symboles: { losange: '◆', rond: '●', triangle: '▲', carre: '■' },

  erreur: (message) => `Erreur : ${message}`,
};
