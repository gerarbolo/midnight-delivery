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
    vitesse: (kmh) => `${kmh} km/h · frein : flèche bas, S, ou le bouton FREIN · pause : Échap ou P`,
    essais: (liste) => `Réglages d'essai : ${liste.join(', ')}`,
    // La sortie fixée à la ligne de verrou (null : la ligne cyan n'est pas encore passée)
    sortie: (sorte) => `Prochain carrefour : ${{
      gauche: 'à gauche',
      toutDroit: 'tout droit',
      droite: 'à droite',
      demiTour: 'demi-tour',
    }[sorte] ?? 'choisir sa voie avant la ligne cyan'}`,
  },

  // Le HUD, par-dessus la 3D (M4.1)
  hud: {
    // minutes depuis 0:00 → « 23:42 » ; minuit (24 h) s'écrit « 00:00 »
    heure: (minutes) => {
      const h = Math.floor(minutes / 60) % 24;
      const m = minutes % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    },
    titreScore: 'SCORE',
    score: (points) => points.toLocaleString('fr-FR'), // 1240 → « 1 240 »
    choc: (secondes) => `-${secondes} s`, // après un choc (F-065)
    frein: 'FREIN',
    pause: 'Pause', // lu par les lecteurs d'écran : le bouton ne montre que deux barres
  },

  // La pause (provisoire : le vrai écran de pause, avec Recommencer, arrive en M5.1)
  pause: {
    titre: 'Pause',
    reprendre: 'Toucher l\'écran pour reprendre',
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
