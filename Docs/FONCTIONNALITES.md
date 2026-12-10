# Fonctionnalités — Midnight Delivery

Dernière mise à jour : 2026-12-09

Source : *Midnight Delivery — Dossier de briefing* (9 déc. 2026), dossier initial PDF, et réponses aux questions du 9 déc. 2026.

Priorités : 🔴 Indispensable · 🟠 Important · 🟡 Souhaitable · ⚪ Plus tard
Statuts : 📝 À faire · 🚧 En cours · ✅ Fait · ❌ Abandonné

Les priorités suivent les 4 couches du briefing : couche 1 (le socle) = 🔴 et une partie des 🟠, couche 2 (le sel) = 🟠, couches 3 et 4 = 🟡, applications des stores = ⚪.
Les identifiants sont rangés par dizaine selon le thème (F-0xx partie, F-01x conduite…). Un identifiant n'est jamais réutilisé.

## Résumé
| Thème | Nb | 🔴 | 🟠 | 🟡 | ⚪ | ✅ |
|---|---|---|---|---|---|---|
| Partie et règles | 6 | 4 | 2 | 0 | 0 | 5 |
| Conduite et contrôles | 10 | 8 | 1 | 1 | 0 | 8 |
| Ville | 7 | 4 | 2 | 1 | 0 | 6 |
| Livraisons et colis | 9 | 5 | 2 | 2 | 0 | 6 |
| Trafic et dangers | 6 | 3 | 2 | 1 | 0 | 4 |
| Score et progression | 7 | 2 | 1 | 4 | 0 | 3 |
| Interface en partie | 9 | 6 | 2 | 1 | 0 | 8 |
| Écrans | 7 | 5 | 2 | 0 | 0 | 7 |
| Son et vibrations | 5 | 0 | 2 | 3 | 0 | 0 |
| Ambiance et effets | 4 | 0 | 0 | 4 | 0 | 0 |
| Plateforme et performance | 9 | 3 | 2 | 1 | 3 | 3 |
| Accessibilité et réglages | 4 | 0 | 2 | 1 | 1 | 2 |
| **Total** | **83** | **40** | **20** | **19** | **4** | **51** |

---

## Partie et règles
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-001 | La partie va de 23 h 00 à minuit en 120 secondes réelles ; le chrono tourne pendant tous les déplacements | 🔴 | ✅ | M3 | Durée dans `config.js` (`PARTIE.duree`) ; fait en M3.2 |
| F-002 | À minuit pile, la partie s'arrête net et aucun colis n'est livré après | 🔴 | ✅ | M3 | Fait en M3.2 : message « Minuit ! » provisoire, toucher l'écran pour rejouer ; 12 coups et ville qui s'éteint en M8 (F-090, F-091) |
| F-003 | Le joueur peut mettre en pause (bouton en haut à gauche ou Échap) ; le chrono s'arrête | 🔴 | ✅ | M5 | Fait en M4.1, en avance : bouton pause, Échap ou P ; depuis M5.1, écran de pause avec Reprendre et Recommencer |
| F-004 | Le joueur peut recommencer depuis la pause ou le résultat ; tout est remis à zéro (positions, sacoche, chrono, score, pénalités) | 🔴 | ✅ | M5 | Test exigé par le dossier initial. Fait en M5.1 : une partie neuve remplace l'ancienne (`partie.js`), vérifié identique à la première |
| F-005 | Le score final donne une médaille bronze, argent ou or | 🟠 | ✅ | M5 | Paliers en M5.3 (bronze 200, argent 300, or 500 : 2, 3 et 5 colis), choisis par le développeur après les premières mesures ; recalculés en M6 avec les pourboires |
| F-006 | La pression monte : +1 voiture à 23 h 30, trafic plus rapide à 23 h 50 | 🟠 | 📝 | M6 | |

