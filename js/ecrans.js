// =========================================================
// ecrans.js — les écrans du jeu (F-070 à F-074, F-076), la médaille (F-005) et le record (F-051, F-056).
//
// Chargement → Accueil (⇄ Crédits) → (partie) → Pause ↔ (partie) → Résultat → Rejouer ou Accueil.
// Chaque écran est un bloc HTML de index.html (classe « ecran »), par-dessus la 3D : la ville
// de nuit reste visible derrière un voile sombre. Un seul écran à la fois (ou aucun en partie).
// L'écran « Tournez votre téléphone » ne dépend que du CSS : il couvre tout en portrait.
// Ce fichier ne décide rien : les boutons appellent les fonctions données par main.js.
// =========================================================

import { CONFIG } from './config.js';
import { TEXTES } from './textes.js';
import { lireRecord } from './sauvegarde.js';

const NOMS = ['chargement', 'accueil', 'credits', 'pause', 'resultat'];

/**
 * @param {{ jouer: Function, reprendre: Function, recommencer: Function, accueil: Function }} actions
 *   ce que font les boutons Jouer, Reprendre, Recommencer (et Rejouer), Accueil
 * @returns {{ montrer: (nom: string|null) => void, progression: (part: number) => void,
 *             montrerResultat: (livres: number, score: number, record: { record: number, nouveau: boolean }) => void }}
 */
export function creerEcrans(actions) {
  const el = (id) => document.getElementById(id);
  ecrireTextesFixes(el);
  ecouterBoutons(el, actions, (nom) => ecrans.montrer(nom));

  const ecrans = {
    /**
     * Montre un écran et cache les autres ; null : aucun (en partie). Le bouton principal
     * de l'écran prend la main du clavier : Entrée ou Espace l'actionnent, sur ordinateur.
     */
    montrer(nom) {
      if (nom === 'accueil') ecrireRecord(el('accueil-record'), lireRecord());
      for (const autre of NOMS) el(`ecran-${autre}`).hidden = autre !== nom;
      document.body.dataset.ecran = nom ?? 'partie'; // le CSS cache le HUD à l'accueil
      document.querySelector(`#ecran-${nom} .bouton-principal`)?.focus();
    },
    /** La barre de chargement. @param {number} part  de 0 à 1 */
    progression(part) {
      el('chargement-reste').style.transform = `scaleX(${part})`;
      el('chargement-pourcentage').textContent = TEXTES.chargement.pourcentage(Math.round(part * 100));
    },
    /**
     * Le résultat à minuit : médaille, score qui monte, colis livrés, médaille suivante, record.
     * @param {{ record: number, nouveau: boolean }} record  ce que renvoie enregistrerScore()
     */
    montrerResultat(livres, score, { record, nouveau }) {
      const { medaille, suivante } = medailleDe(score);
      el('medaille').className = medaille ?? 'aucune'; // la classe donne la couleur du disque
      el('medaille-nom').textContent = TEXTES.resultat.medailles[medaille ?? 'aucune'];
      el('resultat-livres').textContent = TEXTES.resultat.livres(livres);
      el('resultat-palier').textContent = suivante
        ? TEXTES.resultat.palier(suivante.points - score, TEXTES.resultat.medailles[suivante.nom]) : '';
      compterJusqua(el('resultat-score'), score);
      ecrireRecord(el('resultat-record'), record);
      el('nouveau-record').hidden = !nouveau; // « Nouveau record ! » (F-056)
      // Rejouer n'est actif qu'après PARTIE.delaiRejouer : un pouce encore posé pour freiner
      // à minuit ne doit pas relancer une partie sans le vouloir.
      const rejouer = el('bouton-rejouer');
      rejouer.disabled = true;
      setTimeout(() => {
        rejouer.disabled = false;
        rejouer.focus();
      }, CONFIG.PARTIE.delaiRejouer * 1000); // setTimeout compte en millisecondes
      ecrans.montrer('resultat');
    },
  };
  return ecrans;
}

