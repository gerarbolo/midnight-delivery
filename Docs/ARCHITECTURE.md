# Architecture — Midnight Delivery

Dernière mise à jour : 2026-12-10

> **État** : couche 1 jouable (M0 à M5.3 faites, M5.2 à essayer sur téléphone), M5.4 (rendu) en cours, 10 déc. 2026 : existent `index.html`, `css/style.css`, `js/main.js`, `js/scene.js`, `js/config.js`, `js/textes.js`, `js/chargement.js`, `js/ville.js`, `js/batiments.js`, `js/reverberes.js`, `js/joueur.js`, `js/virages.js`, `js/livreur.js`, `js/camera.js`, `js/commandes.js`, `js/missions.js`, `js/adresses.js`, `js/colonnes.js`, `js/chrono.js`, `js/trafic.js`, `js/plots.js`, `js/chocs.js`, `js/hasard.js`, `js/guidage.js`, `js/minicarte.js`, `js/symboles.js`, `js/partie.js`, `js/ecrans.js`, `js/sauvegarde.js`, `js/interface.js`, `js/essais.js`, `manifest.webmanifest`, les icônes (`assets/icones/`), Lato (`assets/polices/`), `lib/three/` et les 19 modèles dans `assets/modeles/`. Le reste du document décrit l'architecture **cible**, tirée du briefing, et sera corrigé au fil de la construction.

## Vue d'ensemble
Midnight Delivery est un jeu d'arcade 3D pour téléphone, en paysage, qui tourne dans le navigateur. Il est écrit en JavaScript, sans moteur de jeu, avec la bibliothèque Three.js pour la 3D. Le même code sert trois cibles : le navigateur (pour tester), la version web installable (PWA, hébergée sur GitHub Pages) et plus tard les applications Android et iPhone via Capacitor.

Principes :
- **Un réglage = un seul endroit** : vitesses, durées, points, couleurs dans `js/config.js` ; tous les textes affichés dans `js/textes.js`.
- **Petits fichiers par sujet**, commentés en français, pour un développeur débutant.
- **Pas d'outil de compilation** : les fichiers sont servis tels quels (modules JavaScript natifs). Ce que l'on écrit est ce qui tourne.
- **Conduite sur rails** : le scooter et le trafic se déplacent sur un graphe de rues, sans moteur physique.

## Stack technique
| Couche | Technologie | Version | Rôle |
|---|---|---|---|
| Langage | JavaScript (modules ES) | ES2020+ | Tout le jeu |
| Rendu 3D | Three.js | r180 (paquet npm `three@0.180.0`, figé) | Scène, caméra, lumières, modèles |
| Interface | HTML + CSS | — | Écrans, HUD, boutons tactiles (au-dessus du canvas 3D) |
| Données | `localStorage` du navigateur | — | Record, score cumulé, véhicules débloqués, réglages |
| Hébergement de test | GitHub Pages | — | Lien https pour jouer et installer sur téléphone |
| Application (plus tard) | Capacitor | dernière stable | Emballe le jeu web en application Android et iPhone |

Les 19 modèles ont été exportés avec Three.js r180 (`THREE.GLTFExporter r180`, relevé dans les fichiers) : utiliser la même version évite les surprises.

## Dépendances et bibliothèques
| Bibliothèque | Version | Utilisée par (module) | Pourquoi |
|---|---|---|---|
| `three` (`three.module.js`) | r180 | tous les modules 3D | Moteur de rendu 3D |
| `GLTFLoader` (addons de Three.js) | r180 | `chargement.js` | Lire les fichiers `.glb` |
| `BufferGeometryUtils` (addons de Three.js) | r180 | `chargement.js`, `ville.js` | Fusionner les morceaux d'un modèle (ou les dalles de trottoir) en un seul objet |
| Capacitor (`@capacitor/core`, `android`, `ios`) | — | M9 seulement | Applications des stores |
| `@capacitor/haptics` | — | M9 seulement | Vibrations sur iPhone (impossible depuis Safari) |

Three.js est **copié dans `lib/three/`** plutôt que chargé depuis Internet : le jeu marche hors ligne une fois installé et la version ne change pas toute seule. Une `importmap` dans `index.html` permet d'écrire `import * as THREE from 'three'` et `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'`. Depuis r170, `three.module.js` a besoin de `three.core.js` à côté de lui : les deux fichiers vont ensemble.

## Arborescence
```
Jeux/
├── index.html              # page unique : canvas 3D + tous les écrans en HTML
├── manifest.webmanifest    # PWA : nom, icônes, plein écran paysage (M5.2)
├── sw.js                   # service worker : jeu hors ligne (M8)
├── css/
│   └── style.css           # HUD, écrans, boutons, couleurs de l'interface
├── js/
│   ├── main.js             # point d'entrée : démarrage, boucle de jeu, enchaînement des écrans
│   ├── partie.js           # le décor (une fois) ; une partie neuve, son image, son retrait
│   ├── config.js           # TOUS les réglages (vitesses, durées, points, couleurs)
│   ├── textes.js           # TOUS les textes affichés (français)
│   ├── chargement.js       # chargement des .glb, barre de progression, échelle, fusion
│   ├── essais.js           # réglages d'essai dans l'adresse (?SECTION.reglage=valeur)
│   ├── scene.js            # moteur de rendu, caméra, lumières, brouillard
│   ├── camera.js           # caméra 3e personne qui suit le scooter, amortie dans les virages
│   ├── ville.js            # grille 8×8, graphe des rues, routes, trottoirs, marquages
│   ├── batiments.js        # placement des immeubles (graine fixe), campanile, cafés, tri des immeubles visibles
│   ├── reverberes.js       # réverbères fabriqués dans le code, lumière simulée au sol
│   ├── joueur.js           # scooter sur rails, voies (esquive), clignotant, demi-tour, turbo
│   ├── virages.js          # sortie que donne le clignotant, virages en arc et demi-tour
│   ├── livreur.js          # personnage en blocs fabriqué dans le code
│   ├── commandes.js        # ↰ ↱ (tourner), glissement du pouce (voie), frein, pause, clavier
│   ├── trafic.js           # voitures sur le graphe ; police, pompiers (M7)
│   ├── chocs.js            # chocs du scooter contre voitures et plots, invincibilité, clignotement ; Frôlé ! (M6)
│   ├── plots.js            # plots de chantier fabriqués dans le code, sur la voie du milieu
│   ├── hasard.js           # hasard à graine (ville et chantiers toujours les mêmes)
│   ├── missions.js         # dépôts, sacoche, livraisons, score ; pourboires et combo (M6)
│   ├── chrono.js           # temps restant et heure du jeu (23:00 → 00:00)
│   ├── adresses.js         # le point de la rue devant chaque bâtiment, choix des dépôts
│   ├── colonnes.js         # colonnes de lumière et symboles au-dessus des dépôts et adresses
│   ├── symboles.js         # les formes ● ▲ ■ ◆, pour les colonnes et la mini-carte
│   ├── guidage.js          # chemin le plus court, flèche, clignotant conseillé, destination choisie
│   ├── minicarte.js        # mini-carte en canvas 2D, toucher un colis pour le viser
│   ├── interface.js        # HUD (heure, sacoche, score, clignotants ↰ ↱, frein, « -5 s »)
│   ├── ecrans.js           # chargement, accueil, pause, résultat (médaille), portrait
│   ├── audio.js            # musique, effets, sirènes (M8)
│   ├── effets.js           # tremblement, traînée, particules, ville qui s'éteint (M8)
│   └── sauvegarde.js       # lecture/écriture localStorage
├── assets/
│   ├── modeles/            # les 19 .glb, renommés sans espaces ni accents
│   ├── sons/               # effets et musique (M8)
│   ├── polices/            # Lato en .woff2 (400, 700, 900) et sa licence OFL
│   └── icones/             # icône.svg (la source) et ses PNG 180, 192, 512
├── lib/
│   └── three/              # copie locale de Three.js r180 (licence MIT dans LICENSE)
│       ├── three.module.js #   point d'entrée, importe three.core.js
│       ├── three.core.js
│       └── addons/         #   loaders/GLTFLoader.js, utils/BufferGeometryUtils.js
└── Docs/                   # cette documentation ; DOSSIER_DE_CONCEPTION.md et Dossier/ (PDF, HTML, captures) : le rendu de la formation
```

### Correspondance des modèles
Les fichiers de `Ressources/Models 3D/` sont copiés dans `assets/modeles/` avec un nom sans espace ni parenthèse (les espaces cassent les adresses web) :

| Fichier d'origine | Nom dans le jeu | Usage | Triangles |
|---|---|---|---|
| `modelScooter.glb` | `scooter.glb` | Scooter rouge du joueur | 2 396 |
| `Vespa.glb` | `vespa.glb` | Véhicule à débloquer | 14 696 ⚠️ |
| `Bike 1.glb` | `velo-cargo.glb` | Véhicule à débloquer | 3 124 |
| `Cars 1.glb`, `Car 2.glb` … `Car 5.glb` | `voiture-1.glb` … `voiture-5.glb` | Trafic | 1 968 à 5 260 |
| `Police Car.glb` | `police.glb` | Véhicule spécial | 2 284 |
| `Firefighters.glb` | `pompiers.glb` | Véhicule spécial (14,9 m de long) | 5 520 |
| `Van.glb` | `camionnette.glb` | Devant chaque dépôt | 2 808 |
| `Building 1.glb`, `2`, `4`, `6`, `7`, `8` | `immeuble-1.glb` à `immeuble-6.glb` (dans cet ordre : Building 4 → immeuble-3, 6 → 4, 7 → 5, 8 → 6) | Pâtés de maisons | 3 812 à 5 912 |
| `Building 5 (corner).glb` | `cafe-angle.glb` | Coins de rue | 2 696 |
| `Building 3.glb` | `campanile.glb` | Repère central (42 m) | 4 372 |

Correspondance précise de chaque voiture (familiale, break, 4x4, ancienne, mariage) dans [DESIGN.md](DESIGN.md#modèles-3d).

## Modules

### main.js — chef d'orchestre
- **Rôle** : lance le chargement, crée la scène, fait tourner la boucle de jeu (`requestAnimationFrame`) et enchaîne les états du jeu (`jeu.etat` : `'chargement'`, `'accueil'`, `'partie'`, `'resultat'` ; la pause est `partie.enPause`).
- **Fichiers** : `js/main.js`
- **Dépend de** : tous les modules
- **Utilisé par** : `index.html`
- **Image** : `jouer(delta, jeu)`, puis `batiments.mettreAJour(camera)` (tri des immeubles), `trafic.dessiner(camera)` et `renderer.render`. Rien d'autre n'est affiché : le panneau de mesures et la vue de dessus ont été retirés pour le rendu (M5.4).
- **Points d'attention** : la boucle utilise le temps écoulé réel (`delta`) pour que la vitesse soit la même à 30 et à 60 images/s. `delta` est plafonné (ex. 0,1 s) pour éviter un saut après une pause du téléphone.
- **`jeu`** : ce qui dure d'une partie à l'autre (`scene`, `camera`, `modeles`, `monde` : le décor, `commandes`, `hud`, `miniCarte`, `ecrans`), `etat`, et `partie` (la partie en cours, voir `partie.js`).
- **Une image** (`jouer(delta, jeu)`) : les intentions sont toujours lues (hors partie, elles sont oubliées : un geste fait sur l'accueil ne doit pas servir à la partie). En partie : `pause` (bouton, Échap ou P) bascule la pause ; `avancerPartie` fait tout avancer ; un choc affiche « -5 s » ; le HUD et la mini-carte sont redessinés ; à minuit, `finirPartie` montre le résultat (le scooter est rendu visible, `chocs.finir()`). Puis, dans tous les états, la caméra suit le scooter et la scène est dessinée : la ville reste visible derrière les écrans.
- **Les écrans** : Jouer (`commencer`) lance la partie qui attendait, immobile, derrière l'accueil ; Recommencer et Rejouer (`nouvellePartie`) retirent la partie et en créent une neuve ; Accueil fait de même puis montre l'accueil. `pauseAutomatique` met en pause quand la page est cachée (`visibilitychange` : appli quittée, appel, écran éteint, F-075) ou quand le téléphone passe en portrait (`matchMedia('(orientation: portrait)')`, F-074). La reprise se fait toujours au bouton Reprendre (ou Échap).

États du jeu :
```mermaid
stateDiagram-v2
  [*] --> Chargement
  Chargement --> Accueil
  Accueil --> Partie : Jouer
  Partie --> Pause : bouton, Échap ou P, appli quittée, portrait
  Pause --> Partie : Reprendre, Échap ou P
  Pause --> Partie : Recommencer (partie neuve)
  Partie --> Resultat : minuit
  Resultat --> Partie : Rejouer (partie neuve)
  Resultat --> Accueil : Accueil (partie neuve, en attente)
