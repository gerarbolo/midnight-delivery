# Midnight Delivery — Dossier de conception

**La ville dort. Les colis n'attendent pas.**

Projet de formation, 10 et 11 décembre 2026 · gerarbolo · version rendue : couche 1

| Genre | Format | Plateforme |
|---|---|---|
| Arcade / gestion du temps | Jeu 3D, vue à la 3e personne | Téléphone en paysage, dans le navigateur (ordinateur au clavier pour tester) |

- **Jouer** : https://gerarbolo.github.io/midnight-delivery/ (téléphone tenu en paysage ; installable sur l'écran d'accueil)
- **Sources** : https://github.com/gerarbolo/midnight-delivery

Ce dossier décrit le jeu **tel qu'il a été construit**. Le dossier de projet initial prévoyait un prototype 2D vu de dessus, au clavier ; le chapitre 6 liste ce qui a changé, et pourquoi.

![Une partie : le scooter tourne à gauche vers l'adresse ■, signalée par sa colonne de lumière](Dossier/images/partie.jpg)

---

## 01. Le concept de jeu

### Pitch et public
Un coursier de nuit traverse en scooter une ville européenne endormie pour livrer un maximum de colis entre 23 h et minuit. Le jeu vise les adolescents et les adultes, amateurs de jeux d'arcade courts et accessibles. Une partie dure **2 minutes**.

### Boucle de jeu
Charger › Choisir sa route › Livrer › Recommencer

1. **Charger** : passer devant l'un des deux dépôts (colonne de lumière cyan ◆) remplit la sacoche de **3 colis**, chacun pour une adresse différente (●, ▲, ■ : jaune, orange, vert-jaune).
2. **Choisir sa route** : une flèche au-dessus du scooter montre la rue à prendre vers l'adresse la plus proche ; toucher un colis sur la mini-carte le choisit comme destination. L'ordre des livraisons est la vraie décision du joueur.
3. **Livrer** : passer devant l'adresse livre le colis (+100 points). Sacoche vide : retour au dépôt le plus proche.
4. La boucle tourne jusqu'à minuit.

### Règles et score
- La partie va de **23:00 à 00:00**, en 120 secondes réelles ; une minute de jeu dure 2 secondes. Le chrono tourne pendant tous les déplacements.
- Chargement et livraison sont **automatiques** quand le scooter passe devant le dépôt ou l'adresse.
- Chaque colis livré rapporte **100 points**, une seule fois.
- Un **choc** contre une voiture ou un plot de chantier retire **5 secondes**, suivi de 1,5 s d'invincibilité (le scooter clignote). Pas de rebond : le joueur garde la main.
- Le meilleur score est gardé sur le téléphone.

### Fin de partie et médailles
Il n'y a pas de victoire à 5 colis ni de défaite : à minuit pile, la partie s'arrête net et le résultat donne une **médaille** selon le score.

| Médaille | Score | Colis livrés |
|---|---|---|
| Bronze | 200 points | 2 |
| Argent | 300 points | 3 |
| Or | 500 points | 5 |

Les paliers ont été réglés après les essais : un robot qui suit parfaitement le guidage livre 3 à 5 colis par partie (4 en moyenne), et les premiers joueurs en livrent 4 ou plus.

### Ce qui rend le jeu ludique
Choisir l'ordre de livraison et le bon virage sous la pression du temps, esquiver le trafic au dernier moment, apprendre la ville (elle est la même à chaque partie) et battre son record. La conduite reste simple : le scooter avance seul, le joueur décide.

---

## 02. Commandes et interface

### Commandes
Deux gestes bien distincts : toucher une flèche pour tourner, glisser le pouce pour esquiver. Le joueur n'a jamais à viser.

| Action | Téléphone | Ordinateur (pour tester) |
|---|---|---|
| Tourner au prochain carrefour | Toucher ↰ (en bas à gauche) ou ↱ (en bas à droite) : le clignotant de ce côté s'allume ; le retoucher le laisse allumé | ← ou → |
| Aller tout droit | Ne rien toucher (ou laisser le clignotant éteint) | — |
| Changer de voie (esquiver) | Glisser le pouce vers la gauche ou la droite, n'importe où sur la ville | Q ou D |
| Freiner | Garder le doigt sur FREIN (au-dessus de ↱) | Flèche bas ou S |
| Pause | Bouton en haut à gauche | Échap ou P |

- Le scooter roule sur **3 voies** : à droite le trafic dans son sens, à gauche le trafic d'en face, au milieu des plots de chantier par endroits. Il roule au milieu et y revient dans chaque nouvelle rue.
- Le joueur a le **contrôle total** de sa route : le dernier côté touché avant l'entrée du carrefour décide, depuis n'importe quelle voie. La flèche cyan au-dessus du scooter est un GPS : elle conseille, elle ne décide pas.
- Le **demi-tour** n'existe qu'en bord de ville : un virage raté coûte un détour.

![↱ touché : le clignotant droit s'allume (cyan) ; ↰ est effacé, faute de rue à gauche](Dossier/images/clignotant.jpg)

### Interface en partie
- **En haut à gauche** : pause, heure (23:42) et barre de temps restant (jaune à 23:50, rose clignotante à 23:59) ; dessous, les 3 cases de la sacoche. La case de la destination visée est agrandie.
- **En haut au centre** : le score.
- **En haut à droite** : la mini-carte, qui tourne avec le scooter (le haut = devant) et montre 250 m autour. Toucher un colis le choisit comme destination.
- **Dans la ville** : une flèche cyan au-dessus du scooter indique la rue à prendre ; une colonne de lumière de la couleur du colis marque chaque adresse, et une colonne cyan marque chaque dépôt, visibles par-dessus les toits.
- **En bas** : ↰ et ↱. Celui qui mène à la destination est cerclé de jaune ; un côté sans rue au prochain carrefour est effacé et ne répond plus ; le clignotant allumé clignote en cyan. « -5 s » apparaît en rose à chaque choc.

Après les essais sur téléphone, l'interface a été allégée pour laisser voir la ville. Les boutons restent assez grands pour le doigt : 48 px au moins.

### Écrans
1. **Chargement**, avec une barre de progression.
2. **Accueil** : titre, accroche, règles en 3 lignes, record, boutons Jouer et Crédits.
3. **Partie**.
4. **Pause** : Reprendre, Recommencer. La partie se met aussi en pause toute seule si l'on quitte l'application ou si l'on tourne le téléphone en portrait.
5. **Résultat** (« Minuit ! ») : médaille, score qui défile, colis livrés, record et « Nouveau record ! », boutons Rejouer et Accueil.
6. **Crédits**, et un écran « Tournez votre téléphone » en portrait.

| | |
|---|---|
| ![Accueil](Dossier/images/accueil.jpg) | ![Résultat : médaille d'or, 5 colis](Dossier/images/resultat.jpg) |
| ![Pause](Dossier/images/pause.jpg) | ![Crédits](Dossier/images/credits.jpg) |

---

## 03. Univers et direction artistique

Une ville européenne en 3D low-poly aux couleurs unies, plongée dans la nuit : rues bleu nuit, réverbères chauds, fenêtres et vitrines allumées, brouillard qui efface les rues lointaines.

### Codes couleur
Les couleurs du dossier initial sont gardées, et chaque couleur a un seul sens. Les symboles doublent les couleurs pour rester lisibles.

| Couleur | Code | Sens |
|---|---|---|
| Nuit | `#111827` | Ciel, brouillard, fonds de l'interface |
| Asphalte | `#263449` | Routes, bouton frein |
| Joueur | `#4DE3DC` (cyan) | Le joueur, les dépôts, la flèche de guidage, les boutons principaux |
| Danger | `#F472A6` (rose) | Chocs, temps perdu, dernière minute |
| Colis | `#FCD27B` jaune ●, `#FFA552` orange ▲, `#C6E95B` vert-jaune ■ | Une couleur et un symbole par colis de la sacoche |

Police : **Lato** (Black pour les titres et le HUD, Regular pour les textes), avec une ombre portée pour rester lisible devant les vitrines.

### Modèles 3D
19 modèles low-poly de 1DesignTool, dans le même style, recolorés par leurs matériaux d'origine :

- le **scooter** rouge à coffre de livraison (le joueur) ;
- **5 voitures** pour le trafic, une **camionnette** devant chaque dépôt ;
- **6 immeubles**, un **café d'angle** pour les coins de rue et un **campanile** de 42 m au centre, repère visible de toute la ville ;
- la **police**, les **pompiers** et une **Vespa**, chargés pour les couches suivantes.

![Une rue : une voiture, un plot de chantier sur la voie du milieu, les vitrines allumées](Dossier/images/trafic.jpg)

Fabriqués dans le code, sans modèle : le **livreur** en blocs (14 pavés colorés), les **réverbères** (lumière simulée par une tache au sol) et les **plots de chantier**.

La ville fait **8 × 8 carrefours** (rues de 50 m, 462 bâtiments), tirés au hasard avec une graine fixe : elle est identique à chaque partie, et le joueur l'apprend.

---

## 04. Réalisation technique

### Technologie
- **JavaScript** en modules natifs, **sans moteur de jeu ni outil de compilation** : les fichiers sont servis tels quels.
- **Three.js r180** (3D dans le navigateur, licence MIT), copié dans le projet : rien n'est chargé depuis Internet.
- **HTML et CSS** pour toute l'interface, par-dessus la 3D.
- **Web app installable** (manifest, icônes, plein écran paysage), hébergée gratuitement sur **GitHub Pages**. Le même code pourra devenir une application Android et iPhone (Capacitor), sans réécriture.

### Architecture
29 petits fichiers JavaScript par sujet (~4 000 lignes), commentés en français. Deux règles :

- **un réglage = un seul endroit** : vitesses, distances, durées, points, couleurs dans `js/config.js`, avec l'unité de chaque valeur ;
- **tous les textes affichés** dans `js/textes.js`.

| Module | Rôle |
|---|---|
| `main.js` | Démarrage, boucle de jeu (`requestAnimationFrame`), enchaînement des écrans |
| `partie.js` | Le décor (créé une fois) ; une partie neuve à chaque Jouer, Recommencer ou Rejouer |
| `chargement.js` | Charge et prépare les 19 modèles (fusion des morceaux, pièces lumineuses à part) |
| `ville.js`, `batiments.js`, `reverberes.js`, `plots.js` | La ville : graphe des rues, routes, immeubles, éclairage, chantiers |
| `joueur.js`, `virages.js`, `livreur.js`, `camera.js` | Le scooter sur rails, les virages en arc, le livreur, la caméra 3e personne |
| `commandes.js` | Traduit le doigt et le clavier en intentions (voie, tourner, frein, pause) |
| `trafic.js`, `chocs.js` | Les voitures sur le graphe et les chocs |
| `missions.js`, `adresses.js`, `colonnes.js`, `chrono.js` | Dépôts, sacoche, livraisons, score, colonnes de lumière, temps |
| `guidage.js`, `minicarte.js` | Plus court chemin, flèche, clignotant conseillé, mini-carte |
| `interface.js`, `ecrans.js`, `sauvegarde.js` | HUD, écrans, record |

### Choix techniques principaux
- **Conduite sur rails** : la ville est un graphe (carrefours reliés par des rues). Le scooter avance seul sur ce graphe ; le joueur choisit sa voie et ses virages. Les virages sont des arcs de cercle, le demi-tour un demi-cercle. La conduite libre a été écartée : trop frustrante au doigt et trop complexe à coder.
- **Clignotant** : le choix du joueur est lu au « point de virage », à l'entrée du carrefour. Avant, il peut changer d'avis autant qu'il veut.
- **Guidage** : un plus court chemin (parcours en largeur) sur le graphe, qui n'utilise que les sorties que le scooter peut vraiment prendre.
- **Trafic** : 20 voitures autour du joueur, replacées dans le brouillard ; un seul véhicule à la fois par carrefour, ce qui évite tout blocage ; les voitures freinent derrière le scooter.
- **Chocs** : rectangles vus de dessus comparés exactement (axes séparateurs), virages et voitures en biais compris.
- **Temps** : tout avance selon le temps écoulé réel, plafonné, pour que le jeu soit le même à 30 ou 60 images par seconde.
- **États** : chargement → accueil → partie (↔ pause) → résultat → partie neuve ou accueil. Recommencer retire la partie et en crée une neuve : rien n'est à remettre à zéro à la main.

### Performance sur téléphone
Budget fixé : moins de ~150 dessins et ~300 000 triangles par image.

- Les morceaux de chaque modèle sont **fusionnés** au chargement : un immeuble passe d'environ 35 dessins à 2.
- Les immeubles et voitures identiques sont dessinés **en une fois** (`InstancedMesh`), et seuls ceux devant la caméra et avant le brouillard sont envoyés à chaque image.
- Les réverbères sont des **lumières simulées** : des centaines de vraies lampes seraient impossibles sur un téléphone.
- Mesures au niveau de la rue : 22 dessins et ~170 000 triangles pour la ville. Le jeu tourne à **60 images/s sur Android**, trafic compris, et à **30 images/s sur iPhone** pour la ville seule, pile au seuil visé.

---

## 05. Tests et validation

### Les tests du dossier initial
Un robot joue **12 parties complètes** (8 en suivant le guidage, 4 au hasard, avec du frein et des pauses) et vérifie à chaque image :

| Test demandé | Vérification | Résultat |
|---|---|---|
| Un colis ne rapporte des points qu'une fois | +100 par colis qui quitte la sacoche ; rester 10 images devant une adresse ne rapporte qu'une fois | 0 faute |
| Le chronomètre s'arrête en pause | En pause, rien ne bouge : chrono, score, scooter, voitures | 0 faute |
| Les collisions sont cohérentes | Chaque choc retire exactement 5 s, jamais deux chocs en moins de 1,5 s | 0 faute |
| Les fins de partie fonctionnent | La partie finit à 00:00, plus rien ne bouge ni ne rapporte ensuite | 0 faute |
| Le redémarrage remet tout à zéro | Chaque partie neuve repart à zéro, la scène revient au seul décor | 0 faute |
| Le joueur ne traverse pas les bâtiments | Conduite sur rails : le scooter ne quitte jamais la route (vérifié sur 5 minutes simulées) | Garanti par conception |

### Autres vérifications
- Chaque étape a ses propres tests, sur une vraie partie : commandes (22 cas), clignotants (13 cas), chocs (18), missions (9), chrono (8), record (10), partie (15).
- Un robot qui suit seulement le clignotant conseillé livre 24 colis en 10 minutes de jeu avec le trafic. Sur 147 carrefours, le scooter n'a jamais pris une autre sortie que celle du clignotant allumé.
- Parcours complet de tous les écrans dans Chrome, au doigt simulé, sans aucune erreur. Une partie entière jouée par un robot y finit avec la médaille d'or (5 colis).
- Le développeur a fait ses essais sur Android et sur iPhone par le lien GitHub Pages. Leurs retours ont changé les commandes trois fois et allégé l'interface (chapitre 6).

---

## 06. Du dossier initial au jeu rendu

### Ce qui a changé
| Dossier initial | Jeu rendu | Pourquoi |
|---|---|---|
| 2D vue de dessus, Canvas 2D | 3D à la 3e personne, Three.js | 19 modèles 3D low-poly trouvés ; immersion plus forte |
| Ordinateur, clavier | Téléphone en paysage, deux pouces ; clavier gardé pour tester | Jeu pensé pour le téléphone ; testable par un simple lien |
| Conduite libre aux flèches | Conduite sur rails : voie et virages | Conduite libre trop frustrante au doigt et trop complexe à coder |
| 5 colis, victoire ou défaite | Pas de plafond : livrer jusqu'à minuit, médaille bronze, argent ou or | Une partie ne s'arrête jamais avant minuit ; la médaille et le record donnent l'objectif |
| Un dépôt, un colis à la fois | Deux dépôts, sacoche de 3 colis, ordre de livraison libre | Une vraie décision à chaque tournée |
| Carte fixe, 5 destinations | Ville 8 × 8 générée avec une graine fixe, adresses tirées au hasard | Plus d'exploration ; la ville reste la même d'une partie à l'autre |
| Ligne de verrou : la voie occupée 10 m avant le carrefour décide du virage (briefing du 9 déc.) | Clignotants ↰ ↱ : un toucher pour tourner ; glisser le pouce pour changer de voie | Trois retours d'essai : « on ne comprend pas trop comment ça marche », « vraiment compliqué », puis « je veux le contrôle total ». Un essai intermédiaire (toucher bref = voie, appui maintenu = tourner) a été abandonné : un toucher un peu court changeait de voie au lieu de tourner |
| Musique et effets sonores | Pas encore de son | Reporté à la couche 4, pour tenir l'échéance |

### Méthode
- Le jeu a été construit en **4 couches**. Chacune devait finir par un jeu complet et jouable ; la **couche 1** est celle rendue ici.
- La couche 1 est découpée en **6 étapes** (M0 à M5) et 19 sous-étapes. Chaque sous-étape a un critère de fin vérifiable. Un **plan de repli** était prêt si le temps manquait : ville 4 × 4, pas de flèches de carrefour, etc. Il n'a pas servi.
- Une documentation est tenue à jour à chaque étape, dans `Docs/` : fonctionnalités, architecture et décisions, design, plan de développement, bugs rencontrés avec leurs causes et remèdes. Un audit du code a eu lieu à la fin de la ville (M1).
- Le code a été écrit avec l'aide de Claude (Anthropic). Le développeur a pris chaque décision de conception et fait les essais sur téléphone.
- **Calendrier réel** : 27 versions publiées entre le 9 décembre au soir et le 10 décembre. Fondations et ville le 9, puis conduite, livraisons, trafic, interface, écrans et premiers retours d'essai le 10.

---

## 07. Livrables, ressources et licences

### Livrables
| Livrable | Où |
|---|---|
| Dossier de conception | Ce document : `Docs/DOSSIER_DE_CONCEPTION.md` et sa version PDF |
| Fichiers sources du jeu | https://github.com/gerarbolo/midnight-delivery |
| Version ouvrable dans le navigateur | https://gerarbolo.github.io/midnight-delivery/ |
| Ressources avec leurs licences | Tableau ci-dessous, écran Crédits du jeu et `README.md` |
| Courte vidéo de démonstration | Non fournie (choix du développeur) ; les captures de ce dossier montrent la règle, une livraison en cours et l'écran de résultat |

### Ressources utilisées
| Ressource | Auteur | Licence |
|---|---|---|
| Three.js r180 (moteur 3D) | Three.js Authors | MIT |
| 19 modèles 3D low-poly | 1DesignTool (StoicSoft), 1designtool.com/3d | « Free to use. Not free to re-sell. » : usage permis, y compris commercial, crédit non obligatoire ; interdit de revendre ou redistribuer les fichiers seuls |
| Police Lato | Łukasz Dziedzic | SIL Open Font License 1.1 |
| Livreur, réverbères, plots, icônes, symboles | Fabriqués pour le jeu | — |
| Sons et musique | Aucun pour l'instant | — |

Avant une publication sur les stores, il faudra faire confirmer par StoicSoft que les modèles peuvent rester en clair dans un dépôt public.

### Après la formation
- **Couche 2, le sel** : pourboire qui baisse, « Frôlé ! », combo, trafic qui s'intensifie.
- **Couche 3, la profondeur** : turbo, colis fragiles et express, raccourcis secrets, police et pompiers.
- **Couche 4, la signature** : la ville qui s'éteint à minuit, la musique et les sons, les effets visuels, la Vespa et le vélo cargo à débloquer.
- Puis les applications Android et iPhone.