## Conduite et contrôles
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-010 | Le scooter avance seul le long des rues (conduite sur rails) | 🔴 | ✅ | M2 | `joueur.js` (M2.1) : 12 m/s, au milieu de la route. Virages en arc en M2.3 |
| F-011 | Le joueur change de voie en glissant le pouce vers la gauche ou la droite sur la ville (3 voies), pour esquiver ; il revient au milieu dans chaque nouvelle rue | 🔴 | ✅ | M2 | M2.2 : glissement sur la moitié gauche (seuil de 30 px). M5.4 : d'abord un toucher bref sur ↰ ↱, puis, au 3e retour d'essai (« contrôle total »), de nouveau le glissement, cette fois **n'importe où sur la ville** (pas sur les boutons). Changement de voie en 0,18 s. Le scooter repart sur la voie du milieu après chaque carrefour, qu'il tourne ou aille tout droit. Depuis M5.3, la voie ne décide plus de la direction (F-013, F-019) |
| F-012 | Sur ordinateur, ← → tournent (comme ↰ ↱) et Q / D changent de voie | 🔴 | ✅ | M2 | Pour tester. Touche gardée enfoncée = une seule fois (M2.2). M5.3 : ← → clignotants, Q/D voies (règle gardée en M5.4) |
| F-013 | Le clignotant fixe la direction au point de virage, à l'entrée du carrefour : à gauche, à droite, ou tout droit s'il est éteint | 🔴 | ✅ | M2 | M5.3 : remplace la ligne de verrou de M2.3 (la voie occupée 10 m avant le carrefour), jugée « vraiment compliquée » aux essais. Point de virage : 7 m avant le centre du carrefour, là où un virage commence |
| F-014 | Changer de voie pour esquiver ne change jamais la route choisie | 🔴 | ✅ | M2 | M2.3 : esquive possible jusque dans le virage (pas pendant un demi-tour). M5.3 : on tourne depuis n'importe quelle voie. M5.4 : retour à la voie du milieu dans chaque nouvelle rue |
| F-015 | Le demi-tour n'existe qu'en bord de ville : un virage raté coûte un détour | 🔴 | ✅ | M2 | M2.3 : demi-cercle au centre du carrefour, quand ni la rue choisie ni la rue tout droit n'existent |
| F-016 | La caméra suit le scooter de derrière (3e personne) et accompagne les virages en douceur | 🔴 | ✅ | M2 | Voir `Docs/Design/reference-camera-3e-personne.jpg`. `camera.js` (M2.1) : basse, angle amorti en 0,4 s ; virages en arc depuis M2.3. Réglages validés sur téléphone (M2.4) |
| F-017 | Le joueur freine en maintenant le bouton de droite (flèche bas ou S) | 🟠 | 🚧 | M2 | M2.4 : clavier fait ; sur téléphone, zone provisoire (un doigt posé sur la moitié droite) en attendant le bouton tactile de M4 |
| F-019 | Deux boutons sous les pouces, ↰ en bas à gauche et ↱ en bas à droite : un toucher allume le clignotant, et le scooter tourne de ce côté au prochain carrefour | 🔴 | ✅ | M5 | Ajoutée le 10 déc. après les premiers essais (« on ne comprend pas trop comment ça marche », puis « on veut avoir la main totale sur la direction »). Agit dès que le doigt se pose. M5.4, 3e retour d'essai (« je veux le contrôle total ») : plus d'appui maintenu (essayé avant : un toucher trop court changeait de voie au lieu de tourner), et retoucher le même côté le laisse allumé (un double toucher par réflexe n'annule plus le virage) ; on change d'avis autant qu'on veut jusqu'au point de virage ; il s'éteint après, et on peut choisir le carrefour suivant aussitôt, même en plein virage. Le conseillé est cerclé de jaune, l'allumé clignote en cyan, un côté sans rue s'efface et ne répond plus |
| F-018 | Le joueur déclenche le turbo (bouton à droite, flèche haut ou Z) qui accélère le scooter | 🟡 | 📝 | M7 | Jauge : F-055 |

### F-013 — Choix de la direction (clignotants)
- **En tant que** joueur **je veux** choisir où tourner sans que ma voie compte **afin de** garder la main sur ma route, et d'esquiver sans tourner par erreur.
- **Critères d'acceptation** :
  - [x] Un toucher sur ↰ allume le clignotant gauche, sur ↱ le droit ; retoucher le même le laisse allumé ; sans toucher, le scooter va tout droit. Changer de voie se fait en glissant le pouce.
  - [x] On peut changer d'avis autant de fois qu'on veut jusqu'au point de virage, à l'entrée du carrefour ; le dernier choix décide.
  - [x] Le clignotant s'éteint au point de virage ; un nouveau choix vaut pour le carrefour suivant, même touché en plein virage (droite, droite = deux virages à droite).
  - [x] On tourne depuis n'importe quelle voie, et changer de voie ne modifie jamais la direction.
  - [x] Si la direction choisie n'existe pas (rue absente en bord de ville), le scooter va tout droit, ou fait demi-tour s'il n'y a pas d'autre rue ; le bouton de ce côté est effacé et ne répond plus.
- **Cas limites** : toucher juste avant ou juste après le point de virage ; carrefour en T ; coin de la ville.

## Ville
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-020 | La ville est une grille de 8 × 8 carrefours, avec des pâtés de maisons européens bâtis à partir des modèles | 🔴 | ✅ | M1 | Taille dans `config.js` (repli possible en 4 × 4). Rues de 50 m, 462 bâtiments tirés avec une graine fixe (M1.2) |
| F-021 | Chaque rue a 3 voies : à droite le trafic dans son sens, à gauche le trafic d'en face, au milieu des plots de chantier par endroits | 🔴 | ✅ | M1 | 3 voies et marquages faits (M1.1) ; trafic et plots ajoutés en M3.3 |
| F-022 | La ville est plongée dans la nuit : brouillard bleu nuit, réverbères chauds, fenêtres allumées | 🔴 | ✅ | M1 | Le brouillard (20 à 90 m) cache aussi les rues lointaines (performance). Réverbères en lumière simulée (M1.3) |
| F-023 | Un livreur en blocs, fabriqué dans le code, conduit le scooter | 🔴 | ✅ | M2 | `livreur.js` (M2.1) : 14 pavés fusionnés, un seul dessin. Penche avec le scooter dans les virages (M2.3) |
| F-024 | Un campanile de 42 m au centre sert de repère visible de partout | 🟠 | ✅ | M1 | `Building 3.glb`, sur une place au centre, sans brouillard pour rester visible (M1.2) |
| F-025 | Des cafés d'angle occupent des coins de rue | 🟠 | ✅ | M1 | `Building 5 (corner).glb`, un coin de pâté sur quatre en moyenne, et les 4 coins de la place (M1.2) |
| F-026 | Des raccourcis secrets (ruelles, parcs) ne laissent passer que le scooter | 🟡 | 📝 | M7 | |

## Livraisons et colis
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-030 | Deux dépôts, aux bords opposés de la ville, ont chacun une camionnette garée devant | 🔴 | ✅ | M3 | `Van.glb`. M3.1 : au milieu des bords ouest et est, camionnette sur le trottoir |
| F-031 | En passant devant un dépôt, la sacoche se remplit automatiquement jusqu'à 3 colis, pour 3 adresses différentes | 🔴 | ✅ | M3 | Une sacoche à moitié pleine se complète (décidé le 9 déc.). M3.1 : adresses à plus de 100 m, tirées au hasard à chaque partie |
| F-032 | En passant devant l'adresse d'un colis, il est livré automatiquement | 🔴 | ✅ | M3 | Un colis ne rapporte qu'une fois ; fait en M3.2 |
| F-033 | Chaque adresse est marquée par une colonne de lumière de la couleur de son colis (jaune, orange, vert-jaune), visible de loin ; les dépôts en cyan | 🔴 | ✅ | M3 | M3.1 : `colonnes.js`, symbole ● ▲ ■ ◆ au-dessus des toits |
| F-034 | Il n'y a pas de plafond de colis : on livre jusqu'à minuit | 🔴 | ✅ | M3 | Remplace la victoire à 5 colis du dossier initial |
| F-035 | Chaque colis vaut 100 points plus un pourboire qui descend de 50 à 0 en 20 s, pour les 3 colis en même temps | 🟠 | 📝 | M6 | |
| F-036 | Le joueur choisit sa destination en touchant un colis sur la mini-carte | 🟠 | ✅ | M4 | Par défaut : l'adresse la plus proche (décidé le 9 déc.). Fait en M4.3 : le colis touché reste la destination jusqu'à sa livraison ; sacoche vide, on peut toucher un dépôt |
| F-037 | Colis fragile : un choc fait perdre tout son pourboire | 🟡 | 📝 | M7 | |
| F-038 | Colis express : double points s'il est livré en 15 s ; ensuite il devient un colis normal | 🟡 | 📝 | M7 | Décidé le 9 déc. |

## Trafic et dangers
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-040 | Des voitures (5 modèles) circulent sur les voies de gauche et de droite, chacune dans son sens | 🔴 | ✅ | M3 | Fait en M3.3 : 20 voitures réutilisées autour du joueur |
| F-041 | Un choc avec un véhicule retire 5 s, suivi d'une courte invincibilité (le scooter clignote) | 🔴 | ✅ | M3 | Fait en M3.4 (voitures et plots, 1,5 s d'invincibilité) ; un choc ne casse pas le combo |
| F-042 | Des plots de chantier bloquent par endroits la voie du milieu | 🔴 | ✅ | M3 | Placés en M3.3 (1 rue sur 5, toujours les mêmes) ; toucher un plot = choc, -5 s, fait en M3.4 (décidé le 9 déc.) |
| F-043 | Les phares et feux arrière des véhicules sont allumés | 🟠 | ✅ | M3 | Fait en M3.3 ; la voiture de mariage n'a pas de feux arrière |
| F-044 | Passer très près d'un véhicule sans le toucher (« Frôlé ! ») rapporte +10 points | 🟠 | 📝 | M6 | Distance à équilibrer |
| F-045 | Une voiture de police et un camion de pompiers, plus rapides, gyrophares allumés, circulent comme obstacles | 🟡 | 📝 | M7 | Sirène : F-083 |

