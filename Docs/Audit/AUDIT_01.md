# Audit de code n°01

- **Date** : 2026-12-10
- **Milestone** : M1 — La ville de nuit, avec M0 — Fondations, dont l'audit avait été reporté (voir Docs/MILESTONES.md)
- **Périmètre** : `index.html`, `css/style.css`, `js/main.js`, `js/scene.js`, `js/config.js`, `js/textes.js`, `js/chargement.js`, `js/ville.js`, `js/batiments.js`, `js/reverberes.js`, `js/debogage.js`. Exclus : `lib/three/` (Three.js r180, bibliothèque externe), `assets/`, `Docs/`.
- **Audit précédent** : premier audit

> Rapport en lecture seule : aucun fichier de code n'a été modifié pendant cet audit.

## Synthèse

| Catégorie | 🔴 Critique | 🟠 Important | 🟡 Mineur |
|---|---|---|---|
| Bugs | 0 | 0 | 6 |
| Code mort | 0 | 0 | 3 |
| Code dupliqué | 0 | 0 | 1 |
| Commentaires | 0 | 0 | 3 |
| Clarté | 0 | 0 | 3 |
| Taille | 0 | 2 | 1 |
| Factorisation | 0 | 0 | 1 |
| **Total** | **0** | **2** | **18** |

**État général** : le code est en bonne santé pour la fin de M1. Les fichiers sont petits (le plus long fait 283 lignes) et chacun a une seule responsabilité. Ils sont bien commentés en français, et presque tous les réglages passent par `config.js`. Aucun bloc n'est copié-collé et aucun bug avéré n'a d'effet visible aujourd'hui. Les constats sont surtout des **fragilités qui comptent pour la suite**. Il faut traiter en priorité celles qui toucheront la conduite et le chrono en M2 et M3 : le temps entre deux images qui peut être négatif (BUG-01), et les fautes de frappe dans `config.js` qui passent en silence (BUG-03, BUG-04, BUG-05). Viennent ensuite le petit doublon de parcours des pâtés (DUP-01), utile avant que `joueur.js` ne parcoure le graphe, et 3 commentaires devenus faux.

## Mesures

| Indicateur | Valeur | Audit précédent |
|---|---|---|
| Fichiers source | 11 (9 JavaScript, 1 CSS, 1 HTML) | — |
| Lignes (avec commentaires et lignes vides) | 1 465 | — |
| Fichiers > 1000 lignes | 0 | — |
| Fonctions > 50 lignes | 2 | — |
| Fonctions > 100 lignes | 0 | — |
| Blocs dupliqués (script) | 0 | — |

Mesures faites avec `measure.py` et `duplicates.py`. Les doublons ont été recherchés sur une copie du code du jeu seul, car Three.js en contient beaucoup qui ne nous concernent pas.

### Fichiers les plus longs
| Fichier | Lignes | Taux de commentaires |
|---|---|---|
| `js/batiments.js` | 283 | 36 % |
| `js/ville.js` | 251 | 41 % |
| `js/config.js` | 215 | 22 % |
| `js/chargement.js` | 206 | 36 % |
| `js/reverberes.js` | 128 | 32 % |
| `js/debogage.js` | 88 | 41 % |
| `js/scene.js` | 83 | 67 % |
| `js/main.js` | 80 | 21 % |

Les taux « élevés » de `scene.js`, `ville.js` et `debogage.js` ne sont pas un excès. Ce sont des explications du *pourquoi* (repère, brouillard, shader), utiles pour un débutant, et pas des paraphrases du code.

## Suivi de l'audit précédent
Premier audit : rien à suivre.

## Constats

### 1. Bugs

#### BUG-01 🟡 Le temps écoulé de la première image peut être négatif — probable
- **Où** : `js/main.js:64-67`
- **Problème** : `tempsPrecedent` est pris avec `performance.now()` avant la première image, mais l'heure donnée par `requestAnimationFrame` est celle du **début** de l'image, qui peut être un peu plus ancienne. Le premier `delta` peut alors être légèrement négatif (quelques millisecondes). Aujourd'hui, la caméra de la vue « rue » recule d'un cheveu, sans conséquence visible. En M3, un `delta` négatif **ajouterait du temps** au chrono.
- **Recommandation** : plafonner aussi par le bas : `Math.max(0, Math.min(…, CONFIG.PERF.deltaMax))`, avec un commentaire qui explique pourquoi.

