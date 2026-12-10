# Midnight Delivery

Jeu d'arcade 3D pour téléphone, à jouer en paysage dans le navigateur. Il est 23 h, et vous livrez des colis en scooter dans une ville européenne de nuit avant minuit.

> **État** : en développement. La version en ligne montre pour l'instant le scooter qui roule tout seul dans la ville de nuit : on change de voie, on choisit où tourner, en passant devant un dépôt (colonne cyan ◆) la sacoche se remplit de 3 colis dont les adresses s'allument (colonnes ● ▲ ■), et passer devant une adresse livre le colis (+100 points). La partie dure 2 minutes, de 23:00 à minuit, entre un écran d'accueil (avec les règles) et un écran de résultat avec médaille ; on peut mettre en pause, recommencer et rejouer sans recharger la page. Le record est gardé sur le téléphone, un écran Crédits liste les auteurs et licences, et le jeu s'installe sur l'écran d'accueil (« Ajouter à l'écran d'accueil »). Des voitures circulent dans les deux sens et des plots de chantier occupent par endroits la voie du milieu . Toucher une voiture ou un plot coûte 5 secondes. Le jeu est jouable de bout en bout : l'heure, la barre de temps, la sacoche et le score s'affichent en haut de l'écran, le bouton FREIN en bas à droite, et le bouton pause en haut à gauche. Une flèche cyan au-dessus du scooter montre la rue à prendre vers le colis le plus proche, et trois flèches en bas de l'écran montrent où mène chaque voie au prochain carrefour (la conseillée en jaune). En haut à droite, une mini-carte qui tourne avec le scooter montre les rues, les dépôts et les colis : toucher un colis le choisit comme destination.

## Jouer
- **En ligne** : https://gerarbolo.github.io/midnight-delivery/
- **Commandes** : sur téléphone, toucher une des 3 flèches en bas de l'écran pour choisir où tourner au prochain carrefour (le scooter se range tout seul dans la bonne voie), glisser le pouce vers la gauche ou la droite sur la moitié gauche de l'écran pour esquiver, et garder le doigt sur le bouton FREIN pour freiner ; au clavier, flèches gauche / droite ou Q / D, et flèche bas ou S pour freiner. La voie occupée en passant la ligne cyan décide du carrefour suivant : à gauche, tout droit (milieu) ou à droite. Touche V : vue de dessus (ajouter `?vue=dessus` à l'adresse pour commencer vue d'avion).
- **Réglages d'essai** (développement) : ajouter à l'adresse un réglage de `js/config.js`, par exemple `?JOUEUR.vitesse=14&JOUEUR.rayonVirage=8`, pour l'essayer sans toucher au code.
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
- **Police Lato** (`assets/polices/`) : © Łukasz Dziedzic, licence SIL Open Font License 1.1 (voir `assets/polices/OFL-Lato.txt`).
- **Code** : gerarbolo, écrit avec l'aide de Claude (Anthropic).