## Score et progression
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-050 | Chaque colis livré rapporte 100 points | 🔴 | ✅ | M3 | Fait en M3.2 |
| F-051 | Le meilleur score est gardé sur le téléphone | 🔴 | ✅ | M5 | Fait en M5.2 (`localStorage`) ; en navigation privée, le jeu l'oublie à la fermeture |
| F-052 | Les livraisons enchaînées donnent un combo x2, puis x3 ; livrer un colis dont le pourboire est tombé à 0 remet le combo à x1 | 🟠 | 📝 | M6 | Décidé le 9 déc. |
| F-053 | Le score de toutes les parties s'additionne en un score cumulé | 🟡 | 📝 | M8 | |
| F-054 | La Vespa (plus rapide) puis le vélo cargo (4 colis, plus lent) se débloquent au score cumulé, et se choisissent à l'accueil | 🟡 | 📝 | M8 | Seuils à équilibrer |
| F-055 | Chaque « Frôlé ! » remplit la jauge de turbo | 🟡 | 📝 | M7 | |
| F-056 | Un message « Nouveau record ! » s'affiche quand le record est battu | 🟡 | ✅ | M5 | Fait en M5.2 : étiquette dorée qui bat, à côté du record |

## Interface en partie
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-060 | En haut à gauche : l'heure (ex. 23:42) et une barre de temps restant | 🔴 | ✅ | M4 | Fait en M4.1 : barre cyan, jaune à 23:50, rose clignotante à 23:59 |
| F-061 | En haut au centre : le score et le combo | 🔴 | ✅ | M4 | Score fait en M4.1 ; combo affiché dès M6 |
| F-062 | Sous l'heure : les 3 cases de la sacoche, avec la couleur, le symbole et le pourboire de chaque colis | 🔴 | ✅ | M4 | Cases faites en M4.1 ; pourboire affiché dès M6 |
| F-063 | En haut à droite : une mini-carte (rues, dépôts, adresses, scooter) | 🔴 | ✅ | M4 | Fait en M4.3 : 140 px (112 px depuis M5.4, HUD allégé), tourne avec le scooter (choix du développeur), 250 m autour ; un colis plus loin reste collé au bord |
| F-064 | Une flèche au-dessus du scooter indique la direction à prendre | 🔴 | ✅ | M4 | Fait en M4.2 : vers l'adresse la plus proche en suivant les rues (le dépôt si la sacoche est vide) ; sa case de sacoche est agrandie |
| F-065 | Un choc affiche « -5 s » en rose | 🔴 | ✅ | M3 | Fait en M3.4, sous l'heure |
| F-066 | À l'approche d'un carrefour, le clignotant qui mène à la destination est cerclé de jaune | 🟠 | ✅ | M4 | Fait en M4.2 avec trois flèches de voies en bas au centre ; depuis M5.3, ce sont les clignotants ↰ ↱ (F-019) qui le montrent ; aucun n'est cerclé quand il faut aller tout droit (la flèche cyan au-dessus du scooter le montre) |
| F-067 | En bas à droite : bouton frein, puis bouton turbo avec sa jauge | 🟠 | ✅ | M4 | Frein fait en M4.1 (64 px) ; turbo ajouté en M7 |
| F-068 | Les points gagnés apparaissent brièvement à l'écran (+100, Frôlé ! +10, x2) | 🟡 | 📝 | M6 | |

