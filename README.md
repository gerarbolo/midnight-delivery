# Midnight Delivery

Jeu d'arcade 3D pour téléphone, à jouer en paysage dans le navigateur. Il est 23 h, et vous livrez des colis en scooter dans une ville européenne de nuit avant minuit.

> **État** : couche 1 terminée (rendu de formation du 11 décembre 2026). On livre des colis en scooter dans une ville de nuit, de 23:00 à minuit (2 minutes). En passant devant un dépôt (colonne cyan ◆), la sacoche se remplit de 3 colis dont les adresses s'allument (colonnes ● ▲ ■) ; passer devant une adresse livre le colis (+100 points). Des voitures circulent dans les deux sens et des plots de chantier occupent par endroits la voie du milieu : un choc coûte 5 secondes. Une flèche cyan au-dessus du scooter montre la rue à prendre, et une mini-carte qui tourne avec lui montre les colis (en toucher un le choisit). Écran d'accueil, pause, résultat avec médaille, record gardé sur le téléphone, crédits, et installation sur l'écran d'accueil.

## Jouer
- **En ligne** : https://gerarbolo.github.io/midnight-delivery/
- **Commandes** : sur téléphone, deux boutons sous les pouces, ↰ (en bas à gauche) et ↱ (en bas à droite). Un toucher allume le clignotant de ce côté : le scooter tourne au prochain carrefour (le dernier côté touché avant l'entrée du carrefour décide ; sans toucher, il va tout droit). Glisser le pouce vers la gauche ou la droite sur la ville change de voie, pour esquiver. Le scooter roule au milieu et y revient dans chaque nouvelle rue. Garder le doigt sur FREIN pour freiner. Au clavier : ← → pour tourner, Q / D pour changer de voie, flèche bas ou S pour freiner, Échap ou P pour la pause.
- **Réglages d'essai** (développement) : ajouter à l'adresse un réglage de `js/config.js`, par exemple `?JOUEUR.vitesse=14&COMMANDES.seuilGlissement=40`, pour l'essayer sans toucher au code (`js/essais.js`).
- **Sur son ordinateur** : depuis ce dossier, lancer un petit serveur local puis ouvrir http://localhost:8080 :
  ```
  python3 -m http.server 8080
  ```
  Ouvrir `index.html` en double-clic ne fonctionne pas : les navigateurs bloquent alors les modules JavaScript.

## Technique
- JavaScript sans outil de compilation : les fichiers sont servis tels quels.
- [Three.js](https://threejs.org) r180, copié dans `lib/three/`.
- Documentation du projet dans [`Docs/`](Docs/) : fonctionnalités, architecture, design et plan de développement.
- **Dossier de conception** (rendu de la formation) : [`Docs/DOSSIER_DE_CONCEPTION.md`](Docs/DOSSIER_DE_CONCEPTION.md), et en PDF dans [`Docs/Dossier/`](Docs/Dossier/).

## Crédits et licences
- **Three.js** : © 2010-2025 Three.js Authors, licence MIT (voir `lib/three/LICENSE`).
- **Modèles 3D** (`assets/modeles/`) : 19 modèles low-poly de [1DesignTool](https://1designtool.com/3d) (StoicSoft), sous leur licence « Free to use. Not free to re-sell. » ([1designtool.com/3d/license](https://1designtool.com/3d/license)). Ils servent au jeu et **ne doivent pas être réutilisés ou redistribués séparément**.
- **Police Lato** (`assets/polices/`) : © Łukasz Dziedzic, licence SIL Open Font License 1.1 (voir `assets/polices/OFL-Lato.txt`).
- **Code** : gerarbolo, écrit avec l'aide de Claude (Anthropic).
