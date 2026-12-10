// =========================================================
// essais.js — réglages d'essai par l'adresse (M2.4).
//
// Change un réglage de config.js depuis l'adresse de la page, pour l'essayer sur téléphone
// sans toucher au code, par exemple :
//   https://gerarbolo.github.io/midnight-delivery/?JOUEUR.vitesse=14&COMMANDES.seuilGlissement=40
// Invisible pour le joueur : sans « ? » dans l'adresse, rien ne change.
// =========================================================

import { CONFIG } from './config.js';

/**
 * Applique les réglages d'essai écrits dans l'adresse, sous la forme SECTION.reglage=valeur.
 * Seuls les réglages qui existent déjà et sont des nombres peuvent être changés.
 * À appeler tout au début, avant de créer quoi que ce soit. Les réglages changés sont
 * écrits dans la console du navigateur.
 */
export function essayerReglages() {
  for (const [nom, texte] of new URLSearchParams(location.search)) {
    const [section, reglage] = nom.split('.');
    const valeur = Number(texte);
    if (typeof CONFIG[section]?.[reglage] !== 'number' || texte === '' || Number.isNaN(valeur)) continue;
    CONFIG[section][reglage] = valeur;
    console.info(`Réglage d'essai : ${nom} = ${valeur}`);
  }
}
