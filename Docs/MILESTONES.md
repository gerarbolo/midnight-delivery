# Plan de développement — Midnight Delivery

Dernière mise à jour : 2026-12-10

> **Statut du plan** : validé le 9 déc. 2026. Délai retenu : **couche 1 (le socle) jouable et rendue pour la formation des 10 et 11 décembre 2026**, puis couches 2 à 4 et applications des stores après la formation.

## Vue d'ensemble
| Milestone | Objectif | Fonctionnalités | Avancement | Audit | Statut |
|---|---|---|---|---|---|
| M0 | Fondations : projet, Three.js, modèles, mise en ligne | F-100 | 3/3 | 🔍 fait avec M1 ([AUDIT_01](Audit/AUDIT_01.md)) | ✅ |
| M1 | La ville de nuit | F-020, F-021, F-022, F-024, F-025, F-101 | 3/3 | 🔍 fait ([AUDIT_01](Audit/AUDIT_01.md)) | ✅ |
| M2 | Conduite sur rails | F-010 à F-017, F-023, F-102 | 4/4 | | ✅ |
| M3 | Boucle de livraison | F-001, F-002, F-030 à F-034, F-040 à F-043, F-050, F-065 | 4/4 | | ✅ |
| M4 | Interface et guidage | F-036, F-060 à F-064, F-066, F-067, F-110, F-111 | 3/3 | | 🚧 |
| M5 | Écrans, téléphone et rendu de la formation | F-003, F-004, F-005, F-019, F-051, F-056, F-070 à F-076, F-103, F-104 | 1/4 | 🔍 | 🚧 |
| M6 | Le sel (couche 2) | F-006, F-035, F-044, F-052, F-068 | 0/4 | | 📝 |
| M7 | La profondeur (couche 3) | F-018, F-026, F-037, F-038, F-045, F-055 | 0/4 | | 📝 |
| M8 | La signature (couche 4) | F-053, F-054, F-080 à F-084, F-090 à F-093, F-105, F-112 | 0/5 | 🔍 | 📝 |
| M9 | Applications Android et iPhone | F-106, F-107, F-108 | 0/3 | 🔍 | 📝 |

Statuts : 📝 À faire · 🚧 En cours · ✅ Fait

Correspondance avec les couches du briefing : **couche 1 = M0 à M5**, couche 2 = M6, couche 3 = M7, couche 4 = M8. Chaque couche se termine par un jeu complet et jouable : si le temps manque, on s'arrête à la dernière couche finie.

### Calendrier de la formation (couche 1)
| Créneau | Sous-étapes | Résultat attendu |
|---|---|---|
| Jeudi 10, matin | M0.1 → M1.3 | Les modèles chargés, la ville de nuit visible sur le téléphone |
| Jeudi 10, après-midi | M2.1 → M3.2 | On conduit dans la ville, on charge et on livre des colis |
| Vendredi 11, matin | M3.3 → M4.3 | Partie complète avec trafic, HUD, mini-carte et guidage |
| Vendredi 11, après-midi | M5.1 → M5.4 | Écrans, installation sur téléphone, tests, rendu |

**Plan de repli** si le jeudi soir M3.2 n'est pas atteint, dans cet ordre :
1. Ville réduite à 4 × 4 carrefours (un réglage dans `config.js`).
2. Pas de flèches de carrefour (F-066) : la flèche au-dessus du scooter suffit.
3. Mini-carte sans toucher pour choisir : la destination est toujours l'adresse la plus proche.
4. Pas d'installation sur l'écran d'accueil (F-103) : on joue par le lien.

---

## M0 — Fondations
**Objectif** : un projet qui affiche de la 3D sur un téléphone, avec tous les modèles chargés et prêts pour la ville.

### M0.1 — Structure du projet et première scène 3D · ✅
- **Fonctionnalités** : —
- **Tâches** :
  - [x] Créer l'arborescence (`index.html`, `css/`, `js/`, `assets/`, `lib/three/`) décrite dans ARCHITECTURE.md
  - [x] Copier Three.js r180 et ses addons (`GLTFLoader`, `BufferGeometryUtils`) dans `lib/three/`, `importmap` dans `index.html`
  - [x] `main.js` + `scene.js` : moteur de rendu plein écran, caméra, brouillard bleu nuit, un cube qui tourne, boucle avec `delta` plafonné (+ un premier `config.js`, complété en M0.2)
  - [x] Lancer un serveur local et ouvrir la page depuis le téléphone sur le même Wi-Fi
- **Critère de fin** : le cube tourne sans erreur dans la console, sur ordinateur et sur un téléphone.
- **Terminée le** : 2026-12-09

### M0.2 — Réglages et chargement des modèles · ✅
- **Fonctionnalités** : —
- **Tâches** :
  - [x] `config.js` (réglages rangés par thème, unités en commentaire) et `textes.js`
  - [x] Copier les 19 modèles dans `assets/modeles/` avec les noms sans espace
  - [x] `chargement.js` : chargement avec progression, mise à l'échelle, couleurs recopiées dans les sommets, fusion en un objet, pièces lumineuses gardées à part
  - [x] Scène « vitrine » : les 19 modèles alignés côte à côte, nombre de dessins par image affiché à l'écran
