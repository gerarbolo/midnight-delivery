# Midnight Delivery

Jeu d'arcade 3D pour téléphone, à jouer en paysage dans le navigateur. Il est 23 h, et vous livrez des colis en scooter dans une ville européenne de nuit avant minuit.

> **État** : en développement. La version en ligne montre pour l'instant la ville de nuit (vue de dessus et vue au niveau de la rue), sans scooter ni partie.

## Jouer
- **En ligne** : https://gerarbolo.github.io/midnight-delivery/ (toucher l'écran ou touche V pour passer de la vue de dessus à la vue « rue » ; ajouter `?vitrine` pour voir les 19 modèles, `?modele=police`, `?modele=scooter`… pour un seul modèle).
- **Sur son ordinateur** : depuis ce dossier, lancer un petit serveur local puis ouvrir http://localhost:8080 :
  ```
  python3 -m http.server 8080
  ```
  Ouvrir `index.html` en double-clic ne fonctionne pas : les navigateurs bloquent alors les modules JavaScript.

## Technique
- JavaScript sans outil de compilation : les fichiers sont servis tels quels.
- [Three.js](https://threejs.org) r180, copié dans `lib/three/`.
- Documentation du projet dans [`Docs/`](Docs/) : fonctionnalités, architecture, design et plan de développement.

## Crédits et licences
- **Three.js** : © 2010-2025 Three.js Authors, licence MIT (voir `lib/three/LICENSE`).
- **Modèles 3D** (`assets/modeles/`) : **auteur et licence à confirmer**. Ils sont utilisés ici dans le cadre d'une formation et seront retirés ou remplacés si leur licence ne le permet pas.