```
L'écran « Tournez votre téléphone » se superpose à n'importe quel état quand le téléphone est en portrait (et met la partie en pause).

### config.js — réglages
- **Rôle** : un objet unique exporté, rangé par thème (`PARTIE`, `VILLE`, `JOUEUR`, `TRAFIC`, `SCORE`, `COULEURS`, `PERF`). Aucune logique.
- **Utilisé par** : tous les modules
- **Points d'attention** : chaque valeur porte un commentaire avec son unité (s, m, m/s, points). C'est le seul fichier à toucher pour équilibrer.

### chargement.js — modèles 3D
- **Rôle** : charge les 19 `.glb`, met à jour la barre de progression, remet chaque modèle à l'échelle, puis le **prépare pour le téléphone** :
  1. les couleurs des matériaux sont recopiées dans les sommets (les modèles n'ont aucune texture, seulement 6 à 83 matériaux de couleur unie) ;
  2. tous les morceaux sont fusionnés en **un seul objet** avec un seul matériau ;
  3. les pièces lumineuses sont fusionnées à part, avec un matériau qui brille, pour pouvoir les allumer et les éteindre. Elles sont listées **par leur nom exact, modèle par modèle**, dans `CONFIG.MODELES` (aucune règle automatique : voir DESIGN.md › Pièces lumineuses).
- **Fonctions** : `chargerModeles(surProgression)` renvoie les modèles préparés par nom (`modeles.scooter`…), chacun avec `geometrieCorps`, `geometrieLumieres` et `taille` (m) ; `creerObjet(modele)` fabrique un objet affichable qui partage les géométries (pas de copie en mémoire) : scooter, camionnettes des dépôts. `creerExemplaires(scene, modele, nombre)` crée deux `InstancedMesh` (corps et lumières) qui partagent la même liste de positions ; `garderExemplaires(exemplaires, nombre)` ne dessine que les `nombre` premiers (ceux qu'on a gardés visibles) : immeubles et voitures (FAC-01 de l'audit n°01).
- **Matériaux** : deux seulement pour tout le jeu (`MATERIAUX.corps` en Lambert, `MATERIAUX.lumieres` en Basic, qui ignore l'éclairage). Éteindre les fenêtres de toute la ville = changer un seul matériau.
- **Mise en place** : chaque modèle est posé au sol (y = 0), centré, puis mis à l'échelle (`echelle` dans `config.js`). Tous les modèles sont déjà en mètres et regardent vers **+z** (l'avant des véhicules, la façade principale des bâtiments).
- **Dépend de** : `three`, `GLTFLoader`, `BufferGeometryUtils`, `config.js`, `textes.js`
- **Utilisé par** : `ville.js`, `joueur.js`, `trafic.js`, `missions.js`
- **Points d'attention** : un immeuble passe de ~35 dessins par image à 2 (corps + fenêtres). Sans cela, 8 × 8 carrefours dépassent largement ce qu'un téléphone supporte. Les pièces en miroir (échelle négative) ont leurs triangles remis à l'endroit après fusion. Une pièce lumineuse introuvable affiche un avertissement dans la console.

### essais.js — réglages d'essai dans l'adresse
- **Rôle** (M2.4, seul reste de `debogage.js` depuis M5.4) : `essayerReglages()`, appelée tout au début de `demarrer()`, lit l'adresse et change les réglages de `config.js` écrits sous la forme `SECTION.reglage=valeur` (ex. `?JOUEUR.vitesse=14&COMMANDES.dureeAppuiLong=0.3`). Seuls les réglages qui existent et sont des nombres sont changés ; chacun est noté dans la console (`console.info`). Rien n'apparaît à l'écran : le joueur ne voit aucun outil de développement. Sert à régler le jeu sur téléphone sans toucher au code. Limite : `VILLE.voies` est lu au chargement de `joueur.js`, avant les réglages d'essai.
- **Retiré en M5.4** (rendu) : le panneau de mesures (images/s, dessins, triangles, vitesse) et la vue de dessus (touche V). Pour mesurer, lire `renderer.info.render` par le protocole de débogage de Chrome.

### reverberes.js — les réverbères
- **Rôle** : place 2 réverbères par rue (un de chaque côté, au tiers et aux deux tiers, en quinconce) et les dessine en 3 `InstancedMesh` : poteaux (Lambert), lanternes (Basic, brillent), taches de lumière au sol.
- **Lumière simulée** : aucune vraie lampe Three.js (des centaines seraient trop lourdes pour un téléphone). La tache est un carré couché, à 2 cm au-dessus du trottoir, peint d'un dégradé rond (petit canvas de 64 pixels) et **ajouté** à l'image (`AdditiveBlending`, `depthWrite: false`). Le brouillard l'éteint au lieu de la colorer (piège P-13).
- **Fonction** : `creerReverberes(scene, ville)`.
- **Dépend de** : `ville.js` (`repereDeRue`), `scene.js` (`reglerBrouillard`), `config.js` (`REVERBERES`), `BufferGeometryUtils`

### scene.js — rendu
- **Rôle** : crée le moteur de rendu, la caméra (placée ensuite par `camera.js`), les lumières de nuit et le brouillard.
- **Fonctions** : `creerScene(canvas)` ; `reglerBrouillard(materiau, { maximum, versNoir })` retouche le calcul du brouillard d'un matériau (part de brouillard plafonnée pour le campanile ; extinction vers le noir pour les taches de lumière).
- **Points d'attention** : densité de pixels plafonnée (`PERF.pixelRatioMax`, ex. 1,5) ; la caméra voit loin (`CAMERA.loin`) pour le campanile, mais `batiments.js` ne dessine pas les immeubles cachés par le brouillard ; ombres coupées ou limitées au scooter.

### ville.js — la ville
- **Rôle** : construit la grille de 8 × 8 carrefours et son **graphe** (carrefours = nœuds, rues = segments), les routes à 3 voies et leurs tirets, les pâtés de maisons, le campanile, les réverbères.
- **Fonctions** : `creerVille(scene)` renvoie `{ graphe, dimensions }`. Exporte aussi `DIRECTIONS` (`nord`, `est`, `sud`, `ouest`, chacune avec `dx` et `dz`), `noeudEn(ville, i, j)` (le carrefour de la colonne `i` et de la ligne `j`), `listerPates(ville)` (les pâtés `{ i, j, x0, x1, z0, z1 }`, bords au ras des routes, toujours dans le même ordre : `batiments.js` en dépend pour tirer la même ville) et `repereDeRue(ville, rue)`, qui donne le bord des deux carrefours (`debut`, `fin`) et `versXZ(u, v)` pour placer un objet le long d'une rue (u) et en travers (v, depuis son milieu) sans se soucier de son orientation ; il sert aux marquages et aux réverbères.
- **Repère** : la ville est centrée sur (0, 0) ; le **nord est vers −z** (en haut de la mini-carte vue du nord), l'est vers +x. Avec 8 carrefours, le centre (0, 0) tombe au milieu d'un pâté : la place du campanile.
- **Le graphe** (M1.1) :
  - `graphe.noeuds[j * n + i]` est le carrefour de la colonne `i` et de la ligne `j` : `{ id, i, j, x, z, voisins, rues }`. `voisins.nord` est l'id du carrefour voisin au nord, `rues.nord` l'id de la rue qui y mène ; `null` en bord de ville (4 coins à 2 rues, 24 carrefours en T, 36 carrefours complets).
  - `graphe.rues[id]` : `{ id, a, b, direction, longueur }`. Chaque rue n'existe qu'une fois, de `a` (à l'ouest ou au nord) vers `b` ; `direction` vaut `'est'` ou `'sud'` ; `longueur` est mesurée d'un centre de carrefour à l'autre.
  - `dimensions` : `largeurRoute` (voies × largeur de voie), `bordRoutes` (bord extérieur des rues du bord), `limite` (demi-côté de la ville, cadre compris).
- **Le dessin** : 3 dessins pour toutes les rues. Le sol est en asphalte, donc là où il n'y a pas de trottoir, c'est la route. Les pâtés et un cadre tout autour de la ville sont des dalles de trottoir de 15 cm, fusionnées en un objet ; le cadre empêche les rues du bord de sembler continuer. Les marquages (tirets entre les voies) sont fusionnés en un objet qui ignore l'éclairage.
- **Dépend de** : `config.js`, `BufferGeometryUtils`

### batiments.js — les bâtiments
- **Rôle** : place les 462 bâtiments (avec 8 × 8 carrefours) et les dessine.
- **Fonction** : `creerBatiments(scene, ville, modeles)` renvoie `placements` (un objet par bâtiment : `nom`, `x`, `z` du centre au sol, `direction` de la façade, `echelle`) et `mettreAJour(camera)`, à appeler à chaque image une fois la caméra placée.
- **Placement** :
  - Chaque pâté reçoit 4 rangées, une par côté, façade vers la rue, à `largeurTrottoir` du bord de la route. Elles tournent **en moulinet** : la rangée nord part du coin nord-ouest et s'arrête où commence le 1er bâtiment de la rangée est, etc. Chaque coin appartient à une seule rangée, donc aucune façade n'est traversée (les arrières peuvent se chevaucher au fond du pâté, invisible depuis la rue).
  - Le 1er bâtiment de chaque rangée est un café d'angle avec la probabilité `probabiliteCafe`, tourné pour que sa terrasse fasse le coin. Ensuite, on tire des immeubles (jamais deux identiques côte à côte) tant qu'ils rentrent, puis on les agrandit entre `echelleMin` et `echelleMax` pour combler ; le reste devient des ruelles.
  - Le pâté du centre est une place : le campanile au milieu, un café à chaque coin.
  - Un cadre d'immeubles tournés vers la ville l'entoure, sur la bande `bordure`.
  - Le hasard vient d'un petit générateur à graine (`mulberry32`, graine `VILLE.graine`) : la ville est identique à chaque partie.
- **Dessin** : un `InstancedMesh` par modèle pour le corps et un pour les lumières, qui partagent la même liste de positions : 14 dessins pour tous les immeubles et cafés, plus 2 pour le campanile. À chaque image, `trierVisibles` ne garde que les exemplaires devant la caméra et à moins de `BROUILLARD.fin` (piège P-12) : environ 30 exemplaires et moins de 100 000 triangles au niveau de la rue.
- **Campanile** : objet à part, avec des copies des deux matériaux que le brouillard ne recouvre qu'à `BROUILLARD.maxCampanile` (60 %) au plus (`reglerBrouillard`), pour rester visible de partout (F-024). C'est pour lui que la caméra voit jusqu'à `CAMERA.loin` (1 000 m) au lieu de s'arrêter à la fin du brouillard.
- **Dépend de** : `chargement.js` (`MATERIAUX`), `ville.js` (`DIRECTIONS`), `config.js`
- **Utilisé par** : `joueur.js`, `trafic.js`, `missions.js`, `guidage.js`, `interface.js` (mini-carte)
- **Points d'attention** : les immeubles identiques sont dessinés en une fois (`InstancedMesh`). La disposition est tirée au hasard avec une graine fixe, pour que la ville soit la même à chaque partie (on apprend la carte).

### joueur.js — scooter sur rails
- **Rôle** : position du scooter sur le graphe, avance automatique, changement de voie en douceur (esquive), clignotant (direction au prochain carrefour), virages et demi-tours (calculés par `virages.js`), frein ; à venir : turbo (M7).
- **Vitesse** : `etat.vitesse` rejoint la vitesse visée en ligne droite (`changerDeVitesse`) : `JOUEUR.freinage` m/s perdus par seconde en freinant, jusqu'à `vitesseFrein` ; `JOUEUR.reprise` m/s regagnés par seconde une fois le frein lâché, jusqu'à `vitesse`.
- **Changement de voie** : `voie` est la voie visée (entier), `ecartVoies` la position de côté réelle, comptée en voies (nombre à virgule). Le glissement dure `JOUEUR.dureeChangementVoie` (0,18 s) sur une courbe « ease-out » (`ralentirEnFin`) : rapide au début, doux à l'arrivée. Un 2e changement pendant un glissement repart de la position du moment, sans saut. Vers l'extérieur de la voie du bord : rien ne se passe. **Retour au milieu** (M5.4, choix du développeur) : en entrant dans une nouvelle rue (après un virage ou un demi-tour, ou en traversant tout droit), le scooter glisse vers la voie du milieu (`commencerGlissement(etat, -etat.voie)`) ; il roule donc au milieu par défaut, et une esquive ne dure que jusqu'au carrefour suivant.
- **Position** : en ligne droite, le carrefour qu'on vient de quitter, la direction prise (`nord`, `est`, `sud`, `ouest`), la distance parcourue depuis ce carrefour (m) et la voie (-1 gauche, 0 milieu, +1 droite). Le scooter est placé au milieu de la route, décalé de `ecartVoies × largeurVoie` vers sa droite, et tourné vers sa direction (le modèle regarde vers +z). Dans un carrefour, `etat.virage` décrit l'arc en cours (voir `virages.js`).
- **Étapes** : `avancer(delta)` répète `avancerEnLigneDroite` ou `avancerDansVirage` ; chacune avance jusqu'au bout de son étape et rend les mètres qui restent. En ligne droite : au **point de virage** (`rayonVirage` m avant le centre du carrefour, soit 43 m depuis le carrefour quitté), le clignotant fixe `etat.sortie` puis s'éteint ; un virage commence là (tout droit et demi-tour : au centre). À la fin d'un virage, on entre dans la rue de sortie à `rayonVirage` m du carrefour (0 après un demi-tour).
- **Fonction** : `creerJoueur(scene, ville, modeles)` renvoie `objet` (le scooter, avec le livreur en enfant), `changerVoie(sens)` (-1 à gauche, +1 à droite ; sans effet pendant un demi-tour), `tourner(sens)` (allume le clignotant -1 ou +1 ; le même côté retouché reste allumé), `clignotant()` (-1, 0 ou +1, pour l'interface), `avancer(delta, freine)`, `vitesse()` (m/s ; le jeu ne l'affiche pas, elle sert à vérifier le frein), `situation()` (la rue et la position dans la rue, ou `null` dans un carrefour : pour « passer devant »), `cap()` (le carrefour quitté, la direction et la distance parcourue, ou `null` dans un virage : pour le guidage) et `sortie()` (la sortie fixée, ou `null` avant le point de virage ; lue par le guidage).
- **Dépend de** : `ville.js` (`DIRECTIONS`, `noeudEn`), `virages.js`, `chargement.js` (`creerObjet`), `livreur.js`, `config.js` (`JOUEUR`, `VILLE`). Ne lit pas `commandes.js` : c'est `main.js` qui lui transmet les intentions.
- **Points d'attention** : la voie et le clignotant sont indépendants : on tourne depuis n'importe quelle voie, et changer de voie ne change jamais la route (F-014). Un toucher après le point de virage (dans les derniers 7 m ou en plein virage) vaut pour le carrefour d'après. La distance qui dépasse d'une étape est reportée sur la suivante : une image très lente peut enjamber plusieurs étapes. L'angle du scooter peut dépasser ±180° après un demi-tour ; seule son orientation compte (la caméra prend toujours le plus court chemin).

### virages.js — sorties et virages
- **Rôle** : décide de la sortie que donne le clignotant et calcule la trajectoire dans le carrefour. Fonctions pures (aucun état), testables seules.
- **Sortie** : `choisirSortie(carrefour, direction, choix)` → `{ sorte, direction }`. Choix -1 = à gauche, 0 = tout droit, +1 = à droite (le clignotant du joueur, ou l'un des trois choix essayés par le guidage). Si cette rue n'existe pas : tout droit, et s'il n'y en a pas non plus : demi-tour (F-013, F-015). Le demi-tour n'arrive donc qu'en bord de ville.
- **Virage à gauche ou à droite** : un quart de cercle autour d'un pivot fixe, de rayon `rayonVirage` (7 m) au milieu de la route. La voie est gardée : la voie intérieure tourne sur 3,5 m, l'extérieure sur 10,5 m. On peut changer de voie pendant le virage : la distance au pivot suit.
- **Demi-tour** : un demi-cercle autour d'un pivot au centre du carrefour. Depuis la voie de droite ou du milieu, il tourne par la gauche et arrive sur la voie de droite ; depuis la voie de gauche, par la droite, et arrive sur la voie de gauche. Diamètre : d'une à deux largeurs de voie (il tient dans le carrefour).
- **Fonctions** : `angleDe(direction)`, `choisirSortie(…)`, `commencerVirage(carrefour, direction, sortie, ecart)` (renvoie le virage : pivot, sens, rayon, longueur), `placerDansVirage(objet, virage, ecart)` (place, oriente, et penche le scooter vers l'intérieur jusqu'à `inclinaisonVirage` au milieu du virage).
- **Points d'attention** : l'objet du scooter a `rotation.order = 'YXZ'` (dans `joueur.js`) : il est d'abord tourné vers sa direction, puis penché autour de son propre axe.

### livreur.js — le livreur en blocs
- **Rôle** : fabrique le livreur dans le code : 14 pavés colorés (bassin, buste penché, tête, casque cyan, cuisses, tibias, chaussures, bras tendus jusqu'aux poignées, gants), fusionnés en un seul objet avec des couleurs de sommets (un seul dessin, matériau `MATERIAUX.corps`).
- **Fonction** : `creerLivreur()` renvoie un `Mesh` placé dans le repère du scooter (selle à 0,81 m, poignées à ±0,37 m, mesurées en M2.1), à ajouter en enfant du scooter.
- **Dépend de** : `chargement.js` (`MATERIAUX`, `colorerSommets`), `config.js` (`COULEURS.veste`, `pantalon`, `peau`, `joueur`), `BufferGeometryUtils`

### camera.js — caméra 3e personne
- **Rôle** : place la caméra du jeu derrière le scooter, basse (`CAMERA.hauteur`), à `CAMERA.distanceDerriere`, et la fait regarder un point devant lui (`viseeDevant`, `hauteurVisee`).
- **Amorti** : seul l'angle de la caméra est amorti ; il rattrape celui du scooter d'une part `1 − e^(−delta / amorti)` de son retard à chaque image (la même douceur à 30 ou 60 images/s), par le chemin le plus court. La caméra suit un point qui rejoint le scooter tout de suite dans le sens de la marche (en ligne droite, elle ne flotte pas), mais avec un léger retard sur les côtés (`amortiCote`, 0,08 s) : pendant un changement de voie, le scooter s'écarte jusqu'à 1,5 m du centre de l'écran, puis la caméra le recentre en 0,4 s.
- **Fonction** : `creerCameraJoueur(camera, joueur)` renvoie `suivre(delta)`, à appeler après `joueur.avancer(delta)`. `rattrapage(delta, amorti)` (la part du retard rattrapée en une image) est exportée : `guidage.js` s'en sert pour sa flèche.
- **Dépend de** : `config.js` (`CAMERA`)

### commandes.js — entrées
- **Rôle** : traduit le toucher et le clavier en **intentions** : `voieGauche`, `voieDroite` (esquive), `pause` (M4.1), `tournerGauche`, `tournerDroite` (M5.3, clignotants) ; plus tard `turbo`. Le frein n'est pas une intention ponctuelle mais un **état tenu** (M2.4). Le reste du jeu ne lit que cela.
- **Fonction** : `creerCommandes(zone, { frein, pause, gauche, droite })` (la zone est le canvas de la ville ; puis les boutons FREIN, pause, ↰ et ↱) renvoie `prendre()`, qui rend les intentions arrivées depuis l'image précédente, dans l'ordre, puis vide la liste, et `freine()`, vrai tant qu'une touche de frein ou un doigt de frein est tenu. `main.js` les lit au début de chaque image. Les écouteurs sont rangés en trois fonctions, `ecouterDoigts`, `ecouterBoutons` et `ecouterClavier`, qui notent dans un même objet `notes`.
- **Frein** (M2.4) : flèche bas ou S (comparées en minuscules : « s » enfoncé puis « S » relâché avec Maj est la même touche) ; touches oubliées si la fenêtre perd la main (`blur`). Au doigt (M4.1) : le **bouton FREIN** freine dès que le doigt s'y pose et tant qu'il reste posé, même s'il glisse hors du bouton. La moitié droite du jeu ne fait plus rien.
- **Pause** (M4.1) : bouton pause (événement `click`), Échap ou P (une seule fois si la touche reste enfoncée). Reprendre est un bouton de l'écran de pause, écouté par `ecrans.js`.
- **↰ et ↱** (M5.3, F-019) : l'intention `tourner…` part dès que le doigt se pose (`pointerdown`), plus vite qu'un `click` qui attend le doigt levé. Un bouton effacé (pas de rue de ce côté) ne reçoit plus le doigt (`pointer-events: none` en CSS) : le toucher passe à la ville.
- **Glissement** (M2.2, rendu à toute la ville en M5.4) : un doigt posé sur le canvas de la ville est suivi (par son `pointerId`, ce qui permet un 2e doigt sur les boutons). Dès qu'il s'est déplacé de `COMMANDES.seuilGlissement` (30 px) sur le côté, et plus de côté que vers le haut ou le bas, l'intention `voie…` part, sans attendre que le doigt se lève. Ensuite ce doigt ne compte plus : **un glissement = une voie**. Un doigt posé sur un bouton ou sur la mini-carte ne glisse pas (ce ne sont pas le canvas). Événements « pointer » : la souris marche aussi, pour tester.
- **Clavier** : ← → pour tourner (comme ↰ ↱), Q / D pour changer de voie (`e.key` en minuscules, donc la lettre écrite sur la touche, en AZERTY comme en QWERTY, Maj comprise). Une touche gardée enfoncée ne compte qu'une fois (`e.repeat` ignoré).
- **Points d'attention** : `touch-action: none` (CSS) et `user-scalable=no` (viewport) bloquent déjà défilement et zoom ; `commandes.js` ajoute `preventDefault()` sur `touchmove` (écouteur `{ passive: false }`) et sur `gesturestart` (pincement de Safari), piège P-04.

### trafic.js — véhicules et dangers
- **Rôle** : fait rouler les voitures sur le graphe, toujours sur la voie de droite de leur sens (dans la rue du joueur : à sa droite dans son sens, à sa gauche en face). À venir : chocs (M3.4), « Frôlé ! » (M6), police et pompiers (M7).
- **Fonction** : `creerTrafic(scene, ville, modeles, hasard = Math.random)` renvoie `avancer(delta, scooter)` (à chaque image, après le scooter, avec l'objet du joueur), `dessiner(camera)` (après la caméra) et `voitures()` (chaque voiture, sa position dans `voiture.repere`).
- **Rouler** : même trajectoire que le scooter (`virages.js` : arcs autour d'un pivot), voie de droite gardée ; la sortie est tirée au hasard en entrant dans la rue, sans demi-tour. Vitesse : `vitesseMax` (8 m/s ± 15 %) ou moins, `place libre devant / tempsSuivi`, pour s'arrêter à `distanceSecurite` (2 m) de l'obstacle ; freinage immédiat, accélération de 4 m/s². L'obstacle : la voiture de devant, le bord du carrefour s'il n'est pas réservé, ou **le scooter** s'il roule devant dans la voie et dans le même sens (à moins de 60°), aussi dans les virages (K-006) : une voiture ne percute jamais le joueur par derrière.
- **Carrefours** : un seul véhicule à la fois (`occupes`). La première voiture de la file le demande à 12 m du bord ; elle l'obtient s'il est libre et s'il reste 15 m libres au début de la rue de sortie (sinon blocage possible, K-005). Elle le libère quand son arrière en est sorti.
- **Réutilisation** : 20 voitures créées au départ, jamais recréées. Une voiture à plus de `rayonRecyclage` (130 m) du joueur est reposée dans une rue tirée au hasard, entre 98 et 125 m de lui : toujours dans le brouillard (90 m), on ne la voit ni disparaître ni apparaître. À la première image seulement, elles peuvent être posées dès 25 m.
- **Dessin** : 2 dessins par modèle (10 en tout) ; seules les voitures plus proches de la caméra que la fin du brouillard sont envoyées (P-12).
- **Dépend de** : `chargement.js` (`creerExemplaires`), `ville.js` (`DIRECTIONS`), `virages.js`, `config.js` (`TRAFIC`)

### plots.js — plots de chantier
- **Rôle** : `creerPlots(scene, ville)` tire les rues en chantier (`PLOTS.partRues`, 1 sur 5, avec la graine de la ville + 1 : toujours les mêmes) et y aligne 4 plots au milieu de la rue, sur la voie du milieu (loin des carrefours). Jamais dans la rue de départ du joueur. Renvoie la liste des plots `{ rue, position, x, z }` (pour les chocs en M3.4).
- **Dessin** : un plot fabriqué en blocs (socle, cône, bande), 2 dessins pour tous (le plastique, la bande qui brille).
- **Dépend de** : `chargement.js` (`MATERIAUX`, `colorerSommets`), `ville.js`, `hasard.js`, `config.js` (`PLOTS`, `COULEURS`)

### chocs.js — chocs du scooter
- **Rôle** : `creerChocs(scooter, trafic, plots, modeles)` renvoie `verifier(delta)` (vrai s'il y a un nouveau choc à cette image) et `finir()` (scooter visible à minuit). Vus de dessus, scooter, voitures et plots sont des rectangles ; deux se touchent si aucun des deux ne voit d'écart depuis ses propres axes (`seTouchent`). Le scooter est réduit de `CHOCS.tolerance` (15 cm).
- **Une fois par contact** : un obstacle déjà touché à l'image précédente ne compte pas ; pendant `dureeInvincibilite` (1,5 s) après un choc, rien ne compte et le scooter clignote (`visible` à 8 Hz).
- **Dépend de** : `config.js` (`CHOCS`) ; reçoit les voitures (`trafic.voitures()`) et les plots (`creerPlots()`)

### hasard.js — hasard à graine
- **Rôle** : `creerHasard(graine)` renvoie une fonction qui donne toujours la même suite de nombres entre 0 et 1 pour une même graine (algorithme public « mulberry32 »). Sorti de `batiments.js` en M3.3 pour servir aussi aux chantiers.

### missions.js — livraisons et score
- **Rôle** : dépôts, sacoche (3 cases), tirage des adresses (M3.1), livraison et score (M3.2) ; à venir : pourboires, combo (M6), colis fragiles/express (M7), médaille (M5).
- **Fonction** : `creerMissions(scene, ville, placements, modeles, hasard = Math.random)` renvoie `mettreAJour(situation, x, z)` (à chaque image, après le scooter), `sacoche()` (3 cases : `{ adresse }` ou `null`), `score()` (points), `livres()` (colis livrés) et `depots()` (les adresses des dépôts, pour le guidage). `passeDevant(situation, adresse)` est exportée.
- **Livraison** : à chaque image, chaque colis de la sacoche dont on passe devant l'adresse est livré : sa case se vide, sa colonne s'éteint, `SCORE.livraison` (100) points. La case vide ne peut plus rien rapporter : un colis ne compte qu'une fois. Livrer puis passer au dépôt : la case se remplit d'une nouvelle adresse.
- **Dépôts** : une camionnette sur le trottoir devant chacun (le long de la rue, sur la dalle du trottoir) et une colonne cyan ◆.
- **Sacoche** : en passant devant un dépôt, chaque case vide reçoit une adresse tirée au hasard (`tirerAdresse`) : pas un dépôt, pas déjà dans la sacoche, à plus de `MISSIONS.distanceMinAdresse` (100 m) du scooter. La case k a la couleur `COULEURS.colis[k]` et le symbole `SYMBOLES.colis[k]` ; sa colonne se déplace sur l'adresse. `hasard` peut être remplacé par un tirage à graine pour les tests.
- **Dépend de** : `adresses.js`, `colonnes.js`, `chargement.js` (`creerObjet`), `virages.js` (`angleDe`), `config.js` (`MISSIONS`, `SYMBOLES`, `COULEURS`)

### adresses.js — devant quel bâtiment passe-t-on ?
- **Rôle** : une adresse = un bâtiment + le point de la rue devant sa façade, repéré par **la rue** (son numéro dans le graphe) et **la position** dans cette rue (m depuis `rue.a`). On « passe devant » quand le scooter roule dans la même rue à moins de `MISSIONS.rayonPassage` (8 m) de ce point, dans un sens ou dans l'autre, sur n'importe quelle voie.
- **Fonctions** : `listerAdresses(ville, placements)` (336 adresses : bâtiments dont le point est à plus de `margeCarrefour`, 12 m, du centre des carrefours ; le campanile n'en est pas une) ; `choisirDepots(ville, adresses)` (bâtiments du cadre ouest et est, les plus près du milieu de leur bord) ; `devantLaPorte(ville, adresse)` (le milieu du trottoir devant la façade : colonne et camionnette).
- **Dépend de** : `ville.js` (`DIRECTIONS`, `noeudEn`), `config.js`

### colonnes.js — colonnes de lumière
- **Rôle** : `creerColonne(couleur, symbole)` renvoie un groupe caché : un tube additif (comme les taches des réverbères, piège P-13) de `COLONNES.hauteur` (60 m), plus vif en bas (dégradé dessiné dans un petit canvas), que le brouillard n'éteint qu'à moitié (`maxBrouillard`) ; et un symbole (`Sprite`) dessiné dans un canvas, à `hauteurSymbole` (24 m), de taille constante à l'écran (`sizeAttenuation: false`) et sans brouillard. Le tube et son dégradé sont partagés par toutes les colonnes.
- **Coût** : 2 dessins par colonne, 5 colonnes (2 dépôts + 3 adresses).
- **Dépend de** : `scene.js` (`reglerBrouillard`), `symboles.js`, `config.js` (`COLONNES`, `COULEURS`)
- **Utilisé par** : `missions.js`

### symboles.js — les formes des colis
- **Rôle** : `tracerSymbole(ctx, symbole, x, y, r)` trace ● ▲ ■ ◆ sur un canvas 2D, sans le peindre (l'appelant fait `fill()` et `stroke()`). La couleur est répétée par une forme, pour les daltoniens (F-110).
- **Utilisé par** : `colonnes.js` (symbole au-dessus des colonnes), `minicarte.js`

### minicarte.js — la mini-carte
- **Rôle** : la carte en haut à droite (F-063) et le choix de la destination au doigt (F-036).
- **Fonction** : `creerMiniCarte(canvas, ville, choisir)` renvoie `dessiner(scooter, sacoche, depots, destination)`, appelée à chaque image après le HUD. Un toucher (`pointerdown` sur la carte) appelle `choisir(adresse)` avec le symbole le plus proche du doigt, à moins de `MINICARTE.rayonToucher` px ; ailleurs, rien.
- **Dessin** : un canvas 2D (`#mini-carte`), de `MINICARTE.taille` px CSS (112 depuis M5.4), dessiné jusqu'à 2 fois plus fin sur les écrans denses. `projection(scooter)` calcule le passage des mètres de la ville aux px de la carte : le scooter au centre, son cap vers le haut, `largeurVue` m d'un bord à l'autre. Les rues sont tracées **en mètres** à travers cette transformation (`ctx.setTransform`), en un seul trait de la largeur de la route ; les symboles et le scooter, en px, pour rester droits et de taille fixe. Un symbole hors de la carte est ramené sur son bord (`dansLaCarte`). La destination est dessinée en dernier, plus grande et cerclée de blanc.
- **Coût** : aucun dessin Three.js (canvas HTML) ; ~110 rues et 5 symboles redessinés à chaque image.
- **Dépend de** : `symboles.js`, `config.js` (`MINICARTE`, `COULEURS`, `SYMBOLES`)

