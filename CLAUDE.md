# Midnight Delivery — consignes pour Claude

Jeu d'arcade 3D pour téléphone (paysage, navigateur) : livrer des colis en scooter dans une ville européenne de nuit, de 23 h à minuit. JavaScript + Three.js r180, sans moteur de jeu ni outil de compilation.

**Échéance** : la couche 1 (M0 à M5 de `Docs/MILESTONES.md`) doit être jouable et rendue le **vendredi 11 décembre 2026** (formation). Si le temps manque, suivre le plan de repli de MILESTONES.md.

## Avec qui on travaille
- Développeur **débutant en JavaScript**, seul sur le projet.
- **Tout en français** : réponses, commentaires du code, noms de variables et de fonctions, documentation.
- Préfère les **questions à choix** (avec une option recommandée) aux questions ouvertes.
- Expliquer simplement, sans jargon non expliqué.

## Début de session
Lire `Docs/ARCHITECTURE.md`, `Docs/MILESTONES.md` et `js/config.js` avant de coder. La prochaine étape est la première sous-étape non cochée de MILESTONES.md.

## Règles du code
- **Un réglage = un seul endroit** : vitesses, distances, couleurs, durées dans `js/config.js` (avec l'unité en commentaire) ; tous les textes affichés dans `js/textes.js`.
- **Petits fichiers par sujet**, commentés en français pour un débutant. Pas de code mort ni de code « pour plus tard ».
- **Pas d'outil de compilation** : modules ES natifs, Three.js r180 copié dans `lib/three/` (ne pas changer de version, ne rien charger depuis Internet).
- **Pièces lumineuses des modèles** : listées par leur **nom exact** dans `CONFIG.MODELES`, jamais par une règle automatique. Three.js retire les points des noms (pièges P-10 et P-11 de `Docs/KNOWLEDGES.md`).
- **Budget téléphone** : moins de ~150 dessins et ~300 000 triangles par image au niveau de la rue. Les objets répétés sont des `InstancedMesh` ; les immeubles sont triés à chaque image (piège P-12).

## Vérifier son travail
- **Serveur local**, depuis le dossier `Jeux` : `python3 -m http.server 8080`. Ouvrir `index.html` en double-clic ne marche pas.
- **Sur téléphone** (même Wi-Fi) : `http://<adresse du Mac>:8080`, adresse donnée par `ipconfig getifaddr en0`.
- **Sans téléphone** : Chrome sans fenêtre sur un serveur local, par exemple
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1280,640 --virtual-time-budget=20000 --screenshot=capture.png "http://127.0.0.1:8080/"`.
  `--dump-dom` montre les erreurs (`#erreurs`). Le panneau de mesures (images/s, dessins, triangles) a été retiré pour le rendu (M5.4) : pour mesurer, lire `renderer.info.render` par le protocole de débogage de Chrome.
- **Adresses utiles** : réglages d'essai `?SECTION.reglage=valeur` (`js/essais.js`) (ex. `?JOUEUR.vitesse=14`), pour régler sur téléphone sans toucher au code.
- Les fichiers temporaires de test vont dans le dossier de brouillon de la session, jamais dans le projet.

## Git et publication
- Faire un commit **seulement quand le développeur le demande**, et demander avant chaque envoi sur GitHub (c'est une publication).
- **Identité Git** : l'adresse anonyme GitHub (`…@users.noreply.github.com`), déjà réglée dans le dépôt. **Ne jamais committer avec le vrai e-mail.**
- **Ne jamais publier** `Docs/Design/reference-camera-3e-personne.jpg` (capture d'un jeu commercial, exclue par `.gitignore`).
- Le dépôt est **public** : https://github.com/gerarbolo/midnight-delivery. Un envoi sur `main` met à jour https://gerarbolo.github.io/midnight-delivery/ en 1 à 2 minutes.
- L'outil GitHub est hors du PATH : `~/.local/gh/bin/gh` (compte `gerarbolo`).
- GitHub Pages garde les fichiers 10 minutes en cache : pour voir une nouvelle version sur téléphone, ouvrir le lien en **navigation privée** (piège P-09).
- **Licence des 19 modèles 3D** : ils viennent de 1DesignTool (1designtool.com/3d, StoicSoft), licence « Free to use. Not free to re-sell. » : usage commercial permis, crédit non obligatoire, mais redistribuer les fichiers seuls est interdit. Leur présence en clair dans ce dépôt public est à faire confirmer par StoicSoft avant toute publication sur les stores.

## Documentation (`Docs/`)
À tenir à jour à la fin de chaque sous-étape, dans le même commit que le code :
- `MILESTONES.md` : cases cochées, statut, date et mesures de vérification.
- `FONCTIONNALITES.md` : statut des F-xxx et tableau de résumé.
- `ARCHITECTURE.md` : modules, fonctions exportées, décisions techniques (avec les alternatives écartées), points « À préciser ».
- `KNOWLEDGES.md` : chaque bug ou piège rencontré (symptômes, causes, remèdes).
- `DESIGN.md` : couleurs, modèles 3D, composants visuels.

L'audit de code de M0 et M1 (skill `code-audit`) est à lancer avant M2.