#### BUG-02 🟡 Le compteur d'images/s ne descend jamais sous 10 — avéré
- **Où** : `js/main.js:31-37`
- **Problème** : le compteur additionne le `delta` **plafonné** à 0,1 s. Si le téléphone ne fait que 5 images par seconde (0,2 s chacune), chaque image ne compte que pour 0,1 s et le panneau affiche **10 images/s** au lieu de 5. Les mesures de M1.3 (30 et 60) ne sont pas touchées, mais un téléphone très lent paraîtrait moins lent qu'il ne l'est.
- **Recommandation** : compter le temps réel pour le panneau, par exemple en passant `maintenant` à `mettreAJourInfos` et en mesurant l'écart réel depuis le dernier affichage. Le `delta` plafonné reste réservé au jeu.

#### BUG-03 🟡 Une faute de frappe dans `masquer` passe en silence — probable
- **Où** : `js/chargement.js:87`
- **Problème** : les noms de pièces lumineuses introuvables déclenchent un avertissement (ligne 105), mais pas ceux de `masquer`. Une faute dans l'un des 7 noms du canal du palais vénitien (`config.js`) laisserait le canal en place, sans aucun message. C'est le même piège que P-11.
- **Recommandation** : noter les pièces masquées réellement trouvées et avertir pour les autres, sur le modèle de la boucle des lignes 105 à 109.

#### BUG-04 🟡 Une sorte de lumière inconnue devient blanche en silence — probable
- **Où** : `js/chargement.js:149`
- **Problème** : `new THREE.Color(CONFIG.COULEURS[sorte])` avec une sorte mal écrite dans `config.js` (par exemple `fenêtre` avec un accent, ou `feuxArriere`) donne `undefined`, que Three.js transforme en **blanc**, sans erreur.
- **Recommandation** : si `CONFIG.COULEURS[sorte]` n'existe pas (et que ce n'est pas `gyrophare`), afficher un avertissement qui nomme le modèle et la sorte.