/** Les boutons des écrans : ceux qui changent la partie appellent main.js (actions). */
function ecouterBoutons(el, actions, montrer) {
  el('bouton-jouer').addEventListener('click', actions.jouer);
  el('bouton-reprendre').addEventListener('click', actions.reprendre);
  el('bouton-recommencer').addEventListener('click', actions.recommencer);
  el('bouton-rejouer').addEventListener('click', actions.recommencer);
  el('bouton-accueil').addEventListener('click', actions.accueil);
  // Crédits et retour : on passe seulement d'un écran à l'autre, la partie attend derrière.
  el('bouton-credits').addEventListener('click', () => montrer('credits'));
  el('bouton-retour').addEventListener('click', () => montrer('accueil'));
}

/**
 * La médaille d'un score (F-005), et la suivante à viser.
 * @returns {{ medaille: string|null, suivante: { nom: string, points: number }|null }}
 *   medaille : 'bronze', 'argent', 'or', ou null sous le bronze ; suivante : null après l'or
 */
export function medailleDe(score) {
  const paliers = Object.entries(CONFIG.MEDAILLES); // [['bronze', 200], ['argent', 300], ['or', 500]]
  let medaille = null;
  for (const [nom, points] of paliers) if (score >= points) medaille = nom;
  const prochain = paliers.find(([, points]) => score < points);
  return { medaille, suivante: prochain ? { nom: prochain[0], points: prochain[1] } : null };
}

/** « Record : 1 240 », ou rien tant qu'aucune partie n'a rapporté de point. */
function ecrireRecord(element, record) {
  element.textContent = record > 0 ? TEXTES.record.valeur(record) : '';
}

/** Le score affiché monte de 0 à sa valeur en ECRANS.dureeCompteur, vite puis doucement. */
function compterJusqua(element, score) {
  const debut = performance.now();
  const duree = CONFIG.ECRANS.dureeCompteur * 1000; // ms
  function image(maintenant) {
    const t = Math.min((maintenant - debut) / duree, 1); // de 0 à 1
    const avancement = 1 - (1 - t) ** 3;                 // « ease-out » : rapide au début
    element.textContent = TEXTES.hud.score(Math.round(score * avancement));
    if (t < 1) requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

/** Les textes qui ne changent jamais : titres, règles, boutons. */
function ecrireTextesFixes(el) {
  const T = TEXTES;
  for (const titre of document.querySelectorAll('.titre-jeu')) {
    titre.children[0].textContent = T.accueil.titre[0];
    titre.children[1].textContent = T.accueil.titre[1];
  }
  el('accueil-accroche').textContent = T.accueil.accroche;
  [...el('accueil-regles').children].forEach((ligne, k) => { ligne.textContent = T.accueil.regles[k]; });
  el('bouton-jouer').textContent = T.accueil.jouer;
  el('bouton-credits').textContent = T.credits.bouton;
  el('credits-titre').textContent = T.credits.titre;
  // La liste des crédits : un intitulé (<dt>) puis son texte (<dd>), pour chaque ligne.
  el('credits-liste').replaceChildren(...T.credits.lignes.flatMap(([intitule, texte]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = intitule;
    dd.textContent = texte;
    return [dt, dd];
  }));
  el('bouton-retour').textContent = T.credits.retour;
  el('nouveau-record').textContent = T.record.nouveau;
  el('pause-titre').textContent = T.pause.titre;
  el('bouton-reprendre').textContent = T.pause.reprendre;
  el('bouton-recommencer').textContent = T.pause.recommencer;
  el('resultat-titre').textContent = T.resultat.titre;
  el('bouton-rejouer').textContent = T.resultat.rejouer;
  el('bouton-accueil').textContent = T.resultat.accueil;
  el('portrait-texte').textContent = T.portrait;
}
