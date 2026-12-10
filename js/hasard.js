// =========================================================
// hasard.js — un hasard qui se répète : la même graine donne toujours les mêmes tirages.
// Sert à la ville (batiments.js) et aux chantiers (plots.js) : ils sont les mêmes à chaque
// partie, et le joueur peut les apprendre. Math.random() changerait à chaque partie.
// =========================================================

/**
 * Générateur de hasard « mulberry32 » : pour une même graine, il donne
 * toujours la même suite de nombres entre 0 et 1.
 * C'est un algorithme public recopié tel quel : ne pas modifier ces calculs (décalages de bits) ;
 * pour obtenir une autre ville, on change seulement VILLE.graine dans config.js.
 * @param {number} graine  un nombre entier
 * @returns {() => number}  à chaque appel, un nombre entre 0 (compris) et 1 (non compris)
 */
export function creerHasard(graine) {
  let etat = graine >>> 0;
  return function hasard() {
    etat = (etat + 0x6D2B79F5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
