// =========================================================
// interface.js — ce qui s'affiche par-dessus la 3D.
// PROVISOIRE (M3.2) : du texte simple en haut à droite (heure, score, sacoche),
// « -5 s » après un choc (M3.4) et un message à minuit. Le vrai HUD arrive en M4.1, l'écran de résultat en M5.1.
// Les éléments sont dans index.html, leur style dans css/style.css.
// =========================================================

import { CONFIG } from './config.js';
import { TEXTES } from './textes.js';

/**
 * Prépare l'affichage.
 * @returns {{ afficher: (heure: number, score: number, sacoche: (Object|null)[]) => void,
 *             annoncerChoc: () => void, montrerFin: (livres: number, score: number) => void }}
 */
export function creerInterface() {
  const zoneHeure = document.getElementById('hud-heure');
  const zoneScore = document.getElementById('hud-score');
  const cases = [...document.querySelectorAll('#hud-sacoche span')];
  const fin = document.getElementById('fin');
  const annonce = document.getElementById('annonce-choc');
  annonce.textContent = TEXTES.hud.choc(CONFIG.CHOCS.penalite);

  return {
    /**
     * À chaque image. Le texte n'est changé que s'il a changé : toucher la page coûte cher.
     * @param {number} heure  minutes depuis 0:00 (chrono.heure())
     */
    afficher(heure, score, sacoche) {
      ecrire(zoneHeure, TEXTES.hud.heure(heure));
      ecrire(zoneScore, TEXTES.hud.score(score));
      sacoche.forEach((colis, k) => {
        ecrire(cases[k], colis ? TEXTES.symboles[CONFIG.SYMBOLES.colis[k]] : TEXTES.hud.caseVide);
      });
    },
    /** « -5 s » en rose : apparaît, monte et s'efface. Un nouveau choc relance l'animation du début. */
    annoncerChoc() {
      // animate() (Web Animations) : une animation décrite en JavaScript, de la 1re étape à la 2e.
      annonce.animate(
        [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-24px)' }],
        { duration: CONFIG.CHOCS.dureeAnnonce * 1000, easing: 'ease-out' }, // durée en millisecondes
      );
    },
    /** Le bilan à minuit. Après PARTIE.delaiRejouer, toucher l'écran recharge la page pour rejouer. */
    montrerFin(livres, score) {
      if (!fin.hidden) return; // déjà affiché
      document.getElementById('fin-titre').textContent = TEXTES.fin.titre;
      document.getElementById('fin-bilan').textContent = TEXTES.fin.bilan(livres, score);
      document.getElementById('fin-rejouer').textContent = TEXTES.fin.rejouer;
      fin.hidden = false;
      setTimeout(() => {
        fin.addEventListener('pointerup', () => location.reload());
      }, CONFIG.PARTIE.delaiRejouer * 1000); // setTimeout compte en millisecondes
    },
  };
}

/** Change le texte d'un élément seulement s'il est différent. */
function ecrire(element, texte) {
  if (element.textContent !== texte) element.textContent = texte;
}
