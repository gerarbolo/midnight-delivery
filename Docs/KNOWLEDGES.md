# Base de connaissances — bugs rencontrés

Dernière mise à jour : 2026-12-10

À consulter **avant** de chercher la cause d'un bug : il est peut-être déjà connu.
Chaque entrée : symptômes (ce qu'on voit, message exact), causes (le pourquoi, et la fausse piste), remèdes (ce qui a été fait, où).

## Index
| ID | Titre | Module | Date |
|---|---|---|---|
| K-001 | Le compteur d'images/s n'affiche jamais moins de 10 | `main.js` | 2026-12-10 |
| K-002 | Les modèles chargés arrivent dans un ordre qui change à chaque fois | `chargement.js` | 2026-12-10 |
| K-003 | Une capture de test montre l'ancienne version d'un fichier | vérifications | 2026-12-10 |
| K-004 | L'heure du jeu passe à la minute suivante une image trop tard | `chrono.js` | 2026-12-10 |
| K-005 | Deux voitures s'attendent l'une l'autre à un carrefour, pour toujours | `trafic.js` | 2026-12-10 |
| K-006 | Une voiture percute le scooter par derrière à la sortie d'un carrefour | `trafic.js` | 2026-12-10 |
| K-007 | Un essai en plusieurs étapes reste bloqué dans Chrome sans fenêtre | vérifications | 2026-12-10 |
| K-008 | Un bouton du HUD ignore sa classe : pas de bord jaune, et il répond au doigt alors qu'il est effacé | `css/style.css` | 2026-12-10 |
| K-009 | La barre de temps clignote en cyan au lieu de rose à la dernière minute | `css/style.css` | 2026-12-10 |
| K-010 | Au bord de la ville, ↰ ou ↱ ne change plus de voie | `css/style.css` | 2026-12-10 |

---

### K-001 — Le compteur d'images/s n'affiche jamais moins de 10
**Date** : 2026-12-10 · **Module** : `js/main.js` (`mettreAJourInfos`) · **Mots-clés** : images/s, FPS, compteur, delta, deltaMax, téléphone lent

**Symptômes**
- Sur un appareil très lent, le panneau affiche 10 images/s alors que l'image saccade nettement plus. Trouvé à l'audit n°01 (BUG-02), sans effet sur les mesures de M1.3 (30 et 60).

**Causes**
- Le compteur additionnait le `delta` du jeu, **plafonné** à `PERF.deltaMax` (0,1 s, piège P-08). Une image de 0,2 s ne comptait que pour 0,1 s : 5 images/s réelles s'affichaient 10.

**Remèdes**
- Le compteur mesure le **temps réel** à partir de l'heure donnée par `requestAnimationFrame` (`maintenant`). Le `delta` plafonné reste réservé à la logique du jeu. Corrigé le 2026-12-10 : Chrome sans carte graphique affiche maintenant 2 à 3 images/s, ce qui est la vérité.
- Même correctif : le `delta` est aussi plafonné à 0 par le bas, car l'heure de la toute première image peut être un peu plus ancienne que le moment du démarrage (BUG-01).

### K-003 — Une capture de test montre l'ancienne version d'un fichier
**Date** : 2026-12-10 · **Module** : vérifications (Chrome sans fenêtre) · **Mots-clés** : cache, capture, headless, user-data-dir, ancienne version, module

**Symptômes**
- En M2.3, après avoir épaissi la ligne cyan dans `config.js`, la nouvelle capture était identique à l'ancienne.

**Causes**
- Chrome était lancé avec un dossier de profil gardé d'une fois sur l'autre (`--user-data-dir`) : il réutilisait les fichiers `.js` de son cache au lieu de les redemander au serveur local. Même famille que le piège P-09 (cache de GitHub Pages).

**Remèdes**
- Pour les captures, ne pas garder de profil (la commande de `CLAUDE.md` n'en donne pas : Chrome en crée un neuf à chaque fois), ou effacer le dossier du profil avant de capturer.

### K-002 — Les modèles chargés arrivent dans un ordre qui change à chaque fois
**Date** : 2026-12-10 · **Module** : `js/chargement.js` (`chargerModeles`) · **Mots-clés** : ordre, Object.keys, Promise.all, graine, hasard, ville différente

**Symptômes**
- Pendant les vérifications de l'audit n°01, la liste des modèles (`Object.keys(modeles)`) n'était pas dans le même ordre d'un chargement à l'autre. Aucun effet sur le jeu aujourd'hui.

**Causes**
- Les 19 fichiers sont demandés en même temps (`Promise.all`) et rangés dans `modeles` **à mesure qu'ils arrivent**, ce qui dépend du réseau.

**Remèdes**
- Ne jamais parcourir `modeles` pour tirer au hasard ni pour décider d'un ordre : partir d'une liste fixe de `config.js` (comme `VILLE.immeubles`). Sinon, la ville tirée avec la graine (ou le trafic) changerait d'une partie à l'autre.
- Pour tester, comparer des listes de modèles **triées**.

### K-004 — L'heure du jeu passe à la minute suivante une image trop tard
**Date** : 2026-12-10 · **Module** : `js/chrono.js` (`heure`) · **Mots-clés** : chrono, heure, arrondi, virgule flottante, Math.floor, 0.1 + 0.2

**Symptômes**
- Au test du chrono (M3.2), après 60 s de jeu à 60 images/s, l'heure affichait 23:29 au lieu de 23:30.

**Causes**
- L'ordinateur range les nombres à virgule en binaire, avec une toute petite erreur (comme `0.1 + 0.2` qui donne `0.30000000000000004`). Additionner 3 600 fois 1/60 s donne 59,9999… s, et `Math.floor` (arrondi vers le bas) tombait sur la minute d'avant.

**Remèdes**
- `heure()` ajoute une marge minuscule (`1e-6` minute, soit 0,06 ms) avant d'arrondir vers le bas. Règle générale : ne jamais comparer ou arrondir vers le bas un nombre obtenu par des additions répétées sans une petite marge.

### K-005 — Deux voitures s'attendent l'une l'autre à un carrefour, pour toujours
**Date** : 2026-12-10 · **Module** : `js/trafic.js` (`placeDevant`, `demanderCarrefour`) · **Mots-clés** : trafic, blocage, interblocage, file, carrefour, réservation

**Symptômes**
- En simulant 10 minutes de trafic (M3.3), une file de voitures restait arrêtée près de 2 minutes devant un carrefour vide.

**Causes**
- Une voiture demande le carrefour quand elle arrive à 12 m de son bord. Dans une file serrée, la **deuxième** voiture y arrivait aussi et pouvait le réserver la première. Elle attendait alors que la voiture de devant avance, et celle de devant attendait le carrefour réservé : chacune attendait l'autre.

**Remèdes**
- Seule la première voiture de la file (sans voiture devant elle dans la rue) peut demander le carrefour.
- Les autres blocages sont évités dès la conception : une voiture n'entre dans un carrefour que s'il reste `TRAFIC.placeSortie` (15 m) libres au début de la rue de sortie, et ce qui est devant elle ne peut qu'avancer : une fois entrée, elle peut toujours en ressortir. Le test (`aucune voiture bloquée plus de 20 s`) est à relancer après toute modification du trafic.

### K-006 — Une voiture percute le scooter par derrière à la sortie d'un carrefour
**Date** : 2026-12-10 · **Module** : `js/trafic.js` (`avancerVoiture`, `placeJusquAuScooter`) · **Mots-clés** : choc, par derrière, virage, carrefour, freiner, injuste

**Symptômes**
- En simulation (M3.4), le joueur freinant au hasard : 1 à 3 chocs « par derrière » en 10 minutes, alors que les voitures freinent derrière le scooter en ligne droite.

**Causes**
- Dans un virage, une voiture ne regardait pas la place devant elle : elle avait vérifié, avant d'entrer, que le carrefour et la rue de sortie étaient libres **de voitures**. Mais le scooter, lui, ne réserve rien : il pouvait être juste devant elle, plus lent.
- Fausse piste : les autres chocs classés « par derrière » étaient des voitures **arrêtées** que le scooter avait heurtées de côté en changeant de voie ; ceux-là sont de vrais chocs, causés par le joueur.

**Remèdes**
- Dans un virage aussi, la voiture règle sa vitesse sur la place jusqu'au scooter (`placeJusquAuScooter`) ; elle peut s'arrêter au milieu du carrefour, puisqu'elle l'a réservé et que le scooter ne s'arrête jamais. Résultat : 0 choc par derrière sur 6 parties de 10 minutes.

---

### K-010 — Au bord de la ville, ↰ ou ↱ ne change plus de voie
**Date** : 2026-12-10 · **Module** : `css/style.css` (boutons ↰ ↱) · **Mots-clés** : pointer-events, inutile, effacé, toucher bref, M5.4

**Symptômes**
- En M5.4, un toucher bref sur ↰ ne faisait rien quand le bouton était effacé (pas de rue à gauche au prochain carrefour) : impossible d'esquiver de ce côté.

**Causes**
- En M5.3, un bouton ne servait qu'à tourner : un côté sans rue ne servait à rien, et `pointer-events: none` le rendait sourd au doigt. En M5.4, le même bouton change aussi de voie : la règle bloquait une action encore utile. Le test de `commandes.js` ne pouvait pas le voir (il appelle les écouteurs directement, sans CSS).

**Remèdes**
- Plus de `pointer-events: none` sur `.inutile` : le bouton est seulement effacé (opacité 40 %). Un appui long y allume le clignotant, mais le scooter ira tout droit (`choisirSortie`). Quand un bouton gagne une action, relire les règles qui le désactivent. (Plus tard en M5.4, ↰ ↱ ne servent plus qu'à tourner : `pointer-events: none` est revenu sur `.inutile`. Même leçon dans l'autre sens.) Vérifier dans Chrome par un vrai toucher (`Input.dispatchTouchEvent`).

### K-009 — La barre de temps clignote en cyan au lieu de rose à la dernière minute
**Date** : 2026-12-10 · **Module** : `css/style.css` · **Mots-clés** : @keyframes, animation, nom en double, clignoter

**Symptômes**
- Trouvé à la relecture en M5.4 (avant d'être vu à l'écran) : la barre de temps de 23:59 aurait clignoté aux couleurs du clignotant allumé (cyan et nuit) au lieu du rose.

**Causes**
- Deux `@keyframes` portaient le même nom, `clignoter` : un pour la barre de temps, un pour le clignotant allumé. En CSS, le **dernier** défini remplace le premier pour toutes les animations de ce nom, sans message d'erreur.

**Remèdes**
- Renommer celui du bouton en `clignotant-allume`, avec un commentaire. Avant d'ajouter un `@keyframes`, chercher son nom dans `style.css`.

### K-008 — Un bouton du HUD ignore sa classe : pas de bord jaune, et il répond au doigt alors qu'il est effacé
**Date** : 2026-12-10 · **Module** : `css/style.css` (clignotants ↰ ↱) · **Mots-clés** : CSS, spécificité, priorité, pointer-events, border, #hud button

**Symptômes**
- En M5.3, le clignotant conseillé n'était pas cerclé de jaune, et un clignotant effacé (opacité 25 %) s'allumait quand même au clic. L'opacité et le clignotement, eux, marchaient.

**Causes**
- Quand deux règles CSS donnent une valeur à la même propriété, la plus **précise** gagne : un `#id` compte plus que n'importe quel nombre de `.classe`. La règle générale `#hud button { border: none; color: …; pointer-events: auto }` (un id + une balise) l'emportait sur `.clignotant.conseille` et `.clignotant.inutile` (deux classes) pour `border`, `color` et `pointer-events`. L'opacité et l'animation passaient, car `#hud button` ne les donne pas.

**Remèdes**
- Faire commencer les règles des boutons du HUD par `#hud` (`#hud .clignotant.inutile`), pour qu'elles soient plus précises que `#hud button`. Vérifier dans Chrome par un vrai clic (et pas seulement en lisant les classes).

### K-007 — Un essai en plusieurs étapes reste bloqué dans Chrome sans fenêtre
**Date** : 2026-12-10 · **Module** : vérifications (Chrome sans fenêtre) · **Mots-clés** : headless, virtual-time-budget, requestAnimationFrame, temps virtuel, parcours, CDP

**Symptômes**
- En M5.1, le parcours accueil → partie → pause → reprise → minuit, lancé avec `--virtual-time-budget`, s'arrêtait au hasard (l'heure du jeu ne bougeait plus après « Reprendre », ou la pause n'arrivait jamais). Aucune erreur affichée.

**Causes**
- Avec `--virtual-time-budget`, Chrome fait avancer une horloge **virtuelle** : les minuteries (`setTimeout`) du script d'essai avancent vite, mais les images (`requestAnimationFrame`) du jeu arrivent rarement et irrégulièrement (≈ 1 par seconde avec le rendu logiciel). Le script d'essai attendait des images qui ne venaient pas. Ce n'était pas un bug du jeu.

**Remèdes**
- Pour un essai en plusieurs étapes, lancer Chrome sans fenêtre **en temps réel**, avec `--remote-debugging-port`, et le piloter depuis Node par le protocole de débogage (DevTools Protocol : ouvrir la page, lire une expression, prendre une capture, simuler un téléphone en portrait). Une capture simple garde `--virtual-time-budget`.
- Raccourcir la partie par l'adresse (`?PARTIE.duree=8`) plutôt que d'accélérer le temps.

## Pièges connus d'avance (pas encore rencontrés dans ce projet)
Problèmes classiques de ce type de projet (Three.js, navigateur mobile, PWA). Ils ne sont pas encore arrivés ici. Quand l'un d'eux se produit, le transformer en entrée `K-xxx` avec la date et l'endroit du correctif.

### P-01 — Page blanche en ouvrant `index.html` en double-clic
**Mots-clés** : CORS, file://, module, import, page blanche
- **Symptômes** : rien ne s'affiche ; dans la console : `Access to script at 'file:///…/main.js' from origin 'null' has been blocked by CORS policy`.
- **Causes** : les modules JavaScript et le chargement des `.glb` sont interdits depuis un fichier local.
- **Remèdes** : toujours passer par un serveur local (Live Server, `npx serve .`, `python3 -m http.server`). Voir ARCHITECTURE.md › Configuration.

### P-02 — Un modèle ne se charge pas (404)
**Mots-clés** : glb, 404, espace, parenthèse, nom de fichier, majuscules
- **Symptômes** : erreur 404 sur `Building%205%20(corner).glb`, ou ça marche sur Mac mais pas sur GitHub Pages.
- **Causes** : espaces et parenthèses dans les noms ; GitHub Pages respecte les majuscules (`Car 2.glb` ≠ `car 2.glb`), le Mac non.
- **Remèdes** : renommer les modèles en minuscules sans espace (`cafe-angle.glb`), voir ARCHITECTURE.md › Correspondance des modèles.

### P-03 — Le jeu rame sur téléphone alors qu'il est fluide sur ordinateur
**Mots-clés** : lent, fps, draw calls, saccades, chauffe
- **Symptômes** : moins de 30 images/s sur téléphone ; le téléphone chauffe.
- **Causes** : trop d'objets dessinés séparément (un immeuble brut = ~35 objets, la ville en contient des centaines) ; écran haute densité rendu en pleine résolution.
- **Remèdes** : fusion des modèles + immeubles instanciés (`chargement.js`, `ville.js`), densité de pixels plafonnée, brouillard + distance de vue réduite. Mesurer avec `renderer.info.render.calls`.

### P-04 — La page défile ou zoome quand on glisse le doigt
**Mots-clés** : tactile, scroll, zoom, double tap, swipe
- **Symptômes** : la page bouge, rebondit ou zoome pendant le jeu ; le glissement est parfois ignoré.
- **Causes** : comportement par défaut du navigateur au toucher.
- **Remèdes** : `touch-action: none` sur le jeu, `preventDefault()` dans des écouteurs `{ passive: false }`, `user-scalable=no` dans la balise viewport. Safari sur iPhone ignore `user-scalable=no` pour le pincement : bloquer aussi l'événement `gesturestart` (fait dans `commandes.js`, M2.2).

### P-05 — Aucun son sur iPhone
**Mots-clés** : audio, Safari, iOS, AudioContext, suspended, muet
- **Symptômes** : pas de son, ou `AudioContext` à l'état `suspended`.
- **Causes** : les navigateurs interdisent le son avant un geste de l'utilisateur ; sur iPhone, le bouton silencieux coupe aussi le son des pages web.
- **Remèdes** : démarrer ou reprendre l'audio dans le clic sur « Jouer ».

### P-06 — Les vibrations ne marchent pas sur iPhone
**Mots-clés** : vibrate, vibration, haptique, iOS, Safari
- **Symptômes** : `navigator.vibrate` vaut `undefined` sur iPhone.
- **Causes** : Safari ne propose pas l'API de vibration.
- **Remèdes** : tester son existence avant de l'appeler ; sur iPhone, vibrations seulement dans l'application Capacitor (`@capacitor/haptics`, M9). Voir F-084.

### P-07 — Le bas de l'interface est caché sur téléphone
**Mots-clés** : 100vh, barre d'adresse, encoche, safe-area
- **Symptômes** : boutons du bas coupés ou sous l'encoche.
- **Causes** : `100vh` inclut la barre du navigateur ; l'encoche mange un côté en paysage.
- **Remèdes** : `100dvh`, `viewport-fit=cover` et marges `env(safe-area-inset-*)`.

### P-08 — Le scooter fait un bond après une pause ou un changement d'appli
**Mots-clés** : delta, saut, téléportation, requestAnimationFrame, pause
- **Symptômes** : en revenant dans le jeu, le scooter et le chrono font un saut.
- **Causes** : le temps écoulé entre deux images est énorme après une mise en veille.
- **Remèdes** : plafonner `delta` (ex. 0,1 s) et mettre la partie en pause sur l'événement `visibilitychange` (F-075).

### P-09 — L'ancienne version du jeu reste affichée après une mise à jour
**Mots-clés** : cache, service worker, PWA, mise à jour, ancienne version
- **Symptômes** : le téléphone montre toujours l'ancienne version malgré l'envoi sur GitHub Pages.
- **Causes** : le service worker sert les fichiers en cache.
- **Remèdes** : changer le numéro de version du cache dans `sw.js` à chaque publication ; pendant le développement, pas de service worker (il n'arrive qu'en M8).

### P-10 — Des pièces s'allument alors qu'elles ne devraient pas
**Mots-clés** : light, emissive, fenêtres, phares, nom des pièces
- **Symptômes** : un mur de briques ou des feuilles brillent la nuit.
- **Causes** : des noms comme `body_brick_red_light` ou `foliage-leaf-green-light` contiennent « light » au sens de *couleur claire*.
- **Remèdes** : reconnaître les pièces lumineuses par le **début** du nom (`windows`, `headlamp`, `tail`…), voir DESIGN.md › Pièces lumineuses.

### P-11 — Une pièce lumineuse reste éteinte (« introuvable » dans la console)
**Mots-clés** : lumières, nom de pièce, point, sanitize, introuvable, config
- **Symptômes** : dans la console : `Modèle « vespa » : pièce lumineuse « scooter.headlight.lens » introuvable (voir CONFIG.MODELES)` ; le phare reste éteint.
- **Causes** : le nom écrit dans `config.js` n'est pas exactement celui que voit Three.js. Le chargeur de Three.js **retire les points, deux-points, crochets et barres obliques** des noms et remplace les espaces par `_`. Fausse piste : le fichier `.glb` contient bien `scooter.headlight.lens`.
- **Remèdes** : écrire le nom sans ces caractères (`scooterheadlightlens`). Pour connaître le nom exact d'une pièce : `console.log` de `piece.name` dans `preparerModele()` (`js/chargement.js`).

### P-12 — Le téléphone rame dès que la ville a ses immeubles
**Mots-clés** : InstancedMesh, frustumCulled, triangles, performance, brouillard
- **Symptômes** : le compteur affiche plus de 2 millions de triangles au niveau de la rue ; les images/s chutent.
- **Causes** : un `InstancedMesh` est trié par Three.js **en bloc** : si un seul exemplaire est visible, tous les exemplaires sont dessinés, même ceux cachés derrière la caméra ou dans le brouillard.
- **Remèdes** : `batiments.js` fait le tri lui-même à chaque image (`trierVisibles`) : il ne recopie que les exemplaires devant la caméra et à moins de `BROUILLARD.fin`, et règle `count`. Les `InstancedMesh` ont `frustumCulled = false`. Seule la vue de dessus (débogage) dessine toute la ville.

### P-13 — Au loin, les taches de lumière des réverbères deviennent des taches bleues
**Mots-clés** : brouillard, fog, blending additif, AdditiveBlending, onBeforeCompile, customProgramCacheKey
- **Symptômes** : dans le brouillard, des disques bleu nuit plus clairs que la route apparaissent au loin.
- **Causes** : le brouillard remplace la couleur d'un objet par la couleur du brouillard. Pour une lumière qui **s'ajoute** à l'image, cela ajoute du bleu nuit au lieu de ne rien ajouter.
- **Remèdes** : `reglerBrouillard(materiau, { versNoir: true })` (`js/scene.js`) : le brouillard pousse la tache vers le noir, qui n'ajoute rien. Si l'on écrit une autre retouche de ce genre, lui donner une `customProgramCacheKey` différente : sinon Three.js peut réutiliser le même programme pour deux réglages différents.

---

<!-- Gabarit d'une entrée :

### K-001 — <titre court et cherchable>
**Date** : AAAA-MM-JJ · **Module** : … · **Mots-clés** : …

**Symptômes**
- …

**Causes**
- …

**Remèdes**
- …
-->
