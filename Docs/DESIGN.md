# Design — Midnight Delivery

Dernière mise à jour : 2026-12-10

Les fichiers sources (maquettes, palette, références) sont dans `Docs/Design/`.

## Intention
**« La ville dort. Les colis n'attendent pas. »** (accroche du dossier initial)

Une ville européenne en 3D low-poly aux couleurs unies, plongée dans la nuit : rues sombres, réverbères chauds, fenêtres allumées qui s'éteignent à minuit. Le joueur doit ressentir la **vitesse** et l'**urgence** (le chrono, la dernière minute), mais la lecture doit rester **immédiate** sur un petit écran : on doit savoir en un coup d'œil où aller, ce qui est dangereux, et combien de temps il reste.

Règles qui en découlent :
- **La couleur porte le sens** : cyan = moi et mes dépôts, jaune/orange/vert-jaune = mes colis, rose = danger. Aucune autre couleur vive dans le décor, pour que ces repères ressortent sur le bleu nuit.
- **Chaque couleur de jeu a un symbole** (● ▲ ■) pour les daltoniens.
- **Peu d'interface** : le HUD reste dans les coins, le centre de l'écran appartient à la route.

Références (liens à vérifier) :
| Référence | Ce qu'on y prend |
|---|---|
| Crazy Taxi (capture : `Design/reference-camera-3e-personne.jpg`) | Caméra basse derrière le véhicule, flèche de guidage, pourboires |
| Subway Surfers | Changement de voie au doigt, véhicule qui avance seul |
| Crossy Road | 3D en blocs lisible sur téléphone |
| Townscaper | Low-poly chaleureux, fenêtres allumées la nuit |
| Hotline Miami | Effets d'impact, tremblement d'écran |
| Sayonara Wild Hearts | Vitesse et musique pour la fin à minuit |
| Bruno Simon (bruno-simon.com) | Conduite 3D low-poly avec Three.js |
| Game UI Database (gameuidatabase.com) | Menus, pause, résultat |

## Couleurs
Les valeurs de l'interface viennent du dossier initial (PDF) ; elles ont été **relevées à l'œil** et restent à confirmer. Elles sont reprises dans `js/config.js` (`COULEURS`) pour la 3D et en variables CSS dans `css/style.css` pour l'interface.

### Couleurs de jeu (sens)
| Nom / token | Valeur | Usage | Symbole |
|---|---|---|---|
| `--joueur` | `#4DE3DC` cyan | Scooter (accents), dépôts, colonnes des dépôts, flèche de guidage, chiffre de l'heure | ◆ |
| `--colis-1` | `#FCD27B` jaune | 1re case de sacoche, son adresse et sa colonne ; flèche conseillée au carrefour | ● |
| `--colis-2` | `#FFA552` orange | 2e case, son adresse et sa colonne | ▲ |
| `--colis-3` | `#C6E95B` vert-jaune | 3e case, son adresse et sa colonne | ■ |
| `--danger` | `#F472A6` rose | Choc, « -5 s », clignotement d'invincibilité, voitures sur la mini-carte | ✕ |

### Couleurs d'ambiance
| Nom / token | Valeur | Usage |
|---|---|---|
| `--nuit` | `#111827` | Fond des écrans, ciel |
| `--brouillard` | `#0D1730` | Brouillard (à ajuster en 3D pour la profondeur) |
| `--asphalte` | `#263449` | Routes, panneaux du HUD |
| `--marquage` | `#8A97AB` | Tirets entre les voies |
| `--rue-carte` | `#4A5A75` | Rues de la mini-carte : l'asphalte éclairci pour ressortir sur la nuit (M4.3) |
| `--trottoir` | `#3B475C` | Trottoirs et pâtés de maisons, un peu plus clairs que l'asphalte (choisie en M1.1, à confirmer) |
| `--poteau` | `#2A3242` | Poteaux des réverbères (choisie en M1.3, à confirmer) |
| `--veste` | `#2E3A52` | Veste du livreur (choisie en M2.1, à confirmer) |
| `--pantalon` | `#1C2230` | Pantalon, chaussures et gants du livreur (M2.1) |
| `--peau` | `#C68B67` | Visage du livreur (M2.1) |
| `--lumiere` | `#FFC56B` | Réverbères, fenêtres allumées, phares |
| `--feu-arriere` | `#E2384D` | Feux arrière des voitures (assez sombre pour ne pas se confondre avec le rose danger) |
| `--texte` | `#E8EEF6` | Texte principal |
| `--texte-2` | `#9AA8BD` | Texte secondaire, étiquettes |

