// =========================================================
// sauvegarde.js — le meilleur score, gardé sur le téléphone (F-051, F-056).
//
// localStorage : une petite mémoire du navigateur, propre à ce site, qui reste après
// la fermeture de la page ou de l'appli. On n'y range que des textes : le record est
// donc écrit en chiffres, puis relu avec Number().
// En navigation privée, certains navigateurs refusent d'y écrire (ou l'effacent à la
// fermeture) : le jeu marche quand même, il oublie seulement le record.
// =========================================================

const CLE_RECORD = 'midnight-delivery.record'; // le nom du record dans la mémoire du navigateur

/** Le meilleur score enregistré, ou 0 s'il n'y en a pas (ou si la mémoire est inaccessible). */
export function lireRecord() {
  try {
    const record = Number(localStorage.getItem(CLE_RECORD));
    return Number.isFinite(record) && record > 0 ? record : 0; // une valeur abîmée compte pour 0
  } catch {
    return 0;
  }
}

/**
 * À la fin d'une partie : garde le score s'il bat le record.
 * @returns {{ record: number, nouveau: boolean }}  le record après cette partie, et s'il vient d'être battu
 */
export function enregistrerScore(score) {
  const ancien = lireRecord();
  if (score <= ancien) return { record: ancien, nouveau: false };
  try {
    localStorage.setItem(CLE_RECORD, String(score));
  } catch {
    // Mémoire refusée (navigation privée) : le record vaut pour cette partie seulement.
  }
  return { record: score, nouveau: true };
}