#### BUG-05 🟡 Les immeubles peuvent se chevaucher si les rues raccourcissent — probable
- **Où** : `js/batiments.js:96-101`
- **Problème** : `placerPate` suppose que le bâtiment d'angle tient dans sa rangée (`longueur - largeur du coin` ≥ 0). C'est vrai avec des rues de 50 m. Mais `longueurRue` est marquée « provisoire » et pourra être réglée en M2.4 : à 40 m, des immeubles se traverseraient sans aucun message (on l'a vérifié en M1.2).
- **Recommandation** : si la place restante est négative, avertir dans la console (« rues trop courtes pour les immeubles ») et, au choix, mettre un café d'angle, plus petit, à la place du coin.

#### BUG-06 🟡 L'erreur d'origine d'un modèle qui ne charge pas est perdue — probable
- **Où** : `js/chargement.js:45-49`
- **Problème** : le `catch` remplace l'erreur par « Impossible de charger … » sans garder la cause. Un fichier absent (404) et un fichier abîmé donnent le même message, ce qui rend la recherche plus longue (pièges P-01 et P-02).
- **Recommandation** : `throw new Error(TEXTES.chargement.erreur(reglage.fichier), { cause: erreur })` et `console.error(erreur)` juste avant.

### 2. Code mort

#### MORT-01 🟡 Position de départ de la caméra héritée du cube de M0.1
- **Où** : `js/scene.js:35-36`
- **Problème** : `camera.position.set(0, 2, 5)` et `lookAt(0, 0.5, 0)` visaient le cube de M0.1. La caméra est replacée à chaque image par `debogage.js`, donc ces lignes et leur commentaire (« 5 m en arrière ») ne servent plus à rien.
- **Recommandation** : les supprimer en M2.1, quand la caméra 3e personne sera écrite (elle donnera sa vraie position de départ).

#### MORT-02 🟡 Le nombre de triangles d'un modèle n'est jamais lu
- **Où** : `js/chargement.js:130-138`
- **Problème** : `triangles` est calculé pour chaque modèle et renvoyé, mais rien ne le lit, pas même l'ancienne vitrine. Le panneau d'infos prend ses chiffres dans `renderer.info`.
- **Recommandation** : supprimer le calcul et la propriété, et mettre à jour la ligne de `ARCHITECTURE.md` qui la cite.

#### MORT-03 🟡 Éléments prêts pour les étapes suivantes, pas encore utilisés
- **Où** : `js/chargement.js:63` (`creerObjet`), `js/batiments.js:39` (`placements` renvoyé), `js/ville.js:86-87, 107` (`voisins`, `rues`, `longueur` du graphe), `js/textes.js:7` (`titre`), `js/config.js` (`PARTIE`, `TRAFIC`, `SCORE`, `JOUEUR.dureeChangementVoie`, `JOUEUR.vitesseFrein`, couleurs `joueur`, `colis`, `danger`)
- **Problème** : rien ne les utilise encore. Ce n'est pas du code oublié : c'est l'interface prévue pour M2 (graphe, scooter), M3 (adresses, chrono, score) et M5 (titre de l'écran d'accueil), documentée dans ARCHITECTURE.md.
- **Recommandation** : les garder. Vérifier à l'audit de M5 qu'ils sont tous utilisés, et supprimer ceux qui ne le sont pas.

### 3. Code dupliqué

#### DUP-01 🟡 Parcours des pâtés et formule `j * n + i` répétés
- **Où** : `js/ville.js:160-166` et `js/batiments.js:60-64` (même double boucle sur les pâtés, même calcul de leurs bords) ; la formule `noeuds[j * n + i]` revient aussi dans `js/ville.js:81, 101`, `js/batiments.js:62-63` et `js/debogage.js:55`.
- **Problème** : deux fichiers savent chacun comment les pâtés sont numérotés et bordés. `joueur.js` (M2) et `missions.js` (M3) vont parcourir le graphe à leur tour : la formule se répéterait encore.
- **Recommandation** : dans `ville.js`, deux petites fonctions exportées :
  - `noeudEn(ville, i, j)` : le carrefour de la colonne `i` et de la ligne `j` ;
  - `listerPates(ville)` : la liste des pâtés `{ i, j, x0, x1, z0, z1 }`, bords au ras des routes.
  `creerTrottoirs` et `placerBatiments` les utilisent ; `batiments.js` ajoute seulement son retrait de trottoir.

### 4. Commentaires

#### COM-01 🟡 Renvoi vers une section qui n'existe pas
- **Où** : `js/config.js:74`
- **Problème** : « Couleurs des pièces lumineuses des modèles (voir LUMIERES plus bas) » : il n'y a pas de section `LUMIERES`. Les pièces sont listées dans `MODELES`, champ `lumieres`.
- **Recommandation** : « (voir `lumieres` dans MODELES plus bas) ».

#### COM-02 🟡 En-tête de `ville.js` périmé
- **Où** : `js/ville.js:13`
- **Problème** : « M1.1 : graphe, routes, trottoirs, marquages. Bâtiments en M1.2. » laisse croire que les bâtiments viendront dans ce fichier. Ils sont dans `batiments.js`, et les réverbères dans `reverberes.js`.
- **Recommandation** : remplacer par « Les bâtiments sont dans batiments.js, les réverbères dans reverberes.js. »

#### COM-03 🟡 Description du panneau d'infos périmée
- **Où** : `index.html:32`
- **Problème** : « (M0.1) : version de Three.js et images par seconde ». Le panneau affiche aussi les dessins, les triangles et la vue en cours.
- **Recommandation** : « Panneau de contrôle provisoire : version, images/s, dessins, triangles, vue affichée (à masquer pour le rendu, M5). »

### 5. Clarté

#### CLA-01 🟡 `return` utilisé comme « passer au suivant » dans un `forEach`
- **Où** : `js/batiments.js:269-274`
- **Problème** : dans `spheres.forEach(…)`, `return` ne quitte pas la fonction `trierVisibles` : il passe seulement à l'exemplaire suivant. C'est un piège de lecture classique pour un débutant.
- **Recommandation** : une boucle `for (let k = 0; k < spheres.length; k++)` avec `continue`, qui dit exactement ce qu'elle fait.

#### CLA-02 🟡 Ligne trop dense pour le choix des coins
- **Où** : `js/batiments.js:94`
- **Problème** : un `map` avec un ternaire et un appel de fonction, sur environ 140 caractères. Il faut la lire trois fois pour comprendre « un café une fois sur quatre, sinon un immeuble au hasard ».
- **Recommandation** : une petite fonction `tirerCoin(hasard)` avec un `if`, appelée dans le `map`.

#### CLA-03 🟡 Calcul « mulberry32 » illisible
- **Où** : `js/batiments.js:182-191`
- **Problème** : décalages de bits et `Math.imul` : impossible à comprendre ligne à ligne. C'est un algorithme connu et le commentaire le nomme, ce qui est la bonne approche, mais rien ne dit de ne pas y toucher.
- **Recommandation** : compléter le commentaire : « algorithme public recopié tel quel : ne pas le modifier ; seule la graine change la ville ». Le sortir dans un petit `hasard.js` quand `missions.js` (M3) aura besoin de tirer des adresses.

### 6. Taille des fichiers et fonctions

#### TAI-01 🟠 `preparerModele` — 64 lignes
- **Où** : `js/chargement.js:77-140`
- **Problème** : la fonction fait trois choses à la suite, que l'en-tête du fichier décrit déjà comme trois étapes.
- **Découpage proposé** :
  - `trierPieces(racine, reglage)` : parcourt les pièces, colore leurs sommets et les range en corps ou lumières (lignes 85-102), puis signale les lumières introuvables ;
  - `poserAuSol(geometries, echelle)` : boîte englobante, centrage, mise au sol, échelle (lignes 116-128) ;
  - `preparerModele` ne fait plus qu'enchaîner les deux et fusionner.

#### TAI-02 🟠 `creerVuesDebogage` — 60 lignes
- **Où** : `js/debogage.js:29-88`
- **Problème** : un peu plus de 50 lignes. Le fichier est provisoire et doit disparaître en M2.1. Attention : son écouteur `pointerdown` (ligne 72) change de vue à **chaque** toucher. Il entrerait en conflit avec les glissements de doigt de `commandes.js` (M2.2).
- **Recommandation** : aucun découpage. Supprimer le fichier (ou au moins cet écouteur) au plus tard en M2.2. Si on veut garder la vue de dessus pour le débogage, la garder seulement sur la touche V.

#### TAI-03 🟡 `ajouterRectangle` prend 7 paramètres
- **Où** : `js/ville.js:245`
- **Problème** : `(positions, couleurs, x0, x1, z0, z1, couleur)` : facile d'inverser `x1` et `z0` sans s'en apercevoir.
- **Recommandation** : regrouper les bords dans un objet : `ajouterRectangle(positions, couleurs, { x0, x1, z0, z1 }, couleur)`.

### 7. Factorisation et simplification

#### FAC-01 🟡 « Corps + lumières qui partagent leurs positions » écrit deux fois
- **Où** : `js/batiments.js:231-239`, `js/reverberes.js:26-28`
- **Problème** : créer deux `InstancedMesh` qui partagent la même `instanceMatrix` est fait à la main à deux endroits. Le trafic (M3.3 : voitures avec phares) en aura besoin une troisième fois.
- **Recommandation** : rien maintenant (deux usages courts restent lisibles). En M3.3, créer dans `chargement.js` une fonction `creerExemplaires(modele, nombre)` qui renvoie `{ corps, lumieres }` déjà liés, et l'utiliser dans `batiments.js` et `trafic.js`.

## Plan de nettoyage

| Lot | Contenu | Constats | Effort | Risque | Quand |
|---|---|---|---|---|---|
| 1 | Corrections de bugs | BUG-01 à BUG-06 | S | Faible | Avant M2 (BUG-01 avant le chrono de M3 au plus tard) |
| 2 | Suppression du code mort | MORT-02 (MORT-01 en M2.1, MORT-03 à l'audit de M5) | S | Faible | Avant M2 |
| 3 | Factorisation des doublons | DUP-01 (FAC-01 en M3.3) | S | Faible | Avant M2 : `joueur.js` en profitera |
| 4 | Découpage des fonctions | TAI-01, TAI-03 (TAI-02 : suppression en M2) | S | Faible | Avant M2 ou pendant |
| 5 | Clarté et commentaires | COM-01 à COM-03, CLA-01 à CLA-03 | S | Très faible | Avant M2 |

Tous les lots sont petits (environ une heure en tout). Ils peuvent être faits avant M2 sans compromettre le planning, puisqu'on a un jour d'avance.

### Lot 1 — Corrections de bugs
- **Étapes** : plafonner `delta` à 0 (BUG-01) ; compteur d'images/s sur le temps réel (BUG-02) ; avertissements pour `masquer` (BUG-03), pour une sorte de lumière inconnue (BUG-04) et pour des rues trop courtes (BUG-05) ; garder la cause de l'erreur de chargement (BUG-06).
- **Fichiers touchés** : `js/main.js`, `js/chargement.js`, `js/batiments.js`
- **Vérification après coup** : la page s'ouvre sans erreur ni avertissement dans la console ; mettre volontairement une faute dans un nom de `masquer`, puis une sorte `feuxArriere`, et voir les deux avertissements, puis remettre ; passer `longueurRue` à 40 et voir l'avertissement, puis remettre 50 ; panneau d'infos toujours à 22 dessins en vue « rue ».

### Lot 2 — Suppression du code mort
- **Étapes** : retirer `triangles` de `preparerModele` et de son résultat ; mettre à jour la ligne correspondante dans ARCHITECTURE.md.
- **Fichiers touchés** : `js/chargement.js`, `Docs/ARCHITECTURE.md`
- **Vérification après coup** : recherche de `triangles` dans `js/` (il ne doit rester que le panneau d'infos et le commentaire des pièces en miroir) ; la page s'affiche comme avant.

### Lot 3 — Factorisation des doublons
- **Étapes** : ajouter `noeudEn` et `listerPates` dans `ville.js` ; les utiliser dans `creerGraphe`, `creerTrottoirs`, `placerBatiments` et `debogage.js` ; documenter les deux fonctions dans ARCHITECTURE.md.
- **Fichiers touchés** : `js/ville.js`, `js/batiments.js`, `js/debogage.js`, `Docs/ARCHITECTURE.md`
- **Vérification après coup** : la liste des 462 placements est **identique** avant et après (comparaison automatique comme en M1.2) ; vue de dessus identique à l'œil.

### Lot 4 — Découpage des fonctions
- **Étapes** : découper `preparerModele` en `trierPieces` et `poserAuSol` (TAI-01) ; passer les bords de `ajouterRectangle` en objet (TAI-03).
- **Fichiers touchés** : `js/chargement.js`, `js/ville.js`
- **Vérification après coup** : `measure.py` ne signale plus que `creerVuesDebogage` ; mêmes dessins et triangles qu'avant ; marquages identiques en vue de dessus ; fenêtres et phares toujours allumés.

### Lot 5 — Clarté et commentaires
- **Étapes** : corriger les 3 commentaires (COM-01 à COM-03) ; boucle `for` avec `continue` dans `trierVisibles` (CLA-01) ; fonction `tirerCoin` (CLA-02) ; compléter le commentaire de `creerHasard` (CLA-03).
- **Fichiers touchés** : `js/config.js`, `js/ville.js`, `index.html`, `js/batiments.js`
- **Vérification après coup** : placements identiques (même comparaison que le lot 3 : `tirerCoin` doit tirer les nombres dans le même ordre) ; vue « rue » identique.

## Application du plan (2026-12-10)
Les 5 lots ont été appliqués le jour même, à la demande du développeur. Après chaque lot, la liste des 462 placements, le graphe, les géométries des rues et les 19 modèles préparés ont été comparés à une référence enregistrée avant les changements : tout est identique. Vue « rue » : toujours 22 dessins et 168 182 triangles, sans erreur.

| Constats | État |
|---|---|
| BUG-01 à BUG-06, MORT-02, DUP-01, TAI-01, TAI-03, COM-01 à COM-03, CLA-01 à CLA-03 | ✅ Corrigés |
| MORT-01, TAI-02 | ✅ Traités en M2.1 : position de départ de la caméra retirée de `scene.js` ; `debogage.js` réduit à la vue de dessus (`creerVueDessus`, 37 lignes) |
| FAC-01 | ✅ Traité en M3.3 : `creerExemplaires` et `garderExemplaires` dans `chargement.js`, utilisés par `batiments.js` et `trafic.js` |
| MORT-03 | ⏳ À revoir à l'audit de M5 |

Notes : la formule `j * n + i` reste dans `creerGraphe`, qui construit le graphe avant que `noeudEn` puisse servir. BUG-02 est consigné dans KNOWLEDGES.md (K-001). Les vérifications ont aussi révélé que les modèles chargés arrivent dans un ordre variable (K-002).

## Points positifs
- **Une responsabilité par fichier**, aucun au-dessus de 300 lignes, aucun bloc copié-collé : la structure prévue dans ARCHITECTURE.md est respectée.
- **Les réglages sont vraiment dans `config.js`**, avec leur unité, et les textes dans `textes.js`. Les seules constantes locales sont celles de l'outil provisoire `debogage.js`, et c'est assumé.
- **Des commentaires qui expliquent le pourquoi** : moulinet des rangées, tri des immeubles visibles, brouillard « vers le noir », pièces en miroir. Ils renvoient aux pièges de KNOWLEDGES.md.
- **La performance est pensée sans sacrifier la lecture** : 22 dessins pour toute la ville, obtenus par des techniques expliquées (instanciation, tri par distance), sans astuce obscure.
- **Les erreurs s'affichent à l'écran** sur téléphone, et les pièces lumineuses introuvables sont signalées : une bonne habitude à étendre (BUG-03, BUG-04).
- **`repereDeRue`** a déjà supprimé un doublon entre marquages et réverbères : c'est le bon réflexe pour DUP-01.
