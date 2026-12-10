// =========================================================
// symboles.js — les formes des colis et des dépôts : ● rond, ▲ triangle, ■ carré, ◆ losange.
// Elles répètent la couleur par une forme, pour les daltoniens (F-110).
// Utilisées par les colonnes de lumière (colonnes.js) et la mini-carte (minicarte.js).
// =========================================================

/**
 * Trace la forme sur un canvas 2D, sans la peindre : l'appelant choisit ensuite
 * ctx.fill() et ctx.stroke().
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} symbole  'rond', 'triangle', 'carre' ou 'losange' (CONFIG.SYMBOLES)
 * @param {number} x  centre, en pixels
 * @param {number} y
 * @param {number} r  la « taille » de la forme (le rayon du rond), en pixels
 */
export function tracerSymbole(ctx, symbole, x, y, r) {
  ctx.beginPath();
  if (symbole === 'rond') {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (symbole === 'carre') {
    ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  } else if (symbole === 'triangle') {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y + r * 0.75);
    ctx.lineTo(x - r, y + r * 0.75);
  } else { // losange
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
  }
  ctx.closePath();
}