### chrono.js — temps et heure du jeu
- **Rôle** : `creerChrono()` renvoie `avancer(delta)` (enlève le temps écoulé, jamais sous 0), `retirer(secondes)` (un choc), `finie()`, `partRestante()` (de 1 à 0 : la barre de temps) (vrai à 0) et `heure()` (minutes depuis 0:00, de `PARTIE.heureDebut` 23:00 à `heureFin` 24:00, que `TEXTES.hud.heure` écrit « 00:00 »).
- **Points d'attention** : le chrono compte le temps **restant** (et non le temps écoulé), pour que les chocs de M3.4 puissent lui retirer 5 s. Petite marge avant l'arrondi de l'heure (K-004).
- **Dépend de** : `config.js` (`PARTIE`)

### guidage.js — trouver son chemin
- **Rôle** : choisit la destination, calcule le plus court chemin dans le graphe, oriente la flèche au-dessus du scooter et dit ce que donne chaque choix du clignotant au prochain carrefour (F-064, F-066).
- **Fonction** : `creerGuidage(scene, ville, joueur, missions)` renvoie `mettreAJour(delta)` et `choisir(adresse)`. `choisir` (appelée par la mini-carte) fait d'une adresse la destination tout de suite, si c'en est une possible (un colis de la sacoche, ou un dépôt si elle est vide) ; elle le reste jusqu'à sa livraison, puis on revient à la plus proche. `mettreAJour`, à appeler à chaque image après les livraisons, renvoie le conseil pour l'interface : `cible` (l'adresse visée, pour la mini-carte), `sorties` (ce que donnent les choix gauche, tout droit et droite au prochain carrefour : `'gauche'`, `'toutDroit'`, `'droite'` ou `'demiTour'` ; `null` dans un virage), `conseillee` (la sortie qui mène à la destination, `null` si elle est devant dans la même rue), `choisie` (`joueur.sortie()`) et `destination` (sa case dans la sacoche, -1 pour un dépôt).
- **Destination** : parmi les adresses de la sacoche (ou les dépôts si elle est vide), la plus proche **en suivant les rues** (`planifier`). La destination de l'image précédente garde un avantage de `GUIDAGE.margeDestination` (5 m) : sans lui, la flèche hésiterait entre deux adresses presque aussi proches. Dans un virage, rien n'est recalculé (`joueur.cap()` vaut `null`) : la flèche garde le conseil de la rue précédente.
- **Plus court chemin** (`cheminsDepuis`) : un parcours « en largeur » des états (carrefour, direction) depuis le prochain carrefour, en n'empruntant que les sorties que donne `choisirSortie` pour les trois choix (`CHOIX`) : le chemin conseillé est toujours faisable par le scooter (au bord de la ville, un demi-tour). Pour chaque rue, on retient comment on y entre au plus court par chacun de ses bouts ; `trajetVers` ajoute la fin de la rue actuelle et le bout de rue jusqu'à la porte. Une adresse devant, dans la rue où l'on roule, n'a pas besoin de sortie.
- **Flèche** : une forme plate (`THREE.Shape`) en trois étages : `racine` (au-dessus du scooter, tournée comme lui), `inclinaison` (relevée de `GUIDAGE.inclinaison` vers la caméra), `forme` (tournée dans son plan vers la rue visée). L'angle rattrape le cap visé avec `rattrapage` (`GUIDAGE.amorti`, 0,12 s). Matériau sans test de profondeur (`depthTest: false`, `renderOrder = 1`) : dessinée par-dessus le livreur. 1 dessin de plus.
- **Dépend de** : `virages.js` (`choisirSortie`, `angleDe`), `camera.js` (`rattrapage`), `config.js` (`GUIDAGE`, `VILLE`, `COULEURS`), et de `joueur` (`objet`, `cap()`, `sortie()`) et `missions` (`sacoche()`, `depots()`) reçus en paramètres.
- **Points d'attention** : le parcours est refait à chaque image en ligne droite (≈ 4 × nombre de rues états, quelques dixièmes de milliseconde) : plus simple que de détecter quand le refaire ; à mettre en cache si le téléphone ralentit.

### interface.js — le HUD
- **Rôle** : met à jour les éléments HTML du HUD (heure, score, sacoche, boutons, clignotants). Les écrans sont dans `ecrans.js`, la mini-carte dans `minicarte.js`.
- **Fonction** : `creerInterface()` renvoie `afficher({ heure, partRestante, score, sacoche, freine, guidage, clignotant })` (à chaque image en partie ; `guidage` : le conseil de `guidage.mettreAJour` ; `clignotant` : celui du scooter, -1, 0 ou +1) et `annoncerChoc()` (« -5 s » en rose à droite du scooter, animé avec `element.animate()`).
- **HUD** : HTML dans `index.html` (`#hud`, qui laisse passer le doigt sauf sur ses boutons), style dans `css/style.css`. Les textes fixes (titres, FREIN, symboles des cases) sont écrits une seule fois au départ (`ecrireTextesFixes`). À chaque image (`mettreAJourHud`) : l'heure et le score ne sont réécrits que s'ils changent ; la barre de temps (`transform: scaleX`) que tous les `HUD.pasBarre` (0,5 %) ; ses couleurs et l'état des cases et du frein passent par des classes CSS (`bientot`, `derniere`, `chargee`, `destination`, `tenu`). Les clignotants (`afficherClignotants`, `#bouton-gauche` et `#bouton-droite`, flèches dessinées une fois dans `index.html`) : classes `choisi` (clignote), `conseille` (cerclé de jaune) et `inutile` (effacé et sourd au doigt : ce côté ne donne rien de plus que tout droit). Pendant un virage ou après le point de virage, le carrefour suivant n'est pas encore connu : ni effacé ni conseillé. Leurs règles CSS commencent par `#hud` (piège K-008).
- **Points d'attention** : ne modifier le HTML que si la valeur a changé, pour ne pas ralentir le jeu.

### partie.js — une partie
- **Rôle** : sépare le décor, créé une fois, de la partie, créée neuve à chaque Jouer / Recommencer / Rejouer (F-004).
- **Fonctions** : `creerMonde(scene, modeles)` → `{ ville, batiments, plots }` (avec les réverbères) ; `creerPartie(scene, camera, monde, modeles)` → la partie : `groupe` (un `THREE.Group` de la scène, où le scooter, le trafic, les camionnettes, les colonnes et la flèche sont ajoutés), `chrono`, `joueur`, `cameraJoueur`, `trafic`, `chocs`, `missions`, `guidage`, `conseil` (calculé dès la création), `enPause` ; `avancerPartie(partie, delta, intentions, freine)` → `{ choc, finie }` (les commandes, le scooter, le trafic, les chocs, les livraisons, le guidage, dans cet ordre ; rien en pause ni après minuit) ; `retirerPartie(scene, partie)`.
- **Retirer une partie** : le groupe quitte la scène, puis sa mémoire de carte graphique est libérée : `dispose()` sur les `InstancedMesh`, les formes, les matières et leurs images, sauf les deux matières communes `MATERIAUX` (elles servent aussi aux immeubles). Une forme partagée (celle d'un modèle, le tube des colonnes) libérée ici est renvoyée à la carte graphique par Three.js à sa prochaine utilisation.
- **Dépend de** : `ville.js`, `batiments.js`, `reverberes.js`, `plots.js`, `joueur.js`, `trafic.js`, `chocs.js`, `missions.js`, `guidage.js`, `chrono.js`, `camera.js`, `chargement.js` (`MATERIAUX`), `config.js` (`CHOCS`)

### ecrans.js — les écrans
- **Rôle** : chargement (F-070), accueil (F-071), pause (F-072), résultat avec médaille (F-073, F-005) ; l'écran portrait (F-074) ne dépend que du CSS (`@media (orientation: portrait)`).
- **Crédits** (M5.2, F-076) : ouverts depuis l'accueil, Retour y ramène (la partie attend derrière) ; la liste vient de `TEXTES.credits.lignes`. Le record est écrit sur l'accueil (`lireRecord`) et sur le résultat, avec « Nouveau record ! ».
- **Fonctions** : `creerEcrans({ jouer, reprendre, recommencer, accueil })` (ce que font les boutons ; Rejouer = recommencer) renvoie `montrer(nom)` (un écran, ou `null` en partie ; règle `body.dataset.ecran`, dont le CSS se sert pour cacher le HUD hors partie ; donne la main du clavier au bouton principal), `progression(part)` (la barre de chargement, de 0 à 1) et `montrerResultat(livres, score, { record, nouveau })` (médaille, score qui monte en `ECRANS.dureeCompteur`, médaille suivante, Rejouer actif après `PARTIE.delaiRejouer`). `medailleDe(score)` est exportée : `{ medaille, suivante }` d'après `CONFIG.MEDAILLES`.
- **Dépend de** : `config.js` (`MEDAILLES`, `ECRANS`, `PARTIE`), `textes.js`, `sauvegarde.js` (`lireRecord`)

### sauvegarde.js — mémoire du téléphone
- **Rôle** : le record (F-051), dans `localStorage` sous la clé `midnight-delivery.record` (un texte, relu avec `Number()`). À venir : score cumulé, véhicules, réglages (couches 2 à 4).
- **Fonctions** : `lireRecord()` (0 s'il n'y en a pas, si la valeur est abîmée ou si la mémoire est refusée) ; `enregistrerScore(score)` → `{ record, nouveau }` (égaler le record ne le bat pas ; 0 point n'est jamais un record). Appelée par `main.js` à minuit ; `ecrans.js` lit le record pour l'accueil.
- **Points d'attention** : chaque accès est dans un `try` : en navigation privée, certains navigateurs refusent d'écrire ; le jeu continue et oublie seulement le record.

### audio.js et effets.js (couche 4)
- **audio.js** : musique, effets, sirènes placées dans l'espace (Web Audio). Le son ne démarre qu'après un premier toucher (règle des navigateurs).
- **effets.js** : tremblement, traînée, particules, fenêtres qui s'éteignent à 23 h 59.

## Interactions entre modules
```mermaid
flowchart LR
  CFG[config.js] -.-> TOUS((tous))
  MAIN[main.js] --> CH[chargement.js]
  MAIN --> SC[scene.js]
  MAIN --> PA[partie.js]
  MAIN --> EC[ecrans.js]
  PA --> V[ville.js]
  PA --> J[joueur.js]
  PA --> CAM[camera.js]
  J -- scooter --> CAM
  L[livreur.js] --> J
  VI[virages.js] --> J
  PA --> T[trafic.js]
  PA --> PL[plots.js]
  PA --> CHO[chocs.js]
  T -- voitures --> CHO
  PL -- plots --> CHO
  HA[hasard.js] --> PL
  VI --> T
  PA --> M[missions.js]
  MAIN --> UI[interface.js]
  PA --> G
  J -- cap, sortie --> G
  VI --> G
  MAIN --> MC[minicarte.js]
  SY[symboles.js] --> MC
  SY --> CO[colonnes.js]
  MC -- colis touché --> G
  PA --> CHR[chrono.js]
  CHR -- heure --> UI
  CH --> V
  CH --> J
  CH --> T
  CMD[commandes.js] --> J
  CMD --> UI
  V -- graphe des rues --> J
  V -- graphe des rues --> T
  V -- graphe des rues --> G[guidage.js]
  J -- position --> T
  J -- position --> M
  T -- choc / frôlé --> M
  M -- destination --> G
  G -- flèches --> UI
  M -- score, sacoche, heure --> UI
  M --> S[sauvegarde.js]
  UI --> S
```

## Flux de données
Une image de jeu (environ 1/60 s) :
1. `commandes.js` a noté les intentions du doigt ou du clavier ; `main.js` les prend et les transmet à `joueur.js` (`changerVoie` pour esquiver, `tourner` pour le clignotant).
2. `joueur.js` avance le scooter sur sa rue ou dans son virage, applique le changement de voie, fixe la sortie au point de virage d'après le clignotant, tourne au carrefour (`virages.js`).
3. `trafic.js` avance les voitures (et replace celles trop loin du joueur) ; `chocs.js` compare le rectangle du scooter à ceux des voitures et des plots → choc : −5 s au chrono, « -5 s » à l'écran.
4. `missions.js` reçoit la situation du scooter (rue, position) : devant un dépôt, la sacoche se complète ; devant une adresse → livraison, score. Plus tard, il fera baisser les pourboires et traitera les événements (+10 ; le −5 s ira au chrono).
5. `guidage.js` choisit la destination la plus proche, recalcule le chemin (en ligne droite seulement) et oriente sa flèche.
6. `interface.js` met à jour le HUD, `minicarte.js` redessine la carte ; `scene.js` place la caméra et dessine.
7. À minuit, `main.js` passe à l'état Résultat ; `sauvegarde.js` enregistre record et score cumulé.

## Configuration et environnements
- **Développement** : un serveur local est obligatoire (les modules JavaScript ne marchent pas en ouvrant `index.html` en double-clic). Au choix : extension *Live Server* de VS Code, ou `npx serve .`, ou `python3 -m http.server`.
- **Test sur téléphone** : même Wi-Fi que l'ordinateur et adresse IP locale (ex. `http://192.168.1.20:8080`), ou lien GitHub Pages. L'installation sur l'écran d'accueil demande le lien **https** de GitHub Pages.
- **Publication** : envoi du code sur la branche `main` de https://github.com/gerarbolo/midnight-delivery → GitHub Pages publie automatiquement en 1 à 2 minutes sur https://gerarbolo.github.io/midnight-delivery/. Le fichier vide `.nojekyll` demande à GitHub de servir les fichiers tels quels. L'outil `gh` est installé dans `~/.local/gh/bin/gh`.
- **Applications (M9)** : Capacitor copie le dossier du jeu dans des projets Android Studio et Xcode.
- Aucune variable d'environnement ni clé secrète.

## Décisions techniques
| Date | Décision | Raison | Alternatives écartées |
|---|---|---|---|
| 2026-12-09 | JavaScript + Three.js, sans moteur de jeu | Un seul code pour Android et iPhone, gratuit, adapté à un débutant | Unity, Godot (trop lourds à apprendre en 2 jours) |
| 2026-12-09 | PWA sur GitHub Pages, puis Capacitor | Testable tout de suite par un lien ; stores ensuite sans réécrire | Application native dès le départ |
| 2026-12-09 | Pas d'outil de compilation, Three.js copié dans `lib/` | Rien à installer, fonctionne hors ligne, ce qu'on écrit est ce qui tourne | Vite (plus rapide à recharger, mais une étape de plus à comprendre) |
| 2026-12-09 | Three.js r180 | Version qui a exporté les 19 modèles | Dernière version (risque d'écarts) |
| 2026-12-09 | Conduite sur rails sur un graphe de rues | Conduite libre trop frustrante au doigt et trop complexe | Physique de véhicule |
| 2026-12-09 | Modèles fusionnés en couleurs de sommets + immeubles instanciés | Passer de milliers à moins de ~150 dessins par image sur téléphone | Afficher les modèles bruts |
| 2026-12-09 | Ville générée par une graine fixe | Même carte à chaque partie : le joueur l'apprend | Carte dessinée à la main (trop long), carte aléatoire à chaque partie |
| 2026-12-09 | HUD en HTML/CSS au-dessus du canvas | Plus simple à mettre en page et à rendre lisible que du texte en 3D | HUD dessiné dans Three.js |
| 2026-12-09 | Rues de 50 m entre deux centres de carrefours (au lieu de 40) | Avec 40 m, il restait ~10 m par côté de pâté : les immeubles (10 à 17 m de large) ne tenaient pas | 60 m (rythme plus lent, plus d'immeubles à dessiner) ; immeubles réduits à 65 % (portes plus petites que le livreur) |
| 2026-12-09 | Brouillard de 20 à 90 m (au lieu de 10 à 60) | Avec des rues de 50 m, il faut voir le carrefour suivant pour choisir sa voie avant la ligne de verrou ; pire cas mesuré : 179 000 triangles d'immeubles | 60 m (carrefour suivant caché), 110 m (230 000 triangles, trop près du budget) |
| 2026-12-09 | Réverbères en lumière simulée (tache au sol additive) | Des centaines de vraies lampes sont impossibles sur téléphone | Quelques vraies lampes qui suivent le joueur (plus complexe, à garder pour plus tard si besoin) |
| 2026-12-09 | Tri des immeubles visibles fait par le jeu, à chaque image | Un `InstancedMesh` est dessiné en entier dès qu'un exemplaire est visible (2 millions de triangles) | Découper la ville en quartiers fusionnés (beaucoup plus de mémoire) |
| 2026-12-10 | Caméra : l'angle est amorti, la position suit le scooter sans retard dans le sens de la marche | En ligne droite, la caméra reste exactement à la même place derrière le scooter (pas de flottement) ; dans un virage, elle tourne en ~0,4 s | Amortir aussi la position vers l'avant (le scooter s'éloigne puis se rapproche à chaque freinage) ; caméra rigide (virages brutaux, mal de mer) |
| 2026-12-10 | Caméra : léger retard sur les côtés (0,08 s) | Avec une caméra collée au scooter, c'est la ville qui glisse et le changement de voie se lit mal ; avec ce retard, on voit le scooter s'écarter puis la caméra le recentrer | 0,15 s (le scooter frôlait le bord de l'écran) ; aucun retard |
| 2026-12-10 | « Passer devant » = même rue et à moins de 8 m du point devant la porte | Exact et sans fausse détection : un scooter qui tourne au carrefour ne « passe » pas devant une adresse de la rue d'à côté | Distance à vol d'oiseau (déclenche depuis la rue voisine ou dans un virage) |
| 2026-12-10 | Le symbole des colonnes à 24 m de haut, de taille constante à l'écran | Avec la caméra basse, un symbole tout en haut (60 m) n'entre dans l'image qu'à plus de 150 m ; à 24 m, il dépasse les toits et se voit dès ~60 m | Symbole en haut de la colonne (DESIGN.md d'origine) ; symbole qui rapetisse avec la distance (illisible de loin) |
| 2026-12-10 | Départ devant le dépôt ouest, adresses tirées à plus de 100 m | La partie commence tout de suite par une livraison à faire, et jamais trop facile | Départ au centre (il faut d'abord trouver un dépôt) |
| 2026-12-10 | Frein : vitesse qui change en ligne droite (15 m/s² au frein, 6 m/s² à la reprise) | Arrêt du danger presque immédiat (0,5 s), reprise plus douce qui ne surprend pas | Changement instantané (saut de vitesse) ; amorti exponentiel (n'arrive jamais tout à fait) |
| 2026-12-10 | Réglages d'essai dans l'adresse (`debogage.js`) | Régler le ressenti sur téléphone sans modifier ni republier le code à chaque essai | Modifier `config.js` et republier à chaque essai (1 à 2 min d'attente, cache de 10 min) ; curseurs à l'écran (beaucoup plus de code) |
| 2026-12-10 | La prochaine ligne de verrou du joueur s'allume en cyan (choix du développeur) | Chaque rue a deux lignes (une par sens) et on croise d'abord celle de l'autre sens : il faut savoir laquelle compte | Dents de requin tournées vers le conducteur (plus de géométrie, moins visibles de loin) ; allonger les rues |
| 2026-12-10 | Virages en arc autour d'un pivot fixe, la voie gardée pendant le virage | Trajectoire continue, sans saut, et esquive possible dans le carrefour ; la voie intérieure tourne serré, l'extérieure large | Rejoindre la voie du milieu avant de tourner (on perd l'esquive) ; courbe de Bézier (plus dure à expliquer) |
| 2026-12-10 | La voie **visée** compte au verrou, pas la position du moment | Un glissement lancé juste avant la ligne compte : le joueur n'est pas puni de 0,18 s d'animation | La voie la plus proche de la position réelle (un glissement tardif serait perdu) |
| 2026-12-10 | Glissement : la voie change dès le seuil de 30 px passé, une seule fois par doigt | Réaction immédiate, sans attendre que le doigt se lève ; impossible de changer de deux voies sans le vouloir | Changer au lever du doigt (plus lent) ; une voie de plus à chaque nouveau seuil parcouru (risque de doubler) |
| 2026-12-10 | Livreur fusionné en un seul objet, enfant du scooter | Un seul dessin de plus ; il suit le scooter sans calcul | Un objet par membre (14 dessins), modèle 3D externe (aucun dans les ressources) |
| 2026-12-10 | Le chrono compte le temps restant, dans son propre fichier | Un choc (M3.4) retire simplement 5 s ; l'heure s'en déduit ; `missions.js` reste centré sur les colis | Compter le temps écoulé (il faudrait l'augmenter au choc, moins parlant) ; chrono dans `missions.js` (fichier plus long, deux sujets) |
| 2026-12-10 | ~~Rejouer = recharger la page, possible après 1,5 s~~ (remplacée en M5.1, voir plus bas) | Repart d'un état propre sans écrire de remise à zéro ; le délai évite de relancer par un doigt encore posé à minuit | Remettre chaque module à zéro (beaucoup de code, prévu avec l'écran de résultat en M5) ; relancer au premier contact (partie relancée sans le vouloir) |
| 2026-12-10 | HUD provisoire en haut à droite | Ne gêne pas le panneau de mesures en haut à gauche ; remplacé en M4.1 | Disposition finale tout de suite (prévue en M4, avec la mini-carte) |
| 2026-12-10 | Trafic : un seul véhicule par carrefour, place demandée dans la rue de sortie | Aucune voiture ne peut en traverser une autre, et aucun blocage n'est possible (une voiture entrée peut toujours ressortir) ; vérifié par 6 parties simulées de 10 min | Laisser les voitures se croiser dans les carrefours (elles se traversent) ; feux tricolores (beaucoup plus de code) |
| 2026-12-10 | Trafic : vitesse = place libre devant ÷ 1 s, plafonnée | Une seule règle pour suivre une voiture et s'arrêter au carrefour ; elle ne peut jamais provoquer de choc (on avance au plus d'un dixième de la place libre par image) | Accélération et freinage calculés (plus de réglages, risque de dépassement) |
| 2026-12-10 | Trafic : 20 voitures autour du joueur, replacées dans le brouillard | 9 à 10 voitures à moins de 90 m pour le prix de 20 ; jamais d'apparition à l'écran | Voitures réparties dans toute la ville (2 fois moins autour du joueur pour le même coût) ; créer et supprimer des voitures (mémoire, saccades) |
| 2026-12-10 | Les voitures freinent derrière le scooter, même dans un virage (choix du développeur, M3.4) | Seuls comptent les chocs que le joueur voit venir (voitures d'en face, voitures rattrapées, plots) ; un choc par derrière, invisible, serait injuste | Les voitures ignorent le joueur (choc possible quand il freine) |
| 2026-12-10 | Chocs : rectangles vus de dessus comparés depuis chacun des deux (axes séparateurs) | Exact dans tous les cas, virages et voitures en biais compris, en quelques lignes ; le scooter est réduit de 15 cm pour pardonner les frôlements | Distance entre les centres (faux pour des objets longs) ; même rue et même voie seulement (rate les chocs dans les carrefours) ; moteur physique (beaucoup trop lourd) |
| 2026-12-10 | Un choc ne compte qu'une fois par contact, puis 1,5 s d'invincibilité | Rester collé à une voiture ne coûte que 5 s ; un obstacle touché pendant l'invincibilité ne compte pas non plus quand elle finit, s'il est toujours touché | Invincibilité seule (rester collé plus de 1,5 s coûterait un 2e choc) |
| 2026-12-10 | Pas de rebond au choc : le scooter passe au travers | Le joueur garde le contrôle et la vitesse ; la pénalité est le temps perdu | Arrêter ou repousser le scooter (frustrant, et il faudrait gérer le recul sur les rails) |
| 2026-12-10 | Pause simple dès M4.1 (bouton, Échap ou P ; toucher pour reprendre) | Le plan demandait le bouton pause en M4.1 : un bouton sans effet serait du code mort ; figer la partie ne coûte que quelques lignes dans `main.js` | Bouton inactif jusqu'en M5.1 ; écran de pause complet tout de suite (Recommencer demande la remise à zéro de M5.1) |
| 2026-12-10 | Frein au bouton FREIN (64 px, bas à droite) au lieu de la moitié droite de l'écran | Disposition de la maquette ; le bouton s'allume quand il est tenu, au doigt comme au clavier | Garder toute la moitié droite (plus facile à toucher, mais rien ne le montre) |
| 2026-12-10 | Panneau de mesures en haut à droite, petit, sous la mini-carte depuis M4.3 | En bas à gauche, il cachait le bas du scooter sur un écran de téléphone | Le cacher (on perd les images/s pendant les essais sur téléphone) |
| 2026-12-10 | Guidage : plus court chemin parcouru sur les seules sorties que donnent les trois voies | Le conseil est toujours faisable : au bord de la ville, il passe par le demi-tour que la voie donne vraiment ; le robot qui ne suit que les flèches livre ~22 colis en 10 min | Plus court chemin sur la carte seule (il pourrait conseiller une sortie qui n'existe pas) ; algorithme de Dijkstra (inutile : toutes les rues font 50 m) |
| 2026-12-10 | Destination = l'adresse la plus proche en suivant les rues, avec 5 m d'avance pour l'actuelle | Le joueur n'a rien à choisir avant la mini-carte (F-036, M4.3) ; la marge évite que la flèche hésite entre deux adresses | La 1re case de la sacoche (souvent loin) ; la plus proche à vol d'oiseau (peut être de l'autre côté d'un pâté) |
| 2026-12-10 | Flèches des voies : ce que donne vraiment chaque voie, visibles toute la ligne droite | Au bord de la ville, la voie « gauche » peut aller tout droit ou faire demi-tour : la flèche le dit ; avec des rues de 50 m, on approche toujours d'un carrefour | Flèche absente quand la direction n'existe pas (on ne sait pas ce que fait la voie) ; flèches seulement près du carrefour (apparitions et disparitions sans cesse) |
| 2026-12-10 | Flèche 3D relevée vers la caméra et dessinée par-dessus tout | À plat, vue de derrière par une caméra basse, elle se lit mal ; à 2,1 m, la tête du livreur la coupait | Flèche verticale (on ne voit pas vers où elle tourne) ; flèche au sol (cachée par le scooter) |
| 2026-12-10 | Mini-carte qui tourne avec le scooter, centrée sur lui, 250 m autour (choix du développeur) | Gauche sur la carte = gauche dans la rue ; à 250 m, les rues font 6 px et les symboles se touchent au doigt ; un colis plus loin reste visible, collé au bord dans sa direction | Nord en haut, toute la ville (plus simple pour choisir, mais gauche et droite s'inversent en roulant vers le sud) ; toute la ville en tournant (rues de 2 à 3 px, symboles trop serrés pour le doigt) |
| 2026-12-10 | Mini-carte dans son propre fichier, redessinée à chaque image | `interface.js` reste centré sur le HTML du HUD ; redessiner ~110 traits coûte peu, et la carte tourne sans cesse | Dans `interface.js` (fichier plus long, deux sujets) ; ne redessiner que si le scooter a bougé (il bouge toujours) |
| 2026-12-10 | Le colis touché reste la destination jusqu'à sa livraison | Le joueur garde la main sur son plan de route ; après la livraison, le guidage reprend le plus proche sans rien demander | Choix oublié au carrefour suivant ; choix gardé pour toute la partie (absurde une fois livré) |
| 2026-12-10 | Recommencer = retirer la partie et en créer une neuve ; le décor, lui, est créé une seule fois (M5.1) | Tout repart exactement comme au premier lancement, sans liste de choses à remettre à zéro qu'on pourrait oublier (vérifié : partie neuve identique à la première) ; la ville (le plus long à créer) n'est pas refaite | Une fonction de remise à zéro dans chaque module (beaucoup de code, un oubli possible à chaque ajout) ; recharger la page (interdit par le critère de M5.1, et tout est rechargé) |
| 2026-12-10 | Écrans en HTML par-dessus la 3D, sans flou ; portrait par le CSS seul | La ville de nuit reste visible derrière ; un flou de toute la 3D coûterait cher au téléphone ; le CSS suit l'orientation sans code | Écrans dessinés dans Three.js ; flou d'arrière-plan (`backdrop-filter`) |
| 2026-12-10 | Le jeu se met en pause tout seul (page cachée, portrait) mais ne reprend jamais tout seul | En revenant dans l'appli, le joueur reprend quand il est prêt, au bouton Reprendre | Reprise automatique (la partie repartirait avant que le joueur ne regarde) |
| 2026-12-10 | Médailles provisoires : bronze 200, argent 400, or 600 points (remplacé en M5.3, voir plus bas) | Le robot qui suit le guidage livre ~4 colis en 2 minutes : l'argent est à sa portée, l'or demande mieux ; à recalculer en M6 avec les pourboires | Paliers en nombre de colis (le score changera de sens avec les pourboires de M6) |
| 2026-12-10 | Installation sans service worker (M5.2) | Chrome juge le jeu installable avec le seul manifest ; un service worker garderait les fichiers en cache et rendrait les mises à jour encore plus lentes à arriver (piège P-09) | Service worker avec cache hors ligne (à envisager pour les stores, M9) |
| 2026-12-10 | Lato copiée telle quelle, convertie en woff2, sans en retirer de caractères | Sa licence (OFL) réserve le nom « Lato » : une version réduite devrait changer de nom ; le woff2 ne fait que compresser (635 Ko pour 3 graisses, contre 6,7 Mo de modèles) | Réduire la police aux caractères utiles (~4 fois plus légère, mais à renommer) ; police du téléphone (aspect différent entre Android et iPhone) |
| 2026-12-10 | Plots fabriqués dans le code, au milieu des rues | Aucun des 19 modèles n'est un plot ; au milieu de la rue, ils ne gênent jamais le choix de voie à la ligne de verrou | Chantiers près des carrefours (ils forceraient la sortie) |
| 2026-12-10 | Choisir sa direction en touchant une flèche, qui envoie le scooter dans sa voie (choix du développeur après les premiers essais) | « On ne comprend pas trop comment ça marche » : relier voie et virage demandait une explication ; la flèche dit ce qu'elle fait. Le verrou, le guidage et les virages ne changent pas : la flèche ne fait que choisir la voie | Flèche qui choisit le virage quelle que soit la voie (plus clair, mais calcul des virages à refaire la veille du rendu) ; pilote automatique (on ne se dirige plus) ; garder le glissement avec une aide (même principe, toujours à expliquer) |
| 2026-12-10 | Direction aux clignotants ↰ ↱ sous les pouces, indépendante de la voie, modifiable jusqu'au point de virage ; ligne de verrou retirée (choix du développeur, 2e retour d'essai) | « Vraiment compliqué », « on veut avoir la main totale sur la direction » : avec les flèches, la direction restait liée à la voie et figée 15 m avant le carrefour. Les virages se calculaient déjà depuis n'importe quelle voie : seul le moment du choix change | Flèches au centre indépendantes des voies (loin des pouces) ; toucher les moitiés de l'écran (touchers involontaires) ; conduite libre au volant (2-3 jours de travail, impossible avant le rendu) |
| 2026-12-10 | Médailles : bronze 200, argent 300, or 500 points (2, 3, 5 colis ; choix du développeur) | En 2 minutes, un robot parfait livre 3 à 5 colis (moyenne 4) et le développeur 4 ou plus : avec 6 colis, l'or était hors de portée ; à 5, il demande une très bonne partie, et le bronze reste accessible à un débutant (jury) | Bronze 1, argent 2, or 4 (or presque à chaque partie pour un joueur habitué) ; garder 2, 4, 6 |
| 2026-12-10 | ↰ ↱ : toucher bref = changer de voie, appui maintenu 0,35 s = clignotant (choix du développeur, M5.4) | Deux boutons sous les pouces font tout ; le remplissage cyan montre quand l'appui devient « long » ; l'intention de tourner part dès 0,35 s, sans attendre qu'on lâche | Garder le glissement pour les voies (deux gestes à apprendre), double toucher pour tourner (plus lent, ratés fréquents) |
| 2026-12-10 | Glissement du pouce gauche retiré (M5.4) | Il faisait double emploi avec le toucher bref, et un pouce posé pour glisser pouvait toucher ↰ par erreur | Le garder en plus des boutons |
| 2026-12-10 | ↰ ↱ : un toucher = tourner, le même côté retouché reste allumé ; glissement du pouce n'importe où sur la ville = changer de voie (choix du développeur, 3e retour d'essai, M5.4) | « Je veux le contrôle total » : avec l'appui maintenu, un toucher un peu court changeait de voie au lieu de tourner, et un 2e toucher éteignait le clignotant ; deux gestes bien distincts ne se confondent plus. Remplace les deux lignes précédentes | Petits boutons de voie au-dessus des flèches (4 boutons), appui long = voie, plus de changement de voie |
| 2026-12-10 | Retour à la voie du milieu dans chaque nouvelle rue, virage ou tout droit (choix du développeur, M5.4) | Le scooter est toujours « sous la file du milieu » ; une esquive est un écart passager | Retour seulement après un virage ; voie gardée (M2) |
| 2026-12-10 | HUD allégé (M5.4) : pause dessinée en 36 px (touchable sur 48), heure 22 px, sacoche 34 px, score 20 px, mini-carte 112 px | « Pas aussi envahissant dans l'écran » (développeur) ; la pause garde une zone de 48 px pour le doigt (marge transparente) | Masquer des éléments, HUD repliable (un geste de plus) |
| 2026-12-10 | Panneau de mesures et vue de dessus retirés ; réglages d'essai gardés, invisibles (`essais.js`) (M5.4) | Le joueur ne voit aucun outil de développement ; les réglages d'essai servent encore aux essais sur téléphone | Tout retirer ; cacher le panneau derrière une adresse spéciale |

## À préciser
- Vespa : 14 696 triangles, trois fois plus que le scooter ; à alléger si le téléphone ralentit avec elle.
- Le scooter du joueur mesure 0,74 × 1,45 × 2,20 m (mesuré en M0.2, fanion compris) et regarde vers +z comme les autres. Le fanion peut être gardé (repère visuel) ou masqué (`masquer` dans `config.js`).
- `Building 2` (palais vénitien) contient un morceau de canal et des poteaux d'amarrage (`canal`, `mooring_poles`) : à masquer ou à placer en bord d'eau.
- Budget visé sur téléphone : moins de ~150 dessins et ~300 000 triangles par image (à confirmer par mesure en M1).
- **Pub très fréquent** : le pub (`immeuble5`, le plus étroit) sert souvent à combler la fin des rangées : 112 pubs sur 462 bâtiments. À équilibrer si la ville paraît répétitive (poids par immeuble dans `config.js`).
- **iPhone à 30 images/s** (Android à 60) au niveau de la rue, mesuré le 10 déc. (avant le scooter) : pile au seuil. Android toujours à **60 images/s** avec le scooter, le trafic et les chocs (mesuré le 10 déc. après M3.4) ; iPhone à remesurer. Vérifier d'abord que le mode « Économie d'énergie » de l'iPhone est coupé (il bloque Safari à 30 images/s). Si le scooter et le trafic le font passer sous 30 : brouillard ramené à 75 m, puis densité de pixels à 1,25.