## Écrans
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-070 | Écran de chargement avec une barre de progression | 🔴 | ✅ | M5 | Fait en M5.1 : la barre suit les 19 modèles chargés |
| F-071 | Accueil : titre, règles en 3 lignes, record, bouton Jouer | 🔴 | ✅ | M5 | Fait en M5.1 ; record en M5.2 ; plus un bouton Crédits |
| F-072 | Pause : Reprendre, Recommencer | 🔴 | ✅ | M5 | Fait en M5.1 |
| F-073 | Résultat : score, médaille, colis livrés, record, bouton Rejouer | 🔴 | ✅ | M5 | Fait en M5.1 ; record en M5.2 ; plus un bouton Accueil |
| F-074 | Si le téléphone est tenu en portrait, un écran demande de le tourner | 🔴 | ✅ | M5 | Fait en M5.1 : par le CSS seul ; la partie se met en pause |
| F-075 | La partie se met en pause toute seule si le joueur quitte l'application (appel, autre appli) | 🟠 | ✅ | M5 | Ajouté le 9 déc. Fait en M5.1 (`visibilitychange`) |
| F-076 | Un écran Crédits liste les auteurs et licences des modèles, sons et musique | 🟠 | ✅ | M5 | Exigé pour le rendu de la formation. Fait en M5.2 depuis l'accueil ; la source des modèles reste « à confirmer » |

