// =========================================================
// config.js — TOUS les réglages du jeu, rangés par thème.
// C'est le seul fichier à modifier pour équilibrer le jeu.
// Chaque valeur porte son unité en commentaire.
// Les valeurs marquées « provisoire » seront réglées en jouant (M2 à M6).
// =========================================================

export const CONFIG = {

  // --- Partie (F-001, F-002) ---
  PARTIE: {
    duree: 120,             // s réelles : de 23:00 à minuit
    heureDebut: 23 * 60,    // minutes depuis 0:00 (23:00)
    heureFin: 24 * 60,      // minutes depuis 0:00 (minuit)
    delaiRejouer: 1.5,      // s après minuit avant que le bouton Rejouer s'active (un pouce encore
                            //   posé pour freiner ne doit pas effacer le bilan aussitôt)
  },

  // --- Guidage (F-064, F-066) : la flèche au-dessus du scooter et les flèches des voies ---
  GUIDAGE: {
    hauteurFleche: 2.4,     // m au-dessus du sol (le casque du livreur est vers 1,6 m)
    avanceFleche: 1.2,      // m devant le centre du scooter
    longueurFleche: 1.1,    // m de la queue à la pointe
    inclinaison: 0.9,       // radians (~50°) : la flèche se relève vers la caméra, sinon on la verrait par la tranche
    amorti: 0.12,           // s : temps de réaction de la flèche quand la direction conseillée change
    margeDestination: 5,    // m : une autre adresse ne devient la destination que si elle est plus proche d'autant
  },

  // --- Mini-carte (F-063, F-036) : en haut à droite, elle tourne avec le scooter (le haut = devant) ---
  MINICARTE: {
    taille: 140,            // px (pixels CSS) : côté de la carte
    largeurVue: 250,        // m de ville montrés d'un bord à l'autre (la ville en fait 350)
    margeBord: 15,          // px : un colis plus loin que la carte reste collé au bord, à cette distance
                            //   (assez pour que le cercle de la destination ne soit pas coupé)
    rayonSymbole: 7,        // px : taille des symboles ● ▲ ■ ◆ (le rond fait 14 px de large)
    agrandiDestination: 1.4, // la destination du guidage est dessinée 1,4 fois plus grande, cerclée de blanc
    rayonToucher: 24,       // px : un toucher choisit le symbole le plus proche à moins de cette distance
    tailleScooter: 9,       // px : demi-longueur de la flèche du scooter, au centre
  },

  // --- Médailles (F-005) : points à atteindre, du plus petit au plus grand (provisoire :
  //     un robot qui suit le guidage livre ~4 colis par partie ; recalculés en M6) ---
  MEDAILLES: {
    bronze: 200,            // points (2 colis)
    argent: 400,            // points (4 colis)
    or: 600,                // points (6 colis)
  },

  // --- Écrans (F-070 à F-074) ---
  ECRANS: {
    dureeCompteur: 1.2,     // s : le score du résultat monte de 0 à sa valeur (DESIGN.md › Animations)
  },

  // --- HUD (F-060) : la barre de temps change de couleur à l'approche de minuit ---
  HUD: {
    alerteJaune: 10,        // minutes de jeu avant minuit : la barre passe au jaune (23:50)
    alerteRose: 1,          // minutes de jeu avant minuit : rose et clignotante (23:59)
    pasBarre: 0.005,        // part de la barre : on ne la redessine que tous les 0,5 % (pas à chaque image)
  },

  // --- Ville (F-020, F-021) ---
  VILLE: {
    carrefours: 8,          // nombre de carrefours par côté (8 × 8 ; repli : 6 ou 4)
    graine: 2026,           // nombre fixe : la ville est la même à chaque partie
    longueurRue: 50,        // m entre deux centres de carrefours (provisoire ; 40 m était trop court pour les immeubles)
    largeurVoie: 3.5,       // m
    voies: 3,               // gauche = trafic d'en face, milieu = plots, droite = trafic dans le sens
    distanceVerrou: 10,     // m avant le bord du carrefour : la voie à ce moment fixe la direction (F-013)
    hauteurTrottoir: 0.15,  // m : les pâtés de maisons sont des dalles un peu plus hautes que la route
    bordure: 25,            // m : largeur de la bande de trottoir et d'immeubles autour de la ville
    largeurTrottoir: 2.5,   // m entre le bord de la route et les façades
    // Bâtiments (F-020, F-025) : tirés au hasard avec la graine, donc toujours les mêmes
    immeubles: ['immeuble1', 'immeuble2', 'immeuble3', 'immeuble4', 'immeuble5', 'immeuble6'],
    probabiliteCafe: 0.25,  // chance qu'un coin de pâté soit un café d'angle (0 = jamais, 1 = toujours)
    echelleMin: 0.9,        // les immeubles sont agrandis ou rétrécis entre ces deux valeurs
    echelleMax: 1.1,        //   pour remplir chaque côté de pâté sans trou
    // Marquages au sol
    longueurTiret: 3,       // m : tirets entre deux voies
    espaceTiret: 4,         // m entre deux tirets
    largeurLigne: 0.15,     // m : largeur des tirets
    epaisseurVerrou: 0.5,   // m : épaisseur de la ligne de verrou (en travers de la rue)
    epaisseurRepere: 1.2,   // m : épaisseur de la prochaine ligne du joueur, allumée en cyan :
                            //   plus épaisse, pour se voir de loin avec la caméra basse
  },

  // --- Joueur (F-010 à F-018) ---
  JOUEUR: {
    vitesse: 12,            // m/s (≈ 43 km/h, provisoire)
    depart: { i: 0, j: 4, direction: 'nord' }, // carrefour de départ (colonne, ligne) et direction :
                            //   on démarre en passant devant le dépôt ouest, la sacoche se remplit tout de suite
    dureeChangementVoie: 0.18, // s (DESIGN.md › Animations)
    rayonVirage: 7,         // m : rayon des virages, mesuré au milieu de la route. La voie intérieure
                            //   tourne sur 3,5 m de moins, l'extérieure sur 3,5 m de plus (provisoire)
    inclinaisonVirage: 0.2, // radians (≈ 11°) : le scooter penche vers l'intérieur au milieu du virage
    vitesseFrein: 5,        // m/s en freinant (provisoire)
    freinage: 15,           // m/s² : perte de vitesse en freinant (de 12 à 5 m/s en ~0,5 s)
    reprise: 6,             // m/s² : regain de vitesse au lâcher du frein (de 5 à 12 m/s en ~1,2 s)
  },

  // --- Commandes (F-011, F-012) ---
  COMMANDES: {
    seuilGlissement: 30,    // px (pixels CSS) parcourus de côté par le pouce pour changer de voie (provisoire)
  },

  // --- Trafic et chocs (F-040 à F-045) ---
  TRAFIC: {
    modeles: ['voiture1', 'voiture2', 'voiture3', 'voiture4', 'voiture5'], // à tour de rôle
    nombreVoitures: 20,     // voitures créées au départ puis réutilisées, jamais recréées
    vitesse: 8,             // m/s : vitesse moyenne (le scooter roule à 12)
    ecartVitesse: 0.15,     // chaque voiture roule entre 85 % et 115 % de la vitesse moyenne
    acceleration: 4,        // m/s gagnés par seconde au démarrage (le freinage, lui, est immédiat)
    distanceSecurite: 2,    // m laissés devant une voiture : jusqu'à celle de devant, ou jusqu'au carrefour
    tempsSuivi: 1,          // s : une voiture roule à (place libre devant / tempsSuivi), sans dépasser sa vitesse
    distanceDemande: 12,    // m avant le bord d'un carrefour : la voiture demande à y entrer
    placeSortie: 15,        // m libres demandés au début de la rue de sortie pour entrer dans un carrefour
    rayonRecyclage: 130,    // m : une voiture plus loin du joueur est replacée ailleurs, dans le brouillard
    margeBrouillard: 8,     // m : on la replace au moins à BROUILLARD.fin + cette marge du joueur
    distanceDepartMin: 25,  // m : au départ de la partie, aucune voiture plus près du joueur
  },

  // --- Chocs (F-041, F-065) : contre une voiture ou un plot ---
  CHOCS: {
    penalite: 5,            // s retirées au chrono par un choc
    dureeInvincibilite: 1.5, // s pendant lesquelles un nouveau choc ne compte pas ; le scooter clignote
    clignotements: 8,       // par seconde (8 Hz) pendant l'invincibilité
    tolerance: 0.15,        // m : le scooter est un peu plus petit pour les chocs qu'à l'écran
                            //   (un frôlement à quelques centimètres ne compte pas)
    dureeAnnonce: 0.8,      // s : « -5 s » monte et s'efface
  },

  // --- Plots de chantier (F-042) : sur la voie du milieu, au milieu de certaines rues ---
  PLOTS: {
    partRues: 0.2,          // part des rues qui ont un chantier (tirées avec la graine : toujours les mêmes)
    parChantier: 4,         // plots par chantier, alignés au milieu de la rue
    espacement: 2.5,        // m entre deux plots
    hauteur: 0.9,           // m (un vrai plot fait 0,5 à 0,75 m : un peu plus grand pour se voir de loin)
  },

  // --- Score (F-050, F-035, F-052) ---
  SCORE: {
    livraison: 100,         // points par colis livré
    pourboireMax: 50,       // points de pourboire au départ du dépôt (couche 2)
    dureePourboire: 20,     // s pour que le pourboire tombe à 0 (couche 2)
    frole: 10,              // points pour un « Frôlé ! » (couche 2)
    colisMax: 3,            // places dans la sacoche
  },

  // --- Dépôts et adresses (F-030 à F-033) ---
  MISSIONS: {
    rayonPassage: 8,        // m le long de la rue, de part et d'autre du point devant la porte : « passer devant »
    margeCarrefour: 12,     // m : une adresse est à au moins cette distance du centre des carrefours
    distanceMinAdresse: 100, // m à vol d'oiseau entre le scooter et une adresse tirée (pas de livraison trop facile)
  },

  // --- Colonnes de lumière au-dessus des dépôts et des adresses (F-033, DESIGN.md › Colonnes) ---
  COLONNES: {
    rayon: 1.2,             // m
    hauteur: 60,            // m : dépasse les toits (17 m au plus) et le campanile (42 m)
    hauteurSymbole: 24,     // m : le symbole flotte juste au-dessus des toits, visible dès ~60 m de distance
    tailleSymbole: 0.07,    // part de la hauteur de l'écran : le symbole garde la même taille de loin comme de près
    eclat: 0.55,            // de 0 à 1 : force de la lumière ajoutée à l'image
    maxBrouillard: 0.5,     // de 0 à 1 : au loin, le brouillard n'en éteint que la moitié
  },
  // Symbole de chaque couleur de jeu, pour les daltoniens (DESIGN.md › Couleurs de jeu)
  SYMBOLES: {
    depot: 'losange',                       // ◆ cyan
    colis: ['rond', 'triangle', 'carre'],   // ● jaune, ▲ orange, ■ vert-jaune
  },

  // --- Couleurs (voir Docs/DESIGN.md) ---
  COULEURS: {
    brouillard: '#0D1730',  // brouillard bleu nuit (--brouillard), sert aussi de fond à la scène
    sol: '#263449',         // asphalte (--asphalte)
    trottoir: '#3B475C',    // trottoirs et pâtés de maisons (--trottoir, à confirmer)
    marquage: '#8A97AB',    // tirets entre les voies (--marquage)
    verrou: '#8A97AB',      // lignes de verrou, discrètes comme les tirets (--verrou) ; la prochaine
                            //   ligne du joueur s'allume en plus dans sa couleur (--joueur)
    joueur: '#4DE3DC',      // cyan : moi et mes dépôts (--joueur)
    colis: ['#FCD27B', '#FFA552', '#C6E95B'], // jaune ●, orange ▲, vert-jaune ■
    danger: '#F472A6',      // rose : chocs (--danger)
    texte: '#E8EEF6',       // blanc doux (--texte) : le cercle de la destination sur la mini-carte
    rueCarte: '#4A5A75',    // les rues de la mini-carte : l'asphalte, éclairci pour ressortir sur la nuit
    // Couleurs des pièces lumineuses des modèles (voir « lumieres » dans MODELES plus bas) :
    fenetre: '#FFC56B',     // fenêtres allumées, lanternes, réverbères (--lumiere)
    phare: '#FFF1D0',       // phares, blanc chaud
    feuArriere: '#E2384D',  // feux arrière (--feu-arriere)
    plot: '#FF6B1A',        // plots de chantier, orange
    bandePlot: '#F4F1E8',   // bande réfléchissante des plots : elle brille comme une lumière
    soclePlot: '#1C2230',   // socle noir des plots
    poteau: '#2A3242',      // poteaux des réverbères (à confirmer)
    // Livreur (le casque prend la couleur « joueur ») :
    veste: '#2E3A52',       // veste sombre du livreur (--veste)
    pantalon: '#1C2230',    // pantalon, chaussures et gants (--pantalon)
    peau: '#C68B67',        // visage (--peau)
  },

  // --- Réverbères (F-022) : fabriqués dans le code, leur lumière est une tache peinte au sol ---
  REVERBERES: {
    hauteur: 5,             // m
    ecartBord: 0.6,         // m entre le bord de la route et le poteau (sur le trottoir)
    longueurBras: 1.4,      // m : le bras tient la lanterne au-dessus de la route
    rayonLumiere: 6,        // m : rayon de la tache de lumière au sol
    intensite: 0.45,        // force de la tache (0 = invisible, 1 = couleur pleine au centre)
  },

  // --- Caméra 3e personne (F-016) : basse, juste derrière le scooter ---
  CAMERA: {
    distanceDerriere: 4.5,  // m entre le scooter et la caméra
    hauteur: 2.2,           // m au-dessus du sol
    viseeDevant: 8,         // m : la caméra regarde ce point devant le scooter…
    hauteurVisee: 1,        // m : …à cette hauteur
    amorti: 0.13,           // s : temps de réaction dans les virages ; la caméra rattrape 95 %
                            //   de son retard en 3 fois ce temps, soit 0,4 s (DESIGN.md › Animations)
    amortiCote: 0.08,       // s : léger retard sur les côtés, pour voir le scooter glisser d'une voie
                            //   à l'autre (jusqu'à 1,5 m du centre), recentré en 0,4 s (provisoire)
    champDeVision: 60,      // degrés (angle vertical de la caméra)
    procheMin: 0.1,         // m : en dessous, rien n'est dessiné
    loin: 1000,             // m : au-delà, rien n'est dessiné. Assez loin pour voir le campanile
                            //   depuis le bord ; les immeubles, eux, s'arrêtent à la fin du brouillard.
  },

  // --- Brouillard ---
  BROUILLARD: {
    debut: 20,              // m : le brouillard commence à cette distance
    fin: 90,                // m : au-delà, tout est caché ; les immeubles plus loin ne sont pas dessinés.
                            //   90 m : on voit le carrefour suivant (50 m). Repli si le téléphone rame : 75.
    maxCampanile: 0.6,      // part de brouillard au plus sur le campanile, pour qu'il reste visible de partout (F-024)
  },

  // --- Performance ---
  PERF: {
    pixelRatioMax: 1.5,     // densité de pixels maximale (les téléphones montent à 3, trop lourd)
    deltaMax: 0.1,          // s : temps maximal entre deux images, évite les sauts après une pause (piège P-08)
  },

  // --- Modèles 3D (dans assets/modeles/) ---
  // Pour chaque modèle :
  //   fichier  : nom du fichier .glb
  //   echelle  : multiplie la taille (1 = taille d'origine ; les modèles sont déjà en mètres)
  //   masquer  : noms de pièces à retirer complètement
  //   lumieres : pièces qui brillent la nuit, rangées par couleur.
  //              « fenetre », « phare », « feuArriere » prennent la couleur du même nom dans COULEURS ;
  //              « gyrophare » garde la couleur d'origine de la pièce (bleu police, rouge pompiers).
  //              Les noms doivent être EXACTS : Three.js retire les points des noms
  //              (« scooter.headlight.lens » devient « scooterheadlightlens »).
  //              On n'utilise jamais une règle du type « tout ce qui contient light » (piège P-10).
  MODELES: {
    // Véhicules du joueur
    scooter: {
      fichier: 'scooter.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlight'], feuArriere: ['taillight'], fenetre: ['sign-bowls'] },
    },
    vespa: {
      fichier: 'vespa.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['scooterheadlightlens'], feuArriere: ['scootertaillightlens'] },
    },
    veloCargo: {
      fichier: 'velo-cargo.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlight'] },
    },

    // Trafic
    voiture1: { // break vert
      fichier: 'voiture-1.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlamps'], feuArriere: ['tail-lamps'] },
    },
    voiture2: { // voiture ancienne
      fichier: 'voiture-2.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['lenses'], feuArriere: ['tail-lens'] },
    },
    voiture3: { // 4x4 pick-up
      fichier: 'voiture-3.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlamp-lenses', 'spot-lenses', 'light-bar-lens'], feuArriere: ['tail-lenses'] },
    },
    voiture4: { // voiture de mariage
      fichier: 'voiture-4.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlamps-warm-white'] },
    },
    voiture5: { // familiale
      fichier: 'voiture-5.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlamps'], feuArriere: ['tail-lamps'] },
    },
    police: {
      fichier: 'police.glb', echelle: 1, masquer: [],
      lumieres: {
        phare: ['headlamps'], feuArriere: ['tail-lamps'],
        gyrophare: ['lens-left', 'lens-right', 'beacon-l-rotor', 'beacon-r-rotor'],
      },
    },
    pompiers: {
      fichier: 'pompiers.glb', echelle: 1, masquer: [],
      lumieres: {
        phare: ['lamps_warm_white'], feuArriere: ['lamps_engine_red_light'],
        gyrophare: ['light_bar_engine_red_light', 'beacon_l_engine_red_light', 'beacon_r_engine_red_light', 'beacon_tiller_engine_red_light'],
      },
    },
    camionnette: {
      fichier: 'camionnette.glb', echelle: 1, masquer: [],
      lumieres: { phare: ['headlamps'], feuArriere: ['brake-lamp', 'lamps-rack-orange-dark'] },
    },

    // Bâtiments : les vitres sont presque toujours la pièce « soot_black » (noire), le cadre est autour.
    // Pièces vérifiées une par une à l'écran le 9 déc. 2026.
    immeuble1: { // maisons d'Amsterdam
      fichier: 'immeuble-1.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['windows-soot-black'] },
    },
    immeuble2: { // palais vénitien : le canal et les poteaux d'amarrage, devant la façade, sont retirés
      fichier: 'immeuble-2.glb', echelle: 1,
      masquer: ['canal_canal_green_dark', 'canal_canal_green_light', 'mooring_poles_dark_wood',
        'mooring_poles_terracotta', 'mooring_poles_warm_white', 'mooring_poles_carnival_gold', 'mooring_poles_canal_green'],
      lumieres: { fenetre: ['windows_soot_black', 'loggia_soot_black'] },
    },
    immeuble3: { // maisons étroites à volets bleu-vert
      fichier: 'immeuble-3.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['balconies_teal_shutters', 'balconies_teal_shutters_light', 'body_soot_black', 'shutters_dark_wood'] },
    },
    immeuble4: { // maisons anglaises à boutiques
      fichier: 'immeuble-4.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['windows_soot_black_dark', 'shopfronts_soot_black_dark', 'lanterns_warm_white'] },
    },
    immeuble5: { // pub anglais
      fichier: 'immeuble-5.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['windows_soot_black_dark', 'pub_front_soot_black_dark', 'lanterns_warm_white'] },
    },
    immeuble6: { // maisons anglaises à bow-windows
      fichier: 'immeuble-6.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['windows_soot_black_dark', 'bay_windows_soot_black_dark', 'outriggers_soot_black_dark', 'doors_soot_black_dark'] },
    },
    cafeAngle: { // café d'angle : ses deux façades regardent +z et +x, la terrasse fait le coin
      fichier: 'cafe-angle.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['facade_soot_black', 'body_soot_black', 'signs_warm_white'] },
    },
    campanile: { // repère central de 42 m : cadran de l'horloge et meurtrières
      fichier: 'campanile.glb', echelle: 1, masquer: [],
      lumieres: { fenetre: ['clock_warm_white', 'shaft_soot_black'] },
    },
  },
};