- **Critère de fin** : les 19 modèles s'affichent à la bonne taille, tournés dans le même sens, fenêtres et phares allumés ; chaque modèle coûte au plus 2 à 3 dessins.
- **Terminée le** : 2026-12-09 (vérifié sur ordinateur : 39 dessins pour 19 modèles + sol, 86 334 triangles ; pièces lumineuses repérées à l'écran une par une ; vitrine provisoire dans `js/vitrine.js`, un modèle seul avec `?modele=nom`)

### M0.3 — Mise en ligne · ✅
- **Fonctionnalités** : F-100
- **Tâches** :
  - [x] Créer le dépôt Git et le dépôt GitHub public `midnight-delivery` (https://github.com/gerarbolo/midnight-delivery), envoyer le code
  - [x] Activer GitHub Pages (branche `main`, https forcé, `.nojekyll`) → https://gerarbolo.github.io/midnight-delivery/
  - [x] Ouvrir le lien https sur un Android et sur un iPhone
- **Critère de fin** : la vitrine des modèles s'ouvre par le lien GitHub Pages sur les deux téléphones.
- **Terminée le** : 2026-12-09

**Critères de fin de la milestone**
- [x] La vitrine tourne par un lien https sur Android et iPhone.
- [x] Aucune erreur dans la console.

🔍 **Audit de code en fin de milestone** (skill `code-audit`), rapide : il fixe les bonnes habitudes avant que le code grossisse.

**Terminée le** : 2026-12-09 (audit 🔍 reporté puis fait avec celui de M1 le 10 déc. : `Docs/Audit/AUDIT_01.md`)

---

## M1 — La ville de nuit
**Objectif** : une ville européenne de 8 × 8 carrefours, de nuit, fluide sur téléphone.
**Dépend de** : M0
**Fonctionnalités** : F-020, F-021, F-022, F-024, F-025, F-101

### M1.1 — Graphe des rues et routes · ✅
- **Fonctionnalités** : F-020, F-021
- **Tâches** :
  - [x] `ville.js` : grille de carrefours (taille dans `config.js`), graphe carrefours/rues
  - [x] Routes à 3 voies, marquages, trottoirs, lignes de verrou 10 m avant chaque carrefour
  - [x] Caméra de débogage vue de dessus (`js/debogage.js`, provisoire : vues « dessus » et « rue »)
- **Critère de fin** : la vue de dessus montre toute la grille, les 3 voies et les lignes de verrou.
- **Terminée le** : 2026-12-09 (vérifié sur ordinateur : 64 carrefours, 112 rues, graphe cohérent ; 3 dessins et 2 878 triangles pour toutes les rues ; reste à regarder sur téléphone après mise en ligne)

### M1.2 — Bâtiments et repères · ✅
- **Fonctionnalités** : F-020, F-024, F-025
- **Tâches** :
  - [x] Remplir les pâtés avec les 6 immeubles, tirés au hasard avec une graine fixe, dessinés en `InstancedMesh` (`js/batiments.js`)
  - [x] Campanile au centre, cafés d'angle aux coins
  - [x] Masquer le morceau de canal du palais vénitien si besoin
- **Critère de fin** : la ville est entière, identique à chaque rechargement, campanile visible depuis le bord.
- **Terminée le** : 2026-12-09 (vérifié sur ordinateur : 462 bâtiments, aucun sur une route, aucune façade traversée, même ville à chaque tirage ; au niveau de la rue 17 à 19 dessins et 70 000 à 95 000 triangles ; rues passées de 40 à 50 m, choix du développeur, car les immeubles ne tenaient pas dans les pâtés)

### M1.3 — Ambiance de nuit et performance · ✅
- **Fonctionnalités** : F-022, F-101
- **Tâches** :
  - [x] Lumières de nuit, réverbères (lumière simulée, pas de vraies lampes), fenêtres allumées (`js/reverberes.js` : 224 réverbères, 3 dessins)
  - [x] Brouillard bleu nuit réglé avec la distance de vue (de 20 à 90 m : on voit le carrefour suivant ; campanile recouvert à 60 % au plus)
  - [x] Compteur d'images/s et de dessins ; densité de pixels plafonnée (depuis M0)
  - [x] Mesurer sur Android et sur iPhone, dans la vue « rue »
- **Critère de fin** : sur le téléphone, en survolant la ville au niveau de la rue : au moins 30 images/s, moins de ~150 dessins par image.
- **Terminée le** : 2026-12-10 (vue « rue » : 22 dessins et 157 000 à 172 000 triangles ; **Android 60 images/s, iPhone 30 images/s**, mesurés par le développeur. L'iPhone est pile au seuil : à surveiller quand le scooter et le trafic arriveront)

**Critères de fin de la milestone**
- [x] Ville 8 × 8 de nuit, fluide sur un téléphone réel (sinon : réduire la taille et le noter dans KNOWLEDGES.md).
- [x] `js/vitrine.js` supprimé (le 10 déc.).

🔍 **Audit de code en fin de milestone** (skill `code-audit`), reporté de M0 le 9 déc. : il couvre M0 et M1.

**Risques**
- Performance sur iPhone ancien ou Android d'entrée de gamme → repli : ville 6 × 6 ou 4 × 4, brouillard plus proche.

**Terminée le** : 2026-12-10. Audit 🔍 de M0 et M1 fait le même jour (`Docs/Audit/AUDIT_01.md`) : 0 critique, 2 importants, 18 mineurs. Plan de nettoyage appliqué en 5 lots, ville vérifiée identique après chaque lot. Restent pour plus tard, comme prévu : MORT-01 et TAI-02 (en M2), FAC-01 (en M3.3), MORT-03 (à l'audit de M5).

---

## M2 — Conduite sur rails
**Objectif** : conduire le scooter dans la ville au doigt et au clavier. C'est le **prototype de ressenti** : on valide ici que la conduite est agréable avant de construire le reste.
**Dépend de** : M1
**Fonctionnalités** : F-010 à F-017, F-023, F-102

### M2.1 — Scooter sur rails et caméra · ✅
- **Fonctionnalités** : F-010, F-016, F-023
- **Tâches** :
  - [x] `joueur.js` : position sur le graphe (rue, distance, voie), avance automatique
  - [x] Caméra 3e personne basse derrière le scooter, amortie (`camera.js`)
  - [x] `livreur.js` : livreur en blocs sur le scooter
- **Critère de fin** : le scooter roule tout droit dans une rue et la caméra le suit sans à-coups.
- **Terminée le** : 2026-12-10. Simulation de 5 minutes de conduite (dont des images lentes de 0,1 s) : le scooter va exactement à 12 m/s, ne sort jamais des routes, et en ligne droite la caméra le suit à la même vitesse, sans à-coup. Provisoire jusqu'à M2.3 : au carrefour, tout droit sinon à droite (le scooter fait le tour de la ville), virage instantané que la caméra adoucit en 0,4 s. Vue du joueur : 25 dessins, 157 000 à 171 000 triangles, sans erreur ; ville identique à la référence. `debogage.js` réduit à la vue de dessus (touche V, `?vue=dessus`) ; MORT-01 et TAI-02 de l'audit traités. Mesure sur téléphone : à faire.

### M2.2 — Changer de voie · ✅
- **Fonctionnalités** : F-011, F-012, F-102
- **Tâches** :
  - [x] `commandes.js` : glissement sur la moitié gauche, flèches et Q/D au clavier → intentions
  - [x] Passage en douceur d'une voie à l'autre (0,18 s)
  - [x] Bloquer défilement et zoom de la page
- **Critère de fin** : sur téléphone, un glissement = une voie, sans rater ni doubler ; même chose au clavier.
- **Terminée le** : 2026-12-10. 12 cas vérifiés sur `commandes.js` avec de faux doigts et de fausses touches : glissement de 40 px = 1 voie ; long glissement aller-retour sans lever = 1 voie ; 29 px ou glissement vertical = rien ; moitié droite ignorée ; 2e doigt à droite sans effet sur le 1er ; touche gardée enfoncée = 1 voie ; Q, D et flèches reconnues ; défilement et pincement bloqués. Glissement mesuré : 3,5 m en 0,18 s, sans dépasser ; contre la voie du bord, rien ne se passe ; un 2e glissement pendant le 1er repart sans saut. Caméra : retard sur les côtés réglé à 0,08 s après comparaison d'images (0,15 s faisait frôler le bord de l'écran au scooter). Vue du joueur : 25 dessins, ~170 000 triangles, sans erreur. Provisoire jusqu'à M2.3 : au carrefour, un scooter sur une voie de côté fait un saut de quelques mètres en tournant. Test au doigt sur téléphone : à faire.

### M2.3 — Verrou de virage et carrefours · ✅
- **Fonctionnalités** : F-013, F-014, F-015
- **Tâches** :
  - [x] Enregistrer la direction au passage de la ligne de verrou, l'appliquer au carrefour
  - [x] Virage en arc de cercle, tout droit, cas des rues absentes
  - [x] Demi-tour automatique en bord de ville
- **Critère de fin** : on peut rejoindre n'importe quel carrefour choisi ; esquiver après la ligne ne change pas la route.
- **Terminée le** : 2026-12-10. Un « robot pilote » a conduit 20 minutes simulées : il choisit sa voie avant chaque ligne pour rejoindre des carrefours tirés au hasard, et esquive au hasard après la ligne et dans les virages. Résultat : 45 carrefours atteints sur 45 (le plus long trajet : 45 s), 294 rues (88 virages à gauche, 42 à droite, 154 tout droit, 10 demi-tours), **0 sortie changée par une esquive**, aucune image hors de la route, aucun saut hors des glissements de voie. Images vérifiées au milieu d'un virage à gauche, à droite et d'un demi-tour (le scooter penche vers l'intérieur). Choix du développeur : la prochaine ligne de verrou du joueur s'allume en cyan ; épaissie à 1,2 m après capture (à 0,5 m, le cyan ne se voyait pas de loin). Vue du joueur : 26 dessins, ~165 000 triangles, sans erreur ; ville identique à la référence.

### M2.4 — Frein et réglage du ressenti · ✅
- **Fonctionnalités** : F-017
- **Tâches** :
  - [x] Frein au clavier (flèche bas / S) et zone tactile provisoire (un doigt posé sur la moitié droite)
  - [x] Régler vitesse, rayon des virages et caméra dans `config.js` en jouant sur téléphone (outil : réglages d'essai dans l'adresse, voir `debogage.js`)
- **Avancement (2026-12-10)** : frein fait et vérifié. 24 cas sur `commandes.js` (dont 12 pour le frein : touches, Maj appuyée entre-temps, fenêtre quittée, doigt à droite qui glisse sans changer de voie, frein et glissement en même temps). Freinage : de 12 à 5 m/s en 0,48 s ; reprise jusqu'à 12 m/s en 1,2 s. Robot pilote de M2.3 : toujours 45 carrefours sur 45, 0 sortie changée. Le panneau affiche la vitesse en km/h.
- **Terminée le** : 2026-12-10. Essais sur téléphone par le développeur, avec 5 QR codes (réglages actuels, plus rapide, virages plus larges, caméra plus haute, glissement moins sensible) : « tout me va », les réglages de départ sont gardés (12 m/s, virages de 7 m, caméra à 2,2 m de haut et 4,5 m derrière, seuil de 30 px). L'avis d'un second testeur reste à recueillir (M5.3).
- **Critère de fin** : 2 minutes de conduite sur téléphone sans frustration (avis du développeur et d'un testeur).

**Critères de fin de la milestone**
- [x] On se promène dans toute la ville au doigt, en paysage (images/s avec le scooter : à mesurer sur les deux téléphones ; fin de M1 : Android 60, iPhone 30).

**Risques**
- Glissement mal reconnu (trop sensible ou pas assez) → seuil en pixels dans `config.js`.
- Virages ratés à cause de la caméra trop basse → la régler avant M3.

**Terminée le** : 2026-12-10, en une journée (M2.1 à M2.4).

---

## M3 — Boucle de livraison
**Objectif** : une vraie partie de 23 h 00 à minuit : charger, livrer, éviter le trafic, marquer des points.
**Dépend de** : M2
**Fonctionnalités** : F-001, F-002, F-030 à F-034, F-040 à F-043, F-050, F-065

### M3.1 — Dépôts et sacoche · ✅
- **Fonctionnalités** : F-030, F-031, F-033
- **Tâches** :
  - [x] `missions.js` : deux dépôts aux bords opposés, camionnette devant
  - [x] Remplissage automatique jusqu'à 3 colis, 3 adresses différentes tirées parmi les immeubles
  - [x] Colonnes de lumière cyan (dépôts) et jaune / orange / vert-jaune (adresses), avec symbole
- **Critère de fin** : passer devant un dépôt fait apparaître 3 colonnes de couleur dans la ville.
- **Terminée le** : 2026-12-10. 336 adresses possibles (au moins une dans chacune des 112 rues), le point devant chaque porte vérifié au millimètre près. Dépôts au milieu des bords ouest et est ; le scooter part en passant devant le dépôt ouest. 9 cas vérifiés : sacoche pleine 1,4 s après le départ, 3 adresses différentes, aucune n'est un dépôt, toutes à plus de 100 m (121 à 184 m), 5 colonnes visibles ; sacoche pleine : rien ne change au dépôt suivant ; une case vide : elle seule se complète ; à 8,1 m de la porte, dans la rue voisine ou dans un carrefour : rien. Images : camionnette sur le trottoir sous sa colonne cyan, colonnes et symboles (● ▲ ■ ◆) lisibles au-dessus des toits. 28 dessins, ~140 000 triangles, sans erreur ; ville identique à la référence.

### M3.2 — Livraison, chrono et score · ✅
- **Fonctionnalités** : F-001, F-002, F-032, F-034, F-050
- **Tâches** :
  - [x] Livraison automatique devant l'adresse, +100 points, une seule fois par colis
  - [x] Chrono de 120 s, heure du jeu de 23:00 à 00:00, arrêt net à minuit
  - [x] Affichage provisoire (texte simple) : heure, score, sacoche
- **Critère de fin** : une partie complète se joue de 23:00 à minuit ; le score compte les livraisons.
- **Terminée le** : 2026-12-10. Chrono vérifié en 8 cas : 23:00 au départ, 23:30 à 60 s, 23:59 à 119,95 s, 00:00 et fin à 120 s, rien ne bouge après minuit. Un robot a joué 3 parties complètes (graines 3, 11, 42) : 5, 4 et 4 colis livrés, score toujours égal à 100 × colis, aucune livraison loin de la porte. Équilibrage à noter : environ 4 à 5 colis par partie en conduisant bien. Dans la page : heure, score et sacoche en haut à droite ; à minuit, message « Minuit ! » avec le bilan ; toucher l'écran (après 1,5 s) relance une partie. 28 dessins, ~140 000 triangles, sans erreur ; tous les tests précédents repassent (commandes 24/24, robot de conduite 46 carrefours sans erreur, missions 9/9, ville identique à la référence).

### M3.3 — Trafic · ✅
- **Fonctionnalités** : F-040, F-042, F-043
- **Tâches** :
  - [x] `trafic.js` : voitures sur le graphe, voie de droite dans le sens du joueur, voie de gauche en face, nombre fixe réutilisé
  - [x] Plots de chantier sur la voie du milieu par endroits
  - [x] Phares et feux arrière allumés
- **Critère de fin** : la ville est animée, aucune voiture ne se superpose ni ne disparaît sous les yeux du joueur.
- **Terminée le** : 2026-12-10. 20 voitures (les 5 modèles à tour de rôle), 96 plots dans 24 rues. Vérifié en simulant 6 parties de 10 minutes (joueur qui change de voie au hasard) : **aucune voiture n'en chevauche une autre**, aucune ne saute ni ne dépasse sa vitesse, aucune ne roule sur un plot ; ~780 voitures replacées par partie, toujours à plus de 98 m du joueur (le brouillard cache tout à 90 m) ; attente la plus longue à un carrefour : 16 s. En moyenne 9 à 10 voitures à moins de 90 m du joueur, dont 5 devant lui. Un blocage trouvé par ces tests et corrigé (K-005). Images : file de voitures qui attend pendant qu'un pick-up traverse le carrefour, phares allumés ; plots orange à bande blanche lisibles. Vue du joueur : 40 dessins (+12), ~180 000 triangles, sans erreur ; ville identique à la référence ; FAC-01 de l'audit n°01 traité (`creerExemplaires`).

### M3.4 — Chocs · ✅
- **Fonctionnalités** : F-041, F-065
- **Tâches** :
  - [x] Détection par distance sur la même voie (rectangles vus de dessus, qui marchent aussi dans les virages)
  - [x] -5 s, « -5 s » en rose, invincibilité courte avec clignotement
- **Critère de fin** : un choc coûte exactement 5 s une seule fois, même en restant collé à la voiture.
- **Terminée le** : 2026-12-10. 18 cas vérifiés : contact au centimètre près (devant, sur le côté, en biais, plot), voiture d'en face sur la voie voisine sans choc ; **collé 3 s à la même voiture : un seul choc**, 5 s retirées ; une 2e voiture touchée pendant l'invincibilité ne compte pas, même après ; clignotement à 8 Hz pendant 1,5 s puis scooter visible ; choc à 3 s de minuit : la partie s'arrête. Choix du développeur : **les voitures freinent derrière le scooter**, y compris dans les virages (0 choc par derrière sur 6 parties simulées de 10 min, le joueur freinant au hasard). Le robot livreur, qui n'esquive rien, prend 5 à 8 chocs par partie et livre 3 colis (au lieu de 4 à 5) ; temps toujours juste, aucune livraison après minuit. Image : « -5 s » en rose sous l'heure, scooter qui clignote au milieu de la voiture percutée. 40 dessins, ~197 000 triangles, sans erreur ; tous les tests précédents repassent.

**Critères de fin de la milestone**
- [x] Le jeu est **jouable de bout en bout**, même sans vraie interface.
- [x] Un colis ne rapporte qu'une fois ; le chrono et le score sont justes.

**Risques**
- Trafic qui bloque la voie de droite en permanence → régler la densité dans `config.js`.

**Terminée le** : 2026-12-10, en une journée (M3.1 à M3.4). Le trafic ne bloque pas la voie de droite : 9 à 10 voitures à moins de 90 m du joueur, aucune attente de plus de 16 s à un carrefour.

---

## M4 — Interface et guidage
**Objectif** : savoir à tout moment où aller, combien de temps il reste et ce qu'on transporte.
**Dépend de** : M3
**Fonctionnalités** : F-036, F-060 à F-064, F-066, F-067, F-110, F-111

### M4.1 — HUD · ✅
- **Fonctionnalités** : F-060, F-061, F-062, F-067, F-110, F-111
- **Tâches** :
  - [x] HTML/CSS du HUD selon `Docs/Design/maquette-hud.svg` : heure + barre, score, 3 cases de sacoche avec symboles
  - [x] Boutons pause et frein tactiles (48 px minimum)
  - [x] Mise à jour seulement quand une valeur change
- **Critère de fin** : le HUD est lisible sur le téléphone en plein jeu et ne gêne pas la route.
- **Terminée le** : 2026-12-10. Disposition de la maquette, vérifiée en capture à 844 × 390 : pause (48 px), heure et barre de temps, sacoche (cases de 48 px, vides en pointillés) en haut à gauche ; score au centre ; FREIN (64 px, rouge quand il est tenu, au doigt comme au clavier) en bas à droite ; « -5 s » à droite du scooter. Barre jaune à 23:55, rose (classe vérifiée) à 23:59. Le frein provisoire de la moitié droite est retiré. Pause simple faite en avance (F-003) : bouton, Échap ou P, toucher l'écran pour reprendre ; chrono et trafic figés. Le panneau de mesures passe en haut à droite, en petit (il cachait le scooter). Commandes : 28 cas vérifiés. Page : 40 dessins, sans erreur. Mesure du développeur sur Android avec le trafic (M3.3) : **60 images/s**.

### M4.2 — Guidage · ✅
- **Fonctionnalités** : F-064, F-066
- **Tâches** :
  - [x] `guidage.js` : plus court chemin vers la destination dans le graphe
  - [x] Flèche 3D cyan au-dessus du scooter
  - [x] Trois flèches en bas à l'approche d'un carrefour, la conseillée en jaune
- **Critère de fin** : en suivant seulement les flèches, on atteint chaque adresse.
- **Terminée le** : 2026-12-10. Destination : l'adresse de la sacoche (ou le dépôt, sacoche vide) la plus proche **en suivant les rues** ; le chemin n'utilise que les sorties que le scooter peut prendre (demi-tour au bord compris). Robot qui ne suit **que** la flèche conseillée, 10 min de jeu : 25, 22 et 22 colis livrés sans trafic (graines 3, 7, 11), 20 et 21 avec le trafic ; jamais plus de 60 s entre deux livraisons ; sur ~9 000 images après la ligne de verrou, la sortie prise est toujours celle que montre la flèche de sa voie ; case « destination » toujours juste. Captures à 844 × 390 : flèche cyan au-dessus du livreur, flèches des voies (conseillée en jaune, estompées après le verrou). Chocs 18, commandes 28, missions 9, chrono 8 : tout passe. Page : 41 dessins (la flèche), sans erreur.

### M4.3 — Mini-carte · ✅
- **Fonctionnalités** : F-063, F-036
- **Tâches** :
  - [x] Mini-carte en canvas 2D : rues, dépôts, adresses avec symboles, scooter
  - [x] Toucher une adresse la choisit comme destination ; par défaut, l'adresse la plus proche
- **Critère de fin** : toucher un colis sur la mini-carte change la flèche de guidage.
- **Terminée le** : 2026-12-10. Mini-carte de 140 px en haut à droite, qui tourne avec le scooter (choix du développeur) et montre 250 m autour ; un colis ou un dépôt plus loin reste collé au bord, dans sa direction. Toucher (page d'essai) : un colis, un colis collé au bord, un dépôt, et un endroit vide (rien) : 4 sur 4. Robot qui touche à chaque chargement le colis **le plus loin** : sur 3 graines, la cible du guidage est ce colis à chaque image jusqu'à sa livraison (0 écart) ; les autres colis livrés avant lui l'ont été en passant devant, en chemin. Toucher un dépôt quand la sacoche est pleine : ignoré. Robot qui suit les flèches sans toucher la carte : inchangé (25 colis, graine 3). Chocs 18, commandes 28, missions 9, chrono 8 : tout passe. Page : 39 à 41 dessins (la carte est un canvas HTML, elle n'en ajoute pas), sans erreur.

**Critères de fin de la milestone**
- [ ] Un nouveau joueur comprend où aller sans explication. *(à vérifier par le développeur : faire jouer quelqu'un qui ne connaît pas le jeu)*

**Terminée le** : —

---

## M5 — Écrans, téléphone et rendu de la formation
**Objectif** : un jeu complet, installable, présenté et rendu le vendredi 11 décembre.
**Dépend de** : M4
**Fonctionnalités** : F-003, F-004, F-005, F-051, F-056, F-070 à F-076, F-103, F-104

### M5.1 — Écrans et états du jeu · ✅
- **Fonctionnalités** : F-003, F-004, F-005, F-070, F-071, F-072, F-073, F-074, F-075
- **Tâches** :
  - [x] Chargement (barre réelle), accueil (règles en 3 lignes), pause, résultat avec médaille (paliers provisoires)
  - [x] Écran « tournez votre téléphone » en portrait
  - [x] Pause automatique quand l'appli passe en arrière-plan
  - [x] Recommencer remet tout à zéro
- **Critère de fin** : on enchaîne accueil → partie → pause → reprise → résultat → rejouer sans recharger la page.
- **Terminée le** : 2026-12-10. Parcours complet joué dans Chrome sans fenêtre, en temps réel (partie raccourcie à 8 s par `?PARTIE.duree=8`) : accueil → Jouer → Échap (pause, chrono figé 2 s) → Reprendre → minuit (Rejouer d'abord désactivé, médaille, colis) → Rejouer (23:00, 0 point) → bouton pause → Recommencer → minuit → Accueil, sans recharger la page ni la moindre erreur. Pause automatique vérifiée : page cachée (appli quittée) et passage en portrait (l'écran « Tournez votre téléphone » couvre tout, disparaît en paysage, la partie reste en pause). Recommencer (test Node) : après 60 s de jeu, une partie neuve est **identique** à la première (position, cap, heure, score, sacoche, vitesse, sortie, conseil) ; la scène revient exactement au décor + 1 groupe, même après 10 parties. Médailles provisoires : bronze 200, argent 400, or 600 points. Captures à 844 × 390 des 5 écrans. Chocs 18, commandes 28, missions 9, chrono 8, robot de guidage : tout passe. Record (F-071, F-073) : en M5.2.

### M5.2 — Record, crédits et installation · 🚧
- **Fonctionnalités** : F-051, F-056, F-076, F-103, F-104
- **Tâches** :
  - [x] `sauvegarde.js` : record, « Nouveau record ! »
  - [x] Écran Crédits (modèles, police ; source des modèles à retrouver)
  - [x] `manifest.webmanifest`, icônes, plein écran paysage, zones sûres (encoche)
- **Critère de fin** : le jeu s'installe sur l'écran d'accueil d'un Android et d'un iPhone et garde le record après fermeture.
- **Avancement (2026-12-10)** : tout est fait et vérifié sur ordinateur ; reste l'essai d'installation sur les deux téléphones (développeur). Record : 10 cas vérifiés (`sauvegarde.js` : égaler n'est pas battre, valeur abîmée ou négative = 0, mémoire refusée en navigation privée : le jeu continue) ; un record écrit par une page est relu par le jeu après rechargement (« Record : 640 » sur l'accueil). Résultat : « Record : 720 » et « Nouveau record ! » qui bat. Crédits (choix du développeur) : auteur gerarbolo, code écrit avec l'aide de Claude, modèles « source et licence à confirmer », Three.js (MIT), Lato (OFL). Lato copiée dans le jeu (3 graisses, 635 Ko), chargée sans erreur. Manifest : 0 erreur, Chrome le juge **installable** (0 erreur d'installation), plein écran paysage ; icône 192, 512 (aussi « maskable ») et 180 (iPhone). Parcours complet accueil → Crédits → Retour → partie → … → Accueil : sans erreur. Chocs 18, commandes 28, missions 9, chrono 8, partie 12 : tout passe.
- **Terminée le** : —

### M5.3 — Tests sur téléphone · 🚧
- **Fonctionnalités** : F-019
- **Tâches** :
  - [x] Retour des premiers essais : le choix de la direction par la voie n'était pas compris → flèches à toucher (1re version de F-019), puis, 2e retour (« on veut avoir la main totale sur la direction »), clignotants ↰ ↱ sous les pouces, indépendants des voies ; la ligne de verrou est retirée (F-013)
  - [x] Les tests du dossier initial : un colis ne rapporte qu'une fois, le chrono s'arrête en pause, les chocs sont cohérents, la fin à minuit fonctionne, le redémarrage remet tout à zéro
  - [ ] 3 parties complètes sur Android et sur iPhone, puis test du redémarrage
  - [ ] Premier équilibrage (vitesse, trafic, paliers des médailles) ; bugs notés dans KNOWLEDGES.md
- **Critère de fin** : 3 parties de suite sans bug bloquant sur chaque téléphone.
- **Avancement (2026-12-10)** :
  - **Clignotants** (F-019) : vérifiés sur ordinateur. 10 cas sur une vraie partie : allumer, éteindre, changer d'avis ; 6 changements d'avis dont le dernier à 0,3 m du point de virage (c'est lui qui décide) ; droite puis droite (le 2e touché en plein virage) ; touché 1 m après le point de virage (vaut pour le carrefour suivant) ; virage depuis chaque voie avec une esquive juste avant ; 110 s de touchers au hasard sans téléportation. Robot qui suit le clignotant conseillé : 25 colis en 10 min (24 avec le trafic, contre 20-21 quand la voie décidait), 0 sortie différente du clignotant allumé sur ~150 carrefours. 31 cas sur `commandes.js`. Dans Chrome : ↱ cliqué clignote, ↰ effacé (pas de rue à gauche) ne répond pas, aucune erreur.
  - **Tests du dossier** : un robot joue 12 parties complètes (8 en suivant le conseil, 4 au hasard, frein et pauses de 3 s réguliers) et vérifie à chaque image : +100 par colis qui quitte la sacoche, jamais deux fois le même colis (et rester 10 images devant une adresse ne rapporte qu'une fois) ; en pause, rien ne bouge (chrono, score, scooter, voitures) ; chaque choc retire exactement 5 s, jamais deux en moins de 1,5 s ; la partie finit à 00:00 et plus rien ne bouge ni ne rapporte ensuite ; chaque partie neuve repart à zéro et la scène revient au seul décor. **0 faute** dans les 5 familles.
  - **Équilibrage, premières mesures** : le robot qui suit le conseil sans esquiver livre 3 à 4 colis par partie de 2 min (2 à 6 chocs) ; sans voitures ni plots, 3 à 5 (moyenne 4). Le développeur et ses testeurs livrent 4 colis ou plus. Paliers des médailles changés (choix du développeur) : bronze 2, argent 3, or 5 colis (200, 300, 500 points) au lieu de 2, 4, 6.
- **Terminée le** : —

### M5.4 — Rendu de la formation · 🚧
- **Fonctionnalités** : F-011, F-012, F-019 (retours d'essai), F-063, F-111
- **Tâches** :
  - [x] Retours d'essai du développeur : ↰ ↱ touchés brièvement = changer de voie, maintenus 0,35 s = clignotant (glissement du pouce retiré) ; retour à la voie du milieu dans chaque nouvelle rue ; HUD allégé
  - [x] 3e retour d'essai (« je veux le contrôle total ») : un toucher sur ↰ ↱ = tourner (plus d'appui maintenu ; retoucher le même côté le laisse allumé) ; glisser le pouce n'importe où sur la ville = changer de voie. La flèche 3D reste le GPS (chemin conseillé), c'est le clignotant qui décide
  - [x] Retirer les outils de développement visibles : panneau de mesures (images/s, dessins, triangles) et vue de dessus ; les réglages d'essai dans l'adresse restent, invisibles (`essais.js`)
  - [x] Crédits : vraie source des modèles 3D (1DesignTool, licence « Free to use. Not free to re-sell. »)
  - [x] Livrables : dossier de conception ([`DOSSIER_DE_CONCEPTION.md`](DOSSIER_DE_CONCEPTION.md) et son PDF de 10 pages, `Dossier/Midnight_Delivery_Dossier_de_conception.pdf`), sources du jeu (lien GitHub), ressources avec leurs licences (chapitre 07 du dossier), version ouvrable dans le navigateur (lien GitHub Pages)
  - [x] ~~Courte vidéo de démonstration~~ : pas de vidéo (choix du développeur)
  - [ ] Mettre à jour la documentation (`Docs/`) : statuts des fonctionnalités, architecture réelle
- **Avancement (2026-12-10)** : retours d'essai faits et vérifiés. 19 cas sur `commandes.js` (toucher bref = voie au lâcher ; appui de 0,35 s = clignotant sans attendre le lâcher, et rien de plus au lâcher ; deux doigts à la fois ; doigt repris par le système = rien ; touches ← → Q D brèves et maintenues ; fenêtre quittée). 12 cas sur les clignotants, dont le retour au milieu (écart -3,5 m → 0 après un virage, +3,5 m → 0 en traversant tout droit). Dans Chrome, au doigt (`Input.dispatchTouchEvent`) : ↱ se remplit puis clignote ; ↰ effacé change encore de voie (bug K-010 corrigé) ; pause touchée dans sa marge transparente. Tests du dossier : 0 faute ; robot qui suit le conseil, graine 3 avec trafic : 24 colis en 10 min, 0 sortie différente du clignotant sur 147 carrefours.
- **Contrôle total (2026-12-10)** : 22 cas sur `commandes.js` (toucher = tourner dès le doigt posé ; glissement à gauche et à droite, sur les deux moitiés de l'écran ; trop court ou trop vertical = rien ; un doigt posé sur un bouton ne glisse pas ; frein + glissement + toucher en même temps ; clavier). 13 cas sur les clignotants, dont **↱ touché deux fois juste avant le carrefour : il tourne**. Robot (graine 3, trafic) : 24 colis, 0 sortie différente du clignotant sur 147 carrefours ; tests du dossier : 0 faute. Dans Chrome au doigt : ↱ touché s'allume, retouché reste allumé, aucune erreur.
- **Dossier de conception (2026-12-10)** : même plan que le dossier initial (concept, commandes et interface, univers, technique, tests, écarts avec le dossier initial, livrables et licences), décrit le jeu tel qu'il est. Captures prises dans Chrome sur deux parties complètes jouées par un robot qui suit le clignotant conseillé (or, 5 colis ; argent, 3 colis), sans erreur. Le PDF est fabriqué depuis le Markdown (HTML `Dossier/dossier.html`, imprimé par Chrome).
- **Critère de fin** : tous les livrables sont prêts et le jeu se lance depuis le lien.
- **Terminée le** : —

**Critères de fin de la milestone**
- [ ] **Couche 1 terminée** : jeu complet, installable, testé sur deux téléphones.
- [ ] Livrables de la formation remis.

**Risques**
- Licence des modèles 3D : trouvée le 10 déc. (1DesignTool, StoicSoft : usage commercial permis, crédit non obligatoire, mais redistribuer les fichiers seuls est interdit). Leur présence en clair dans le dépôt public est à faire confirmer par StoicSoft avant toute publication sur les stores.

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : fin du socle, avant d'empiler les couches suivantes.

**Terminée le** : —

---

## M6 — Le sel (couche 2)
**Objectif** : chaque livraison devient une mini-course et le risque devient rentable.
**Dépend de** : M5
**Fonctionnalités** : F-006, F-035, F-044, F-052, F-068

### M6.1 — Pourboire qui baisse · 📝
- **Fonctionnalités** : F-035
- **Tâches** :
  - [ ] Pourboire de 50 à 0 en 20 s pour les 3 colis en même temps, affiché dans chaque case de sacoche
- **Critère de fin** : le pourboire affiché correspond aux points gagnés à la livraison.
- **Terminée le** : —

### M6.2 — Frôlé ! et retours de points · 📝
- **Fonctionnalités** : F-044, F-068
- **Tâches** :
  - [ ] Détection d'un passage très près sans choc, +10 points
  - [ ] Annonces flottantes (+100, Frôlé ! +10)
- **Critère de fin** : un frôlé est compté une seule fois par véhicule et jamais en même temps qu'un choc.
- **Terminée le** : —

### M6.3 — Combo · 📝
- **Fonctionnalités** : F-052
- **Tâches** :
  - [ ] x2 puis x3 pour les livraisons enchaînées ; retour à x1 en livrant un colis à pourboire 0
  - [ ] Affichage du combo à côté du score
- **Critère de fin** : le combo se lit dans le HUD et suit exactement la règle.
- **Terminée le** : —

### M6.4 — Pression croissante et équilibrage · 📝
- **Fonctionnalités** : F-006
- **Tâches** :
  - [ ] +1 voiture à 23 h 30, trafic plus rapide à 23 h 50
  - [ ] Recalculer les paliers des médailles après une dizaine de parties
- **Critère de fin** : la dernière minute se sent différente ; les paliers sont notés dans `config.js`.
- **Terminée le** : —

**Terminée le** : —

---

## M7 — La profondeur (couche 3)
**Objectif** : de nouvelles décisions : turbo, colis spéciaux, raccourcis, véhicules dangereux.
**Dépend de** : M6
**Fonctionnalités** : F-018, F-026, F-037, F-038, F-045, F-055

### M7.1 — Turbo · 📝
- **Fonctionnalités** : F-018, F-055
- **Tâches** :
  - [ ] Jauge remplie par les frôlés, bouton turbo avec jauge circulaire, flèche haut / Z
- **Critère de fin** : le turbo n'est utilisable que jauge remplie et accélère nettement.
- **Terminée le** : —

### M7.2 — Colis fragiles et express · 📝
- **Fonctionnalités** : F-037, F-038
- **Tâches** :
  - [ ] Fragile : un choc fait perdre tout le pourboire
  - [ ] Express : double points en 15 s, puis colis normal ; icônes dans la sacoche
- **Critère de fin** : chaque type est reconnaissable dans la sacoche et appliqué correctement.
- **Terminée le** : —

### M7.3 — Raccourcis secrets · 📝
- **Fonctionnalités** : F-026
- **Tâches** :
  - [ ] Ruelles et parcs ajoutés au graphe, réservés au scooter, pris en compte par le guidage
- **Critère de fin** : au moins 3 raccourcis qui font gagner du temps sans casser le guidage.
- **Terminée le** : —

### M7.4 — Police et pompiers · 📝
- **Fonctionnalités** : F-045
- **Tâches** :
  - [ ] Véhicules plus rapides, gyrophares, marque rose sur la mini-carte (la sirène arrive en M8)
- **Critère de fin** : on peut les repérer avant qu'ils arrivent sur soi.
- **Terminée le** : —

**Terminée le** : —

---

## M8 — La signature (couche 4)
**Objectif** : une fin à minuit mémorable, du son, des effets et une raison de rejouer.
**Dépend de** : M7
**Fonctionnalités** : F-053, F-054, F-080 à F-084, F-090 à F-093, F-105, F-112

### M8.1 — Son · 📝
- **Fonctionnalités** : F-080, F-081, F-082, F-083, F-112
- **Tâches** :
  - [ ] `audio.js` : effets (Kenney, Freesound), musique électro, sirènes placées dans l'espace
  - [ ] Bouton couper le son, mémorisé ; licences ajoutées aux crédits
- **Critère de fin** : on entend la sirène avant de voir la police ; le son se coupe et reste coupé.
- **Terminée le** : —

### M8.2 — Minuit · 📝
- **Fonctionnalités** : F-090, F-091
- **Tâches** :
  - [ ] Fenêtres qui s'éteignent rue par rue à 23 h 59, musique qui accélère, 12 coups, résultat
- **Critère de fin** : la dernière minute et l'arrêt à minuit donnent envie de rejouer (avis de testeurs).
- **Terminée le** : —

### M8.3 — Effets et vibrations · 📝
- **Fonctionnalités** : F-084, F-092, F-093
- **Tâches** :
  - [ ] `effets.js` : tremblement, traînée de turbo, particules de livraison
  - [ ] Vibrations sur Android (désactivables) ; l'iPhone attend M9
- **Critère de fin** : effets visibles sans faire passer le jeu sous 30 images/s.
- **Terminée le** : —

### M8.4 — Progression · 📝
- **Fonctionnalités** : F-053, F-054
- **Tâches** :
  - [ ] Score cumulé, déblocage de la Vespa puis du vélo cargo (4 colis), choix à l'accueil
- **Critère de fin** : chaque véhicule se débloque au seuil fixé et change vraiment la façon de jouer.
- **Terminée le** : —

### M8.5 — Hors ligne et équilibrage final · 📝
- **Fonctionnalités** : F-105
- **Tâches** :
  - [ ] `sw.js` : jeu disponible hors ligne, version de cache à changer à chaque publication
  - [ ] Équilibrage final de tous les réglages
- **Critère de fin** : le jeu installé se lance en mode avion.
- **Terminée le** : —

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : avant de passer aux stores.

**Terminée le** : —

---

## M9 — Applications Android et iPhone
**Objectif** : le jeu publié sur Google Play et l'App Store.
**Dépend de** : M8 (ou M5 au minimum)
**Fonctionnalités** : F-106, F-107, F-108

### M9.1 — Application Android · 📝
- **Fonctionnalités** : F-106
- **Tâches** :
  - [ ] Capacitor, projet Android Studio, `@capacitor/haptics`, icônes et écran de démarrage
  - [ ] Compte Google Play (25 $), test interne
- **Critère de fin** : l'application s'installe depuis le test interne de Google Play.
- **Terminée le** : —

### M9.2 — Application iPhone · 📝
- **Fonctionnalités** : F-107
- **Tâches** :
  - [ ] Mac avec Xcode, compte Apple (99 $/an), TestFlight
- **Critère de fin** : l'application s'installe par TestFlight.
- **Terminée le** : —

### M9.3 — Publication · 📝
- **Fonctionnalités** : F-108
- **Tâches** :
  - [ ] Page de confidentialité, fiches des stores, captures d'écran
  - [ ] Licences de tous les modèles, sons et musique confirmées
- **Critère de fin** : les deux applications sont acceptées.
- **Terminée le** : —

🔍 **Audit de code en fin de milestone** (skill `code-audit`) : avant la mise en production.

**Terminée le** : —
