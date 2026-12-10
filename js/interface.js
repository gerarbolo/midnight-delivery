// =========================================================
// interface.js — ce qui s'affiche par-dessus la 3D (F-060 à F-062, F-065, F-067).
//
// Le HUD (M4.1) : en haut à gauche l'heure, la barre de temps et la sacoche ; en haut
// au centre le score ; sous les pouces les clignotants ↰ et ↱ (M5.3), avec le bouton frein
// au-dessus de ↱. Plus « -5 s » après un choc. Les écrans (accueil, pause, résultat)
// sont dans ecrans.js.
// Les éléments sont dans index.html, leur style dans css/style.css. Les boutons, eux,
// sont écoutés par commandes.js : ici, on ne fait qu'afficher.
// =========================================================

import { CONFIG } from './config.js';
import { TEXTES } from './textes.js';

/**
 * Prépare l'affichage et écrit les textes qui ne changent jamais.
 * @returns {{ afficher: (etat: Object) => void, annoncerChoc: () => void }}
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
    clignotants: [el('bouton-gauche'), el('bouton-droite')],
    annonce: el('annonce-choc'),
    partAffichee: null, // la longueur de la barre de temps à l'écran
  };
  ecrireTextesFixes(zones);

  return {
    /**
     * À chaque image. On ne touche à la page que si quelque chose a changé : c'est coûteux.
     * @param {{ heure: number, partRestante: number, score: number,
     *           sacoche: (Object|null)[], freine: boolean, guidage: Object, clignotant: number }} etat
     *   heure en minutes depuis 0:00, partRestante de 1 (23:00) à 0 (minuit),
     *   guidage : ce que renvoie guidage.mettreAJour(), clignotant : celui du scooter (-1, 0, +1)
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
  };
}

/** Voir afficher() dans creerInterface. */
function mettreAJourHud(zones, { heure, partRestante, score, sacoche, freine, guidage, clignotant }) {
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
  afficherClignotants(zones, guidage, clignotant);
}

/**
 * Les clignotants ↰ et ↱. Celui qui ne donne rien de plus que tout droit au prochain carrefour
 * (pas de rue de ce côté, au bord de la ville) s'efface (classe « inutile »), mais reste
 * touchable pour changer de voie ; celui qui mène
 * à la destination est cerclé de jaune ; celui qui est allumé clignote. Pendant un virage,
 * ou une fois la sortie décidée, le carrefour suivant n'est pas encore connu : rien d'effacé.
 * @param {number} clignotant  -1 à gauche, +1 à droite, 0 éteint
 */
function afficherClignotants(zones, { sorties, conseillee, choisie }, clignotant) {
  const connues = sorties !== null && choisie === null; // sorties : ce que donnent gauche, tout droit, droite
  zones.clignotants.forEach((bouton, k) => {
    const sens = k === 0 ? -1 : 1;
    const inutile = connues && sorties[sens + 1] === sorties[1];
    bouton.classList.toggle('inutile', inutile);
    bouton.classList.toggle('conseille', connues && !inutile && conseillee === (sens < 0 ? 'gauche' : 'droite'));
    bouton.classList.toggle('choisi', clignotant === sens);
  });
}

/** Les textes écrits une fois pour toutes : titres, boutons, symboles des cases. */
function ecrireTextesFixes(zones) {
  const el = (id) => document.getElementById(id);
  el('hud-score-titre').textContent = TEXTES.hud.titreScore;
  zones.frein.textContent = TEXTES.hud.frein;
  el('bouton-pause').setAttribute('aria-label', TEXTES.hud.pause);
  zones.clignotants[0].setAttribute('aria-label', TEXTES.hud.gauche);
  // La durée du remplissage des clignotants pendant l'appui (CSS) : celle de l'appui long.
  document.documentElement.style.setProperty('--duree-appui', `${CONFIG.COMMANDES.dureeAppuiLong}s`);
  zones.clignotants[1].setAttribute('aria-label', TEXTES.hud.droite);
  zones.annonce.textContent = TEXTES.hud.choc(CONFIG.CHOCS.penalite);
  zones.cases.forEach((c, k) => { c.textContent = TEXTES.symboles[CONFIG.SYMBOLES.colis[k]]; });
}

/** Change le texte d'un élément seulement s'il est différent. */
function ecrire(element, texte) {
  if (element.textContent !== texte) element.textContent = texte;
}