## Son et vibrations
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-080 | Un bouton coupe le son et la musique ; le choix est mémorisé | 🟠 | 📝 | M8 | Demandé dans le dossier initial |
| F-081 | Des effets sonores accompagnent chargement, livraison, choc, Frôlé ! et turbo | 🟠 | 📝 | M8 | Kenney, Freesound |
| F-082 | Une musique électro de nuit tourne en boucle et accélère à 23 h 59 | 🟡 | 📝 | M8 | Morceau à choisir |
| F-083 | La sirène de la police et des pompiers s'entend avant qu'on les voie | 🟡 | 📝 | M8 | Son placé dans l'espace |
| F-084 | Le téléphone vibre lors d'un choc et d'une livraison (désactivable) | 🟡 | 📝 | M8 | Pas de vibration dans Safari sur iPhone : seulement Android en web, iPhone en application (M9) |

## Ambiance et effets
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-090 | À 23 h 59, les fenêtres s'éteignent rue par rue | 🟡 | 📝 | M8 | |
| F-091 | À minuit, 12 coups sonnent, la ville s'éteint, puis l'écran de résultat apparaît | 🟡 | 📝 | M8 | |
| F-092 | L'écran tremble lors d'un choc | 🟡 | 📝 | M8 | |
| F-093 | Une traînée suit le scooter en turbo et des particules marquent chaque livraison | 🟡 | 📝 | M8 | |

