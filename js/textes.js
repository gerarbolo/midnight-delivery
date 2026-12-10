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
    // La sortie fixée à la ligne de verrou (null : la ligne cyan n'est pas encore passée)
    sortie: (sorte) => `Prochain carrefour : ${{
      gauche: 'à gauche',
      toutDroit: 'tout droit',
      droite: 'à droite',
      demiTour: 'demi-tour',
    }[sorte] ?? 'choisir sa voie avant la ligne cyan'}`,
  },

  // Affichage provisoire en haut à droite (M3.2, remplacé par le vrai HUD en M4.1)
  hud: {
    // minutes depuis 0:00 → « 23:42 » ; minuit (24 h) s'écrit « 00:00 »
    heure: (minutes) => {
      const h = Math.floor(minutes / 60) % 24;
      const m = minutes % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    },
    score: (points) => `${points.toLocaleString('fr-FR')} pts`,
    caseVide: '–',
    choc: (secondes) => `-${secondes} s`, // après un choc (F-065)
  },

  // Message de fin, à minuit (provisoire : écran de résultat en M5.1)
  fin: {
    titre: 'Minuit !',
    bilan: (livres, points) => `${livres} colis livré${livres > 1 ? 's' : ''} · ${points.toLocaleString('fr-FR')} points`,
    rejouer: 'Toucher l\'écran pour rejouer',
  },

  // Les symboles des couleurs de jeu, écrits comme du texte (CONFIG.SYMBOLES)
  symboles: { losange: '◆', rond: '●', triangle: '▲', carre: '■' },

  erreur: (message) => `Erreur : ${message}`,
};
