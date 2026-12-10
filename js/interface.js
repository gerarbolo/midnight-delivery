// =========================================================
// interface.js — ce qui s'affiche par-dessus la 3D (F-060 à F-062, F-065, F-067).
//
// Le HUD (M4.1) : en haut à gauche l'heure, la barre de temps et la sacoche ; en haut
// au centre le score ; en bas au centre les flèches des voies (M4.2) ; en bas à droite
// le bouton frein. Plus « -5 s » après un choc,
// la pause et le message de minuit (provisoires : vrais écrans en M5.1).
// Les éléments sont dans index.html, leur style dans css/style.css. Les boutons, eux,
// sont écoutés par commandes.js : ici, on ne fait qu'afficher.
// =========================================================

import { CONFIG } from './config.js';
import { TEXTES } from './textes.js';

// Le tracé des flèches des voies, dans un carré de 24 × 24 (SVG, « M » = aller à, « L »/« H »/« V » =
// ligne, « Q »/« A » = courbe). Dessinées plutôt qu'écrites (↰ ↱) : ces caractères manquent
// dans certaines polices de téléphone.
const TRACES = {
  toutDroit: 'M12 21 V4 M6 10 L12 4 L18 10',
  gauche: 'M15 21 V12 Q15 8 11 8 H5 M9 4 L5 8 L9 12',
  droite: 'M9 21 V12 Q9 8 13 8 H19 M15 4 L19 8 L15 12',
  demiTour: 'M17 21 V10 A5 5 0 0 0 7 10 V18 M3 14 L7 18 L11 14',
};

/**
 * Prépare l'affichage et écrit les textes qui ne changent jamais.
 * @returns {{ afficher: (etat: Object) => void, annoncerChoc: () => void,
 *             montrerPause: (enPause: boolean) => void, montrerFin: (livres: number, score: number) => void }}
 */
export function creerInterface() {
  const el = (id) => document.getElementById(id);
  const zones = {
    heure: el('hud-heure'),
    barre: el('barre-temps'),
    reste: el('barre-temps-reste'),
    score: el('hud-score-valeur'),
    cases: [...document.querySelectorAll('#hud-sacoche .case')],
    frein: el('bouton-frein'),
    flechesVoies: el('fleches-voies'),
    fleches: [...document.querySelectorAll('#fleches-voies svg')],
    annonce: el('annonce-choc'),
    pause: el('pause'),
    fin: el('fin'),
    partAffichee: null, // la longueur de la barre de temps à l'écran
  };
  ecrireTextesFixes(zones);

  return {
    /**
     * À chaque image. On ne touche à la page que si quelque chose a changé : c'est coûteux.
     * @param {{ heure: number, partRestante: number, score: number,
     *           sacoche: (Object|null)[], freine: boolean, guidage: Object }} etat
     *   heure en minutes depuis 0:00, partRestante de 1 (23:00) à 0 (minuit),
     *   guidage : ce que renvoie guidage.mettreAJour()
     */
    afficher: (etat) => mettreAJourHud(zones, etat),
    /** « -5 s » en rose : apparaît, monte et s'efface. Un nouveau choc relance l'animation du début. */
    annoncerChoc() {
      // animate() (Web Animations) : une animation décrite en JavaScript, de la 1re étape à la 2e.
      zones.annonce.animate(
        [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-24px)' }],
        { duration: CONFIG.CHOCS.dureeAnnonce * 1000, easing: 'ease-out' }, // durée en millisecondes
      );
    },
    /** Montre ou cache le voile de pause. */
    montrerPause(enPause) {
      zones.pause.hidden = !enPause;
    },
    /** Le bilan à minuit. Après PARTIE.delaiRejouer, toucher l'écran recharge la page pour rejouer. */
    montrerFin(livres, score) {
      if (!zones.fin.hidden) return; // déjà affiché
      el('fin-bilan').textContent = TEXTES.fin.bilan(livres, score);
      zones.fin.hidden = false;
      setTimeout(() => {
        zones.fin.addEventListener('pointerup', () => location.reload());
      }, CONFIG.PARTIE.delaiRejouer * 1000); // setTimeout compte en millisecondes
    },
  };
}

/** Voir afficher() dans creerInterface. */
function mettreAJourHud(zones, { heure, partRestante, score, sacoche, freine, guidage }) {
  ecrire(zones.heure, TEXTES.hud.heure(heure));
  // La barre n'est redessinée que tous les HUD.pasBarre (0,5 %), pas à chaque image.
  const part = Math.ceil(partRestante / CONFIG.HUD.pasBarre) * CONFIG.HUD.pasBarre;
  if (part !== zones.partAffichee) {
    zones.reste.style.transform = `scaleX(${part})`;
    zones.partAffichee = part;
  }
  const avantMinuit = CONFIG.PARTIE.heureFin - heure; // minutes de jeu
  zones.barre.classList.toggle('bientot', avantMinuit <= CONFIG.HUD.alerteJaune);
  zones.barre.classList.toggle('derniere', avantMinuit <= CONFIG.HUD.alerteRose);

  ecrire(zones.score, TEXTES.hud.score(score));
  // Le symbole est toujours là ; la classe « chargee » le rend visible, avec le contour en couleur.
  sacoche.forEach((colis, k) => {
    zones.cases[k].classList.toggle('chargee', colis !== null);
    zones.cases[k].classList.toggle('destination', k === guidage.destination);
  });
  zones.frein.classList.toggle('tenu', freine); // au doigt comme au clavier
  afficherFlechesVoies(zones, guidage);
}

/**
 * Les trois flèches des voies : ce que donne chaque voie au prochain carrefour, la conseillée
 * en jaune ; après la ligne de verrou, les autres que la sortie choisie s'estompent.
 * Cachées dans les virages (guidage.voies vaut null).
 */
function afficherFlechesVoies(zones, { voies, conseillee, choisie }) {
  const cacher = voies === null;
  if (zones.flechesVoies.hidden !== cacher) zones.flechesVoies.hidden = cacher;
  if (cacher) return;
  voies.forEach((sorte, k) => {
    const fleche = zones.fleches[k];
    const trace = fleche.firstElementChild; // le <path>
    if (trace.getAttribute('d') !== TRACES[sorte]) trace.setAttribute('d', TRACES[sorte]);
    fleche.classList.toggle('conseillee', sorte === conseillee);
    fleche.classList.toggle('estompee', choisie !== null && sorte !== choisie);
  });
}

/** Les textes écrits une fois pour toutes : titres, boutons, symboles des cases. */
function ecrireTextesFixes(zones) {
  const el = (id) => document.getElementById(id);
  el('hud-score-titre').textContent = TEXTES.hud.titreScore;
  zones.frein.textContent = TEXTES.hud.frein;
  el('bouton-pause').setAttribute('aria-label', TEXTES.hud.pause);
  zones.annonce.textContent = TEXTES.hud.choc(CONFIG.CHOCS.penalite);
  zones.cases.forEach((c, k) => { c.textContent = TEXTES.symboles[CONFIG.SYMBOLES.colis[k]]; });
  el('pause-titre').textContent = TEXTES.pause.titre;
  el('pause-reprendre').textContent = TEXTES.pause.reprendre;
  el('fin-titre').textContent = TEXTES.fin.titre;
  el('fin-rejouer').textContent = TEXTES.fin.rejouer;
}

/** Change le texte d'un élément seulement s'il est différent. */
function ecrire(element, texte) {
  if (element.textContent !== texte) element.textContent = texte;
}
