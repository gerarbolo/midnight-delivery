// =========================================================
// textes.js — TOUS les textes affichés à l'écran (français).
// Les regrouper ici permettra de traduire le jeu sans toucher au reste.
// =========================================================

export const TEXTES = {

  chargement: {
    pourcentage: (p) => `${p} %`,
    erreur: (fichier) => `Impossible de charger ${fichier}`,
  },

  // L'accueil (F-071) : le titre en deux mots (le 2e en cyan), l'accroche du dossier, 3 lignes de règles
  accueil: {
    titre: ['Midnight', 'Delivery'],
    accroche: 'La ville dort. Les colis n\'attendent pas.',
    regles: [
      'Touche une flèche sous ton pouce pour tourner au prochain carrefour. Glisse le pouce pour esquiver.',
      'Passe devant le dépôt ◆ pour charger 3 colis, puis devant leurs adresses ● ▲ ■.',
      'Livre un maximum de colis avant minuit. Chaque choc coûte 5 secondes.',
    ],
    jouer: 'Jouer',
  },

  infos: {
    // Panneau de contrôle en haut à gauche (développement)
    ligne: (revision, ips, dessins, triangles) =>
      `Three.js r${revision} · ${ips} images/s · ${dessins} dessins · ${triangles} triangles`,
    vue: (dessus) => `Vue : ${dessus ? 'dessus' : 'joueur'} (touche V pour changer)`,
    vitesse: (kmh) => `${kmh} km/h · frein : flèche bas, S, ou le bouton FREIN · pause : Échap ou P`,
    essais: (liste) => `Réglages d'essai : ${liste.join(', ')}`,
    // Le clignotant du joueur (-1, 0, +1) : où il tournera au prochain carrefour
    clignotant: (sens) => `Clignotant : ${['à gauche', 'éteint (tout droit)', 'à droite'][sens + 1]} · tourner : ← →, esquiver : Q D`,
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
    gauche: 'Tourner à gauche au prochain carrefour', // lus par les lecteurs d'écran : ↰ et ↱ sont dessinés
    droite: 'Tourner à droite au prochain carrefour',
  },

  // Le record (F-051, F-056), sur l'accueil et le résultat
  record: {
    valeur: (points) => `Record : ${points.toLocaleString('fr-FR')}`,
    nouveau: 'Nouveau record !',
  },

  // Les crédits (F-076) : [intitulé, texte] pour chaque ligne
  credits: {
    bouton: 'Crédits',
    titre: 'Crédits',
    lignes: [
      ['Conception et développement', 'gerarbolo'],
      ['Code', 'Écrit avec l\'aide de Claude (Anthropic)'],
      ['Modèles 3D', '19 modèles low-poly : source et licence à confirmer'],
      ['Livreur, réverbères, plots', 'Dessinés dans le code du jeu'],
      ['Moteur 3D', 'Three.js r180, licence MIT'],
      ['Police', 'Lato, de Łukasz Dziedzic, licence SIL Open Font 1.1'],
      ['Sons et musique', 'Aucun pour l\'instant'],
    ],
    retour: 'Retour',
  },

  // La pause (F-072)
  pause: {
    titre: 'Pause',
    reprendre: 'Reprendre',
    recommencer: 'Recommencer',
  },

  // Le résultat, à minuit (F-073) ; le record arrive en M5.2
  resultat: {
    titre: 'Minuit !',
    medailles: { or: 'Or', argent: 'Argent', bronze: 'Bronze', aucune: 'Pas de médaille' },
    livres: (n) => `${n} colis livré${n > 1 ? 's' : ''}`,
    palier: (points, medaille) => `Encore ${points.toLocaleString('fr-FR')} points pour : ${medaille}`,
    rejouer: 'Rejouer',
    accueil: 'Accueil',
  },

  // En portrait (F-074)
  portrait: 'Tournez votre téléphone',

  // Les symboles des couleurs de jeu, écrits comme du texte (CONFIG.SYMBOLES)
  symboles: { losange: '◆', rond: '●', triangle: '▲', carre: '■' },

  erreur: (message) => `Erreur : ${message}`,
};