## Plateforme et performance
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-100 | Le jeu s'ouvre dans le navigateur d'un téléphone Android ou iPhone par un lien https (GitHub Pages) | 🔴 | ✅ | M0 | https://gerarbolo.github.io/midnight-delivery/ (vérifié le 9 déc.) |
| F-101 | Le jeu reste fluide sur un téléphone de milieu de gamme (viser 60 images/s, jamais sous 30) | 🔴 | 🚧 | M1 | Vérifié à chaque milestone. Fin de M1 : Android 60, iPhone 30 images/s (ville seule) |
| F-102 | Le jeu se joue aussi sur ordinateur au clavier, pour tester | 🔴 | ✅ | M2 | Changer de voie (M2.2), frein (M2.4), pause Échap ou P (M4.1), tourner ← → (M5.3) |
| F-103 | Le jeu s'installe sur l'écran d'accueil (PWA) et s'ouvre en plein écran paysage | 🟠 | 🚧 | M5 | M5.2 : manifest et icônes faits, installable selon Chrome ; à essayer sur Android et iPhone |
| F-104 | L'interface évite l'encoche et les bords arrondis de l'écran | 🟠 | ✅ | M5 | `viewport-fit=cover` et marges `env(safe-area-inset-…)` sur le HUD, la mini-carte et les écrans |
| F-105 | Une fois installé, le jeu fonctionne sans connexion | 🟡 | 📝 | M8 | |
| F-106 | Le jeu est publié en application Android (Google Play) via Capacitor | ⚪ | 📝 | M9 | 25 $ une fois |
| F-107 | Le jeu est publié en application iPhone (App Store) via Capacitor | ⚪ | 📝 | M9 | Mac + Xcode + 99 $/an |
| F-108 | Une page de confidentialité indique qu'aucune donnée n'est collectée | ⚪ | 📝 | M9 | Exigée par les stores |

## Accessibilité et réglages
| ID | Fonctionnalité | Priorité | Statut | Milestone | Notes |
|---|---|---|---|---|---|
| F-110 | Chaque colis a un symbole (● ▲ ■) en plus de sa couleur, sur la sacoche, la mini-carte et les colonnes de lumière | 🟠 | ✅ | M4 | Aide aux daltoniens, décidée le 9 déc. Colonnes (M3.1), sacoche (M4.1) et mini-carte (M4.3) : formes dessinées par `symboles.js` |
| F-111 | Les boutons tactiles font au moins 48 px et les textes restent lisibles en plein jeu | 🟠 | ✅ | M4 | Fait en M4.1 : pause 48 px, frein 64 px ; textes du HUD de 13 px au moins, avec une ombre. M5.4 (HUD allégé) : pause dessinée en 36 px mais touchable sur 48, ↰ ↱ de 84 × 72 px ; le titre « SCORE » passe à 10 px (le score lui-même, 20 px) |
| F-112 | Les réglages (son, vibrations) sont mémorisés sur le téléphone | 🟡 | 📝 | M8 | |
| F-113 | Des bulles d'aide guident la toute première partie (tourner, esquiver, sacoche) | ⚪ | 📝 | — | Non retenu le 9 déc. ; les règles en 3 lignes suffisent pour l'instant |

---

## Hors périmètre
Écartés pour ne pas y revenir :
- **Comptes, serveur, classement en ligne, multijoueur** : tout reste sur le téléphone.
- **Achats, publicité, paiement** : jeu gratuit.
- **Conduite libre** : remplacée par la conduite sur rails (trop frustrante au doigt).
- **Autres langues** : français seul. Les textes sont tout de même regroupés dans `js/textes.js` pour traduire plus tard sans toucher au reste.
- **Mesure d'audience, notifications, SEO** : sans objet pour ce jeu.
- **Victoire à 5 colis et bonus de temps restant** (dossier initial) : remplacés par le jeu sans plafond jusqu'à minuit.
- **Murs de bâtiments qui bloquent sans pénalité** (dossier initial) : sans objet sur rails.

## Questions ouvertes
- [ ] Paliers des médailles bronze/argent/or : provisoires en M5, recalculés après les premiers tests sur la ville 8 × 8 (M6).
- [ ] Score cumulé qui débloque la Vespa et le vélo cargo, et vitesses exactes.
- [ ] Musique précise (électro, licence libre).
- [ ] Source, auteur et licence des 19 modèles 3D, pour les crédits. Les fichiers ne contiennent aucune information d'auteur : ils ont été réexportés avec Three.js.
- [x] Destination par défaut quand le joueur n'a rien touché sur la mini-carte → l'adresse la plus proche (9 déc.).
- [x] Toucher un plot de chantier → même pénalité qu'un véhicule, -5 s (9 déc.).
- [x] Passer devant un dépôt avec une sacoche à moitié pleine → elle se complète jusqu'à 3 colis (9 déc.).
- [ ] Combo : x2 dès la 2e livraison enchaînée et x3 dès la 3e, ou x3 plafond après plus de livraisons ?