### Médailles
| Médaille | Valeur |
|---|---|
| Bronze | `#D08A4E` |
| Argent | `#C9D3DF` |
| Or | `#FFD34D` |

Palette visuelle : `Design/palette.svg`.

## Typographie
La police du dossier initial est **Lato** (libre, licence OFL, de Łukasz Dziedzic), copiée en local dans `assets/polices/` depuis M5.2 (Regular 400, Bold 700, Black 900, en woff2, avec `OFL-Lato.txt`) pour fonctionner hors ligne. Repli : `system-ui, sans-serif` (« swap » : le texte s'affiche tout de suite, puis passe en Lato). Les symboles absents de Lato (◆ ● ▲ ■) viennent de la police du téléphone.

### Icône de l'application (M5.2)
`assets/icones/icone.svg` : fond `--nuit`, losange cyan du dépôt (`--joueur`, cerclé de `--brouillard`) et croissant de lune `--colis-1`, le tout dans le cercle central de 80 % (Android peut découper l'icône en rond). PNG 180 (iPhone), 192 et 512 (Android, le 512 aussi « maskable »), rendus par Chrome depuis le SVG.

| Rôle | Police | Taille | Graisse | Interligne |
|---|---|---|---|---|
| Titre du jeu (accueil) | Lato Heavy, majuscules | 56–72 px | 900 | 1 |
| Titre d'écran (Pause, Résultat) | Lato Heavy, majuscules | 36 px | 900 | 1,1 |
| Heure (HUD) | Lato Heavy, chiffres à chasse fixe | 32 px | 900 | 1 |
| Score (HUD) | Lato Heavy | 28 px | 900 | 1 |
| Étiquettes (TEMPS, SCORE) | Lato Bold, majuscules, espacement 0,08 em | 13 px | 700 | 1 |
| Texte (règles, crédits) | Lato Regular | 16 px | 400 | 1,4 |
| Annonces en jeu (« Frôlé ! +10 », « -5 s ») | Lato Heavy, italique | 24–32 px | 900 | 1 |

Les chiffres qui changent (heure, score, pourboires) utilisent `font-variant-numeric: tabular-nums` pour ne pas trembler.

## Espacements et grille
- Écran **paysage uniquement**. Repère de conception : 844 × 390 px (iPhone récent) ; doit tenir de 640 × 360 à 1 000 × 450.
- Échelle d'espacement : 4, 8, 12, 16, 24, 32 px.
- Marge du HUD : 12 px **plus** les zones sûres de l'écran (`env(safe-area-inset-left)` etc.) pour éviter l'encoche.
- Hauteurs : `100dvh` (et non `100vh`, faux sur mobile).

Disposition du HUD en partie (maquette : `Design/maquette-hud.svg`) :
```
┌──────────────────────────────────────────────────────────────┐
│ ⏸ 23:42 ▓▓▓▓▓▓░░░        SCORE 1 240  x2         ┌────────┐ │
│ [●45][▲32][■ 8]                                    │mini-   │ │
│                                                    │carte   │ │
│                          ⬆ (flèche 3D)             └────────┘ │
│                         🛵                                    │
│                                             [TURBO] [FREIN]  │
│ ┌────┐                                               ┌────┐  │
│ │ ↰  │                                               │ ↱  │  │
│ └────┘                                               └────┘  │
└──────────────────────────────────────────────────────────────┘
```
- **Sous les pouces** : ↰ (en bas à gauche) et ↱ (en bas à droite) : un toucher bref change de voie, un appui maintenu choisit où tourner (M5.4). Il n'y a plus de zone invisible de glissement.
- **À droite, au-dessus de ↱** : frein (et turbo plus tard), à portée du pouce droit.

## Composants

### Heure et barre de temps
- Heure en cyan, format `23:42` (une minute de jeu = 2 s réelles).
- Barre de temps restant sous l'heure : cyan, puis jaune après 23:50, puis rose et clignotante après 23:59.

### Sacoche (3 cases)
- Case de 34 × 34 px (48 avant M5.4 : HUD allégé), bord de la couleur du colis, symbole au centre, pourboire en petit dessous.
- Case vide : contour pointillé `--texte-2`.
- Colis fragile : petite icône de verre ; colis express : contour animé et compte à rebours.
- États : vide, chargé, destination active (case agrandie de 10 %, contour de 5 px : celle que vise le guidage), livré (flash puis vide).

### Mini-carte
- Coin haut droit, **112 × 112 px** depuis M5.4 (140 en M4.3, 120 en projet), fond `--nuit` à **90 %** d'opacité (80 % laissait trop voir les vitrines allumées), coins arrondis 8 px, ombre légère.
- Rues en `--rue-carte` (`#4A5A75`, l'asphalte éclairci), de la largeur de la route ; dépôts en cyan ◆, colis en ● ▲ ■ de leur couleur (symboles de 12 px, cerclés de nuit), scooter en flèche cyan au centre ; à venir : police et pompiers en rose (M8).
- Tourne avec le scooter (le haut = devant le joueur), centrée sur lui, 250 m de ville d'un bord à l'autre (la ville en fait 350). Un symbole plus loin reste collé au bord (à 15 px), dans sa direction : deux colis dans la même direction peuvent s'y chevaucher.
- La destination du guidage : symbole 1,4 fois plus grand, cerclé de blanc `--texte`, dessiné par-dessus les autres.
- Toucher un symbole (à moins de 24 px) le choisit comme destination.

### Boutons ↰ ↱ (F-011, F-019, M5.3 et M5.4)
- Deux boutons sous les pouces : ↰ en bas à gauche, ↱ en bas à droite, à 20 px des bords (plus les zones sûres). 84 × 72 px, coins arrondis de 18 px, fond `--panneau`, bord de 3 px ; flèche de 44 px en SVG, trait de 2,6 aux bouts arrondis. Le bouton FREIN est centré au-dessus de ↱, 14 px plus haut.
- **Toucher bref** (moins de 0,35 s) : changement de voie de ce côté. **Appui maintenu** : le bouton se remplit de cyan (`--joueur` à 40 %) du bas vers le haut en 0,35 s ; plein, le clignotant de ce côté s'allume pour le prochain carrefour ; le refaire sur le même l'éteint (tout droit). Le bouton s'enfonce sous le doigt (93 %).
- **Allumé** : il clignote comme un clignotant de scooter, 0,4 s plein cyan (`--joueur`, flèche `--nuit`), 0,4 s fond normal avec flèche cyan, sans fondu.
- **Conseillé** (le virage qui mène à la destination) : flèche et bord en jaune `--colis-1`. Aucun n'est conseillé quand il faut aller tout droit : la flèche cyan au-dessus du scooter le montre.
- **Effacé** (opacité 40 %) : pas de rue de ce côté au prochain carrefour (bord de la ville). Il reste touchable : un toucher bref y change encore de voie.
- Pendant un virage ou une fois la sortie décidée, ni effacé ni conseillé : le carrefour suivant n'est pas encore connu.
- Dessinés en SVG dans `index.html` plutôt qu'écrits : ↰ ↱ manquent dans certaines polices de téléphone (et ne sont pas utilisés dans les textes).

### Flèche de guidage (3D)
- Flèche plate cyan (`--joueur`) de 1,1 m, à 2,4 m du sol (au-dessus du casque) et 1,2 m devant le scooter, orientée vers la prochaine rue à prendre (vers l'avant si la destination est devant). Relevée de ~50° vers la caméra : à plat, vue de derrière, elle disparaîtrait.
- Elle tourne en douceur (0,12 s) et est dessinée par-dessus tout : sans cela, la tête du livreur la coupait.

### Colonnes de lumière (3D)
- Cylindre vertical semi-transparent, additif, de la couleur du colis (ou cyan pour un dépôt), haut de 60 m pour dépasser les toits et rester visible à travers le brouillard (qui ne l'éteint qu'à moitié). Rayon 1,2 m, plus vif en bas qu'en haut.
- Symbole du colis (● ▲ ■, ◆ pour un dépôt), cerclé de bleu nuit, à **24 m** de haut, juste au-dessus des toits (M3.1 : tout en haut, la caméra basse ne le voyait qu'à plus de 150 m). Il garde la même taille à l'écran de près comme de loin (7 % de la hauteur de l'écran).
- Posée au milieu du trottoir devant la porte de l'adresse.

### Dépôts
- Un bâtiment du cadre, au milieu du bord ouest et du bord est de la ville. La camionnette (`Van.glb`) est garée sur le trottoir devant la porte, dans le sens de la rue, sous la colonne cyan ◆.

### Boutons tactiles
- Turbo : rond, 72 px, avec jauge circulaire cyan autour ; grisé tant que la jauge est vide.
- Frein : rond, 64 px, `--asphalte` ; s'éclaire en `--feu-arriere` quand il est maintenu.
- Pause : dessinée en 36 × 36 px, mais touchable sur 48 × 48 (marge transparente de 6 px, F-111), en haut à gauche.
- Boutons d'écran (Jouer, Reprendre, Rejouer) : pilule pleine cyan, texte `--nuit` en Lato Heavy, 56 px de haut minimum.
- États : normal, appuyé (plus sombre et réduit à 95 %), désactivé (opacité 40 %).

### HUD (M4.1, allégé en M5.4)
Disposition de la maquette (`Design/maquette-hud.svg`), vérifiée en capture à 844 × 390 ; textes en Lato Heavy (police système en repli) avec une ombre portée sombre pour rester lisibles devant les vitrines.
- **Haut gauche** : bouton pause (36 px dessinés, 48 touchables, deux barres `--texte` sur fond nuit à 75 %), heure en `--joueur` 22 px, barre de temps de 100 × 5 px sur `--asphalte` (cyan, `--colis-1` jaune à 23:50, `--danger` rose clignotant à 23:59) ; dessous, les 3 cases de la sacoche.
- **Cases** : 34 × 34 px, espacées de 6 px, coins de 8 px, fond nuit à 75 %. Vide : contour pointillé `--texte-2`. Chargée : contour plein de 2 px (4 px pour la destination) et symbole (● ▲ ■, 16 px) de la couleur du colis.
- **Haut centre** : « SCORE » (10 px, `--texte-2`, espacement 0,08 em) au-dessus du nombre (20 px, `--texte`), sans « pts ».
- **Bas droite** : bouton FREIN rond de 64 px, `--asphalte` ; `--feu-arriere` et réduit à 95 % quand il est tenu.
- **Haut droite** : la mini-carte (112 px depuis M5.4).
- **Pause** et **Minuit** : les écrans de M5.1 (voir « Écrans »). Le HUD est caché hors partie. Le panneau de mesures (images/s) a été retiré pour le rendu (M5.4).

### Écrans
| Écran | Contenu |
|---|---|
| Chargement | Titre, barre de progression cyan (240 × 8 px), pourcentage |
| Accueil | « MIDNIGHT » en blanc, « DELIVERY » en cyan (comme le dossier), accroche en italique `--texte-2`, règles en 3 lignes (16 px), record, boutons Jouer et Crédits ; à venir : son (M8), choix du véhicule (couche 4) |
| Pause | Voile sombre, « PAUSE » en cyan, Reprendre (principal) et Recommencer (secondaire) côte à côte ; son on/off en M8 |
| Résultat | « MINUIT ! », la médaille (disque de 64 px de sa couleur, son nom dessous : jamais la couleur seule) à côté du score (48 px, compteur qui monte en 1,2 s) et des colis livrés ; « Encore N points pour : … » ; le record et « Nouveau record ! » ; Rejouer (désactivé 1,5 s) et Accueil |
| Portrait | Contour de téléphone cyan qui se couche d'un quart de tour, « Tournez votre téléphone » ; couvre tout |

Réalisation (M5.1) : les écrans sont des blocs HTML par-dessus la 3D, sur un voile `--nuit` à 78 % (85 % pour le chargement et l'accueil, plus chargés en texte) : la ville de nuit reste visible derrière. Pas de flou : un `backdrop-filter` sur toute la 3D coûterait cher au téléphone. Le titre du jeu va de 40 à 64 px selon la largeur de l'écran. Sur ordinateur, le bouton principal de chaque écran prend la main du clavier (Entrée ou Espace) ; contour blanc au clavier seulement (`:focus-visible`).
| Crédits | « CRÉDITS » en cyan, puis une ligne par sujet : l'intitulé à droite en `--texte-2`, le texte à gauche (15 px) ; bouton Retour. Ouvert depuis l'accueil (bouton secondaire à côté de Jouer) |
| Record | « Record : 640 » en `--joueur` (16 px, gras) sous les règles de l'accueil et sur le résultat ; « Nouveau record ! » : étiquette `--or`, texte `--nuit`, qui bat (×1,08, 0,8 s) |

## Iconographie et images

### Modèles 3D
19 fichiers `.glb` dans `Ressources/Models 3D/`, tous low-poly en couleurs unies (**aucune texture**), même style, même orientation, exportés avec Three.js r180. **Auteur et licence inconnus** : à retrouver avant toute diffusion.

| Fichier | Nom interne | Ce que c'est | Usage | Taille approx. (l × h × L, m) |
|---|---|---|---|---|
| `modelScooter.glb` | night-market-scooter | Scooter rouge avec coffre, fanion sur perche | Joueur | 0,7 × 1,5 × 2,2 |
| `Vespa.glb` | — | Vespa (6 matériaux, 14 696 triangles) | À débloquer | 0,7 × 1,1 × 1,7 |
| `Bike 1.glb` | solarpunk-garden-city-cargo-bike | Vélo cargo avec bac de plantes et panneau solaire | À débloquer | 0,7 × 1,0 × 2,8 |
| `Car 5.glb` | suburban-street-family-car | Familiale | Trafic | 2,0 × 1,6 × 4,7 |
| `Cars 1.glb` | highway-and-roadworks-cars | Break (même carrosserie que la familiale, bavettes) | Trafic | 2,0 × 1,5 × 4,7 |
| `Car 3.glb` | desert-canyon-off-road-truck | 4x4 pick-up, rampe de phares | Trafic | 2,2 × 2,3 × 5,4 |
| `Car 2.glb` | speakeasy-vintage-car | Voiture ancienne | Trafic | 1,8 × 1,8 × 4,2 |
| `Car 4.glb` | — | Voiture de mariage (nœuds rose pâle) | Trafic | 2,0 × 1,5 × 4,4 |
| `Police Car.glb` | — | Voiture de police, rampe lumineuse | Spécial | 2,1 × 1,8 × 5,2 |
| `Firefighters.glb` | — | Camion de pompiers à échelle, gyrophares | Spécial | 3,0 × 3,9 × 14,9 |
| `Van.glb` | — | Camionnette chargée de cartons | Dépôts | 2,4 × 2,5 × 6,0 |
| `Building 1.glb` | bicycle-city-canal-house-fronts | Maisons d'Amsterdam (vélos devant) | Pâtés | 13,9 × 16,8 × 8,7 |
| `Building 2.glb` | canal-city-palazzos | Palais vénitien (le bout de canal et les poteaux sont retirés dans `config.js`) | Pâtés | 16,6 × 15,8 × 15,1 (13,6 de profondeur sans le canal) |
| `Building 4.glb` | motorbike-alley-tube-houses | Maisons étroites, volets bleu-vert | Pâtés | 11,9 × 19,0 × 11,2 |
| `Building 6.glb` | — | Maisons anglaises à boutiques et auvents | Pâtés | 16,8 × 14,9 × 11,1 |
| `Building 7.glb` | — | Pub anglais (devanture, lanternes) | Pâtés | 9,9 × 14,4 × 10,9 |
| `Building 8.glb` | — | Maisons anglaises à bow-windows et jardinets | Pâtés | 15,4 × 11,7 × 14,2 |
| `Building 5 (corner).glb` | — | Café d'angle avec terrasse : façades vers +z et +x, terrasse sur ce coin | Coins de rue | 7,1 × 9,3 × 8,0 |
| `Building 3.glb` | — | Campanile de 42 m | Repère central | 7,6 × 42,4 × 8,5 |

*Tailles mesurées avec Three.js en M0.2 (9 déc.), pièces à leur place finale, avant mise à l'échelle par le code. Tous les modèles regardent vers +z.* Le briefing parle de « 7 immeubles » : il y en a 6 de pâtés, plus le café d'angle et le campanile.

**Réverbères** (fabriqués dans le code, pas de modèle) : poteau de 5 m en `--poteau`, bras de 1,4 m au-dessus de la route, lanterne en `--lumiere`. Leur lumière est une **tache chaude peinte au sol** (6 m de rayon) qui s'ajoute à la couleur de la route et du trottoir. Deux par rue, un de chaque côté, en quinconce.

**Pièces lumineuses** : listées par leur **nom exact**, modèle par modèle, dans `CONFIG.MODELES` (`js/config.js`), et repérées à l'écran une par une le 9 déc. 2026.
- **Bâtiments** : la vitre est presque toujours la pièce `…soot_black…` (noire), le cadre `…warm_white` autour. Sont aussi allumés : vitrines des boutiques et du pub, lanternes (`lanterns_warm_white`), enseignes du café, cadran de l'horloge et meurtrières du campanile. Couleur : `--lumiere`.
- **Véhicules** : phares en blanc chaud `#FFF1D0`, feux arrière en `--feu-arriere`, gyrophares dans leur couleur d'origine (bleus pour la police, rouges pour les pompiers). La voiture de mariage n'a pas de feux arrière.
- **Pièges** : une règle du type « tout ce qui contient *light* ou commence par *windows* » se trompe : `body_brick_red_light` est une brique *claire*, et `windows` de la camionnette sont ses vitres noires. Three.js retire aussi les points des noms (`scooter.headlight.lens` devient `scooterheadlightlens`).

### Trafic
- 20 voitures, les 5 modèles à tour de rôle, toujours sur la voie de droite de leur sens : dans la rue du joueur, celles d'en face passent à sa gauche. Phares et feux arrière allumés (pièces lumineuses), aucune lumière projetée au sol.
- Elles ne penchent pas dans les virages. Elles freinent derrière une voiture, derrière le scooter ou devant un carrefour occupé, et repartent en douceur.

### Chocs (provisoire, M3.4)
- « -5 s » en Lato Heavy italique 28 px, `--danger` (rose), à droite du scooter (comme sur la maquette, depuis M4.1) : il apparaît, monte de 24 px et s'efface en 0,8 s.
- Le scooter clignote 1,5 s à 8 Hz (visible, caché…) : on voit qu'un nouveau choc ne compterait pas. Il passe au travers de l'obstacle, sans rebond.

### Plots de chantier
Fabriqués dans le code (`js/plots.js`), aucun modèle : socle carré `--pantalon` (`#1C2230`), cône orange `#FF6B1A` à 8 côtés, et à mi-hauteur une bande blanche `#F4F1E8` qui brille (matériau des lumières, comme une bande réfléchissante dans les phares). 0,9 m de haut, un peu plus qu'un vrai plot, pour se voir de loin. Par 4, espacés de 2,5 m, au milieu de la rue sur la voie du milieu, dans une rue sur 5 environ (toujours les mêmes).

### Livreur
Personnage en blocs (cubes) fabriqué dans le code (`js/livreur.js`) : casque `--joueur` (cyan), veste `--veste`, pantalon `--pantalon`, visage `--peau`. Assis sur la selle, buste penché de 17° vers l'avant, bras tendus jusqu'aux poignées, pieds sur le plancher. Vu de derrière, on voit surtout le casque cyan au-dessus du coffre de livraison : c'est le repère du joueur. Il penche avec le scooter vers l'intérieur des virages, jusqu'à 11° au milieu du virage (M2.3).

### Caméra
Basse, juste derrière le scooter, comme dans la référence `Design/reference-camera-3e-personne.jpg` : 2,2 m de haut, 4,5 m derrière, elle vise un point à 1 m de haut, 8 m devant. Le scooter occupe le bas de l'écran, au centre, et laisse voir la rue loin devant. Quand il change de voie, la caméra le suit avec un léger retard : il s'écarte du centre (1,5 m au plus) puis revient au centre en 0,4 s, ce qui rend le glissement lisible. Réglages dans `CONFIG.CAMERA`.

### Icônes d'interface
Dessinées en SVG dans le code (pause, son, flèches, symboles ● ▲ ■ ◆), trait épais, coins arrondis.

## Animations
| Élément | Durée | Courbe | Pourquoi |
|---|---|---|---|
| Changement de voie | 0,18 s | ease-out | Réactif au doigt sans téléporter |
| Caméra dans un virage | 0,4 s | amortissement | Suivre sans donner le mal de mer |
| Clignotement d'invincibilité | 1,5 s (8 Hz) | — | Montrer qu'on est protégé |
| « -5 s », « +100 », « Frôlé ! » | 0,8 s | monte et s'efface | Retour immédiat, ne cache pas la route |
| Livraison | 0,3 s | ressort | Case de sacoche qui saute, particules |
| Tremblement au choc | 0,25 s | décroissant | Sentir l'impact (couche 4) |
| Fenêtres qui s'éteignent | 60 s (23 h 59) | rue par rue | La fin approche |
| Score du résultat | 1,2 s | ease-out | Compteur qui monte |

Durées dans `config.js`. Le jeu doit rester jouable si les effets sont coupés.

## Accessibilité
- **Daltonisme** : chaque couleur de colis a un symbole (● ▲ ■), le dépôt ◆, le danger ✕ ; les messages ne reposent jamais sur la couleur seule.
- **Contraste** : texte clair sur fonds sombres ; vérifier `--texte-2` sur `--asphalte` (viser 4,5:1).
- **Cibles tactiles** : 48 px minimum ; boutons principaux plus grands.
- **Lisibilité** : HUD dans les coins, aucun texte plus petit que 13 px.
- **Son** : aucune information donnée **seulement** par le son (la sirène a aussi des gyrophares et une marque rose sur la mini-carte).
- **Vibrations** : désactivables.
- **Flashs** : pas de clignotement plein écran ; le clignotement d'invincibilité ne touche que le scooter.

## Fichiers de Docs/Design/
| Fichier | Contenu |
|---|---|
| `reference-camera-3e-personne.jpg` | Capture de référence : caméra derrière le véhicule (copie de `Ressources/Réferences/Ref1.jpg`). Capture d'un jeu commercial : **gardée sur l'ordinateur, jamais publiée** (exclue par `.gitignore`) |
| `palette.svg` | Nuancier des couleurs de jeu et d'ambiance avec leurs symboles |
| `maquette-hud.svg` | Maquette de l'interface en partie, en paysage 844 × 390 |
