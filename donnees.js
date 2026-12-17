// =====================================================================
//  SUIVI DES NAGEURS — USB LONGWY NATATION
//  Réglages du site : grilles de qualification, sélections, bouton de
//  mise à jour. Les nageurs et leurs courses sont dans les fichiers
//  générés (nageurs-ffn.js, donnees-ffn.js, competitions-ffn.js).
// =====================================================================

const CLUB = {
  nom: "USB Longwy Natation",
  idclb: 470,              // identifiant du club sur ffn.extranat.fr
  structure: "23105400470",
  // Nageurs suivis (IUF). Pour en ajouter un : copier son IUF depuis l'encadré
  // « Nouveaux nageurs détectés » du tableau de bord.
  suivis: [
    "3856111", // BISCEGLIE Lina (2018)
    "4072119", // MEFFOUKH Lina (2017)
    "4004462", // AMOROSI Chiara (2016)
    "4376162", // AMSTUZ Sarah (2016)
    "4657014", // FAYE Sofia (2016)
    "3913765", // MARGOT Julie (2016)
    "3902549", // RONDEAU Lucie (2016)
    "4090384", // GERGEN Justin (2016)
    "4437853", // KHBACH Zoheir (2016)
    "4156780", // MAZZOCCA Nolan (2016)
    "4004490", // BLAIN Arya (2015)
    "3703723", // BISCEGLIE Luka (2015)
    "3069643", // DELAWOEVRE Gabriel (2015)
    "4155095", // POENAR Darian (2015)
    "4320693", // LAMBERMONT Lisa (2014)
    "4010695", // BREDE Jan (2014)
    "3913889", // OUESLATI Sacha (2014)
    "4436054", // SANSIVIERO Jules (2013)
  ],
  // Nageurs du club qu'on ne suit pas : ils n'apparaissent pas non plus
  // dans l'encadré « Nouveaux nageurs détectés ».
  ignores: [
    "2696177", // FAVIA Aisling
    "3026189", // LEMMER Rose
    "4436006", // THILL Hugo
    "2971127", // DOMENICUCCI Léa
    "3715761", // LAIME Oscar
    "2523379", // AMAOUI Sofia
    "3702411", // AMAOUI Yazan
    "4224215", // SAIDI Aaliyah
    "4152964", // GRESTA Evy
    "4320419", // GIRY Augustin
    "4320482", // GIRY Nino
    "4320403", // GELINOTTE Mathilde
    "3913767", // DRIOUICH Maryne
    "3710289", // AMOROSI Matteo
    "4320409", // GIOVARELLI Batiste
    "4004757", // HMANI Anwar
    "3914249", // RENDINE Mathias
    "3704089", // ZANON Gabriel
    "4436011", // DEHALLEUX Lukas
    "2188983", // DEGLIN Alexandre
    "2569399", // GEOFFROY Jade
    "3520665", // MOSTEFA SBA Islem
    "4004919", // RACHIDI Ylies
    "3100923", // MARIANACCI Stella
  ],
};

// ---------------------------------------------------------------------
//  GRILLES DE QUALIFICATION
// ---------------------------------------------------------------------
//  Chaque grille :
//   anneeAge    : année utilisée pour calculer l'âge (âge = année - année de naissance)
//   ages        : [âge min, âge max] des nageurs à qui la grille est montrée
//   colonnes    : libellé et âges de chaque colonne de temps (F = filles, M = garçons)
//   bassins     : "tous" (une seule grille, tous bassins), 25 ou 50 (un seul bassin),
//                 ou "separes" (temps25 et temps50 distincts)
//   du / au     : période où les performances comptent (incluses)
//   competitions: si présent, seules les courses faites dans une compétition dont
//                 le nom correspond comptent (expression régulière)
//   idCompetitions: si présent, seules les courses de ces compétitions (identifiants FFN) comptent
//   temps       : une ligne par épreuve, un temps par colonne ("-" = épreuve non proposée)
// ---------------------------------------------------------------------

const COL_DEP = [
  { label: "U10 et -", min: 0, max: 10 }, { label: "U11", min: 11, max: 11 },
  { label: "U12-U13", min: 12, max: 13 }, { label: "U14-U15", min: 14, max: 15 },
  { label: "U16 et +", min: 16, max: 99 },
];
const GRILLES = [
  {
    id: "dep-ete",
    nom: "Championnats départementaux d'été",
    detail: "Joeuf, 12 et 13 juin 2027",
    source: "Programme sportif CD54 2026-2027",
    anneeAge: 2027, ages: [0, 18],
    colonnes: { F: COL_DEP, M: COL_DEP },
    bassins: "tous", du: "2000-01-01", au: "2027-06-11",
    note: "2 courses complémentaires autorisées (pas le 800, le 1500 ni le 400 4 nages).",
    temps: {
      F: {
        "50 NL": "44.25 42.82 41.51 38.05 33.29", "100 NL": "1:33.62 1:30.72 1:28.05 1:21.03 1:11.37",
        "200 NL": "3:27.36 3:20.80 3:14.77 2:58.89 2:37.04", "400 NL": "- - 6:43.82 6:11.72 5:27.56",
        "800 NL": "- - 11:24.03 11:24.03 11:24.03", "1500 NL": "- - 22:04.97 22:04.97 22:04.97",
        "50 Dos": "52.75 50.90 49.21 44.76 38.63", "100 Dos": "1:50.58 1:46.81 1:43.34 1:34.22 1:21.67",
        "200 Dos": "- - 3:35.30 3:17.18 2:52.25", "50 Brasse": "56.87 54.96 53.21 48.60 42.46",
        "100 Brasse": "2:06.48 2:02.12 1:58.12 1:47.59 1:33.10", "200 Brasse": "- - 4:05.36 3:44.52 3:15.84",
        "50 Papillon": "48.07 46.48 45.01 41.15 35.84", "100 Papillon": "1:48.11 1:44.49 1:41.15 1:32.39 1:20.32",
        "200 Papillon": "- - 3:32.09 3:14.91 2:51.26", "100 4 Nages": "1:50.33 1:46.73 1:43.42 1:34.70 1:22.71",
        "200 4 Nages": "3:48.66 3:41.45 3:34.83 3:17.39 2:53.41", "400 4 Nages": "- - 7:24.82 6:49.80 6:01.61",
      },
      M: {
        "50 NL": "41.78 40.32 38.99 35.46 30.62", "100 NL": "1:29.40 1:26.38 1:23.60 1:16.29 1:06.23",
        "200 NL": "3:08.77 3:02.72 2:57.16 2:42.53 2:22.40", "400 NL": "- - 6:09.12 5:39.98 4:59.04",
        "800 NL": "- - 11:10.67 11:10.67 11:10.67", "1500 NL": "- - 21:27.28 21:27.28 21:27.28",
        "50 Dos": "47.98 46.25 44.67 40.50 34.76", "100 Dos": "1:41.47 1:37.88 1:34.58 1:25.89 1:13.95",
        "200 Dos": "- - 3:18.75 3:01.30 2:37.30", "50 Brasse": "52.93 51.01 49.25 44.61 38.22",
        "100 Brasse": "1:52.65 1:48.80 1:45.25 1:35.91 1:23.07", "200 Brasse": "- - 3:39.94 3:21.15 2:55.32",
        "50 Papillon": "44.25 42.73 41.33 37.66 32.60", "100 Papillon": "1:40.27 1:36.76 1:33.53 1:25.03 1:13.34",
        "200 Papillon": "- - 3:17.68 3:00.80 2:37.58", "100 4 Nages": "1:40.47 1:37.08 1:33.95 1:25.73 1:14.42",
        "200 4 Nages": "3:30.73 3:23.91 3:17.64 3:01.15 2:38.47", "400 4 Nages": "- - 6:50.81 6:17.73 5:32.23",
      },
    },
  },
  {
    id: "webconf-benjamins",
    nom: "Webconfrontation régionale benjamins — qualification aux temps",
    detail: "Mulhouse, 26 et 27 juin 2027",
    source: "Règlement Ligue Grand Est 2026-2027 (mode de qualification n°2)",
    anneeAge: 2027, ages: [12, 13],
    colonnes: { F: [{ label: "U12", min: 12, max: 12 }, { label: "U13", min: 13, max: 13 }],
                M: [{ label: "U12", min: 12, max: 12 }, { label: "U13", min: 13, max: 13 }] },
    bassins: "tous", du: "2026-09-01", au: "2027-06-14",
    note: "Qualifié par les temps = engagé seulement sur ces épreuves. Combinaisons interdites.",
    temps: {
      F: {
        "50 NL": "31.20 30.25", "100 NL": "1:08.06 1:05.28", "200 NL": "2:31.62 2:27.98", "400 NL": "5:18.33 5:04.80",
        "800 NL": "10:58.30 11:09.20", "1500 NL": "21:22.98 20:53.99", "50 Dos": "38.24 34.18", "100 Dos": "1:20.11 1:14.76",
        "200 Dos": "2:52.39 2:37.18", "50 Brasse": "42.30 40.01", "100 Brasse": "1:33.03 1:28.41", "200 Brasse": "3:21.45 3:05.84",
        "50 Papillon": "34.70 32.83", "100 Papillon": "1:24.75 1:15.38", "200 Papillon": "3:21.14 3:14.88",
        "200 4 Nages": "2:51.98 2:41.86", "400 4 Nages": "6:55.72 5:46.64",
      },
      M: {
        "50 NL": "32.28 28.81", "100 NL": "1:09.52 1:04.53", "200 NL": "2:32.64 2:30.50", "400 NL": "5:17.43 5:26.36",
        "800 NL": "10:59.40 11:01.75", "1500 NL": "22:25.47 21:06.00", "50 Dos": "38.10 35.83", "100 Dos": "1:22.16 1:17.61",
        "200 Dos": "2:53.68 2:40.53", "50 Brasse": "41.78 37.65", "100 Brasse": "1:34.25 1:23.48", "200 Brasse": "3:21.41 3:01.35",
        "50 Papillon": "35.40 31.30", "100 Papillon": "1:23.40 1:12.33", "200 Papillon": "2:59.37 2:58.35",
        "200 4 Nages": "3:04.37 2:38.94", "400 4 Nages": "5:46.64 5:46.60",
      },
    },
  },
];

// ---------------------------------------------------------------------
//  CUMULS DE POINTS (points FFN de la fiche de chaque course)
// ---------------------------------------------------------------------
//  Pour chaque élément, on prend la meilleure cotation parmi les épreuves
//  listées ; « differentes » : les éléments d'un même groupe doivent être
//  des épreuves différentes (ex. deux 50 m dans deux nages différentes).
//  seuil : points à atteindre (null = pas de seuil, simple total).
// ---------------------------------------------------------------------

const CENT = ["100 NL", "100 Dos", "100 Brasse", "100 Papillon"];
const CINQUANTE = ["50 NL", "50 Dos", "50 Brasse", "50 Papillon"];
const DEUX_CENTS = ["200 NL", "200 Dos", "200 Brasse", "200 Papillon"];

// Journées avenir qui comptent pour la sélection : identifiant FFN de chaque
// journée (le nombre après « idcpt= » dans l'adresse de ses résultats). Le tableau
// de bord signale toute compétition avenir ou U11 nagée par un enfant et pas
// encore dans cette liste.
const JOURNEES_AVENIR = [
  "95324", // Journée 1 — 13 déc. 2026, Pont-à-Mousson (Interclubs départementaux U11)
  // "…",  // Journée 2
  // "…",  // Journée 3
];

const CUMULS = [
  {
    id: "avenir-u11",
    nom: "Sélection avenir U11",
    detail: "Cumul de points, classement départemental",
    anneeAge: 2027, ages: [11, 11],
    du: "2026-09-01", au: "2027-06-30",
    idCompetitions: JOURNEES_AVENIR,
    note: "Seules comptent les journées avenir avant le rassemblement. Catégorie de 2027 pour toute la saison : les courses d'une journée nagée dans la catégorie précédente comptent seulement si elles entrent dans la formule.",
    elements: [
      { libelle: "Meilleur 100 m (hors 4 nages)", parmi: CENT, groupe: "cent" },
      { libelle: "2e meilleur 100 m (autre nage)", parmi: CENT, groupe: "cent" },
      { libelle: "200 4 nages", parmi: ["200 4 Nages"] },
    ],
    seuil: null,
  },
  {
    id: "avenir-u10",
    nom: "Sélection avenir U10 et moins",
    detail: "Cumul de points, classement départemental",
    anneeAge: 2027, ages: [0, 10],
    du: "2026-09-01", au: "2027-06-30",
    idCompetitions: JOURNEES_AVENIR,
    note: "Seules comptent les journées avenir avant le rassemblement. Catégorie de 2027 pour toute la saison : les courses d'une journée nagée dans la catégorie précédente comptent seulement si elles entrent dans la formule.",
    elements: [
      { libelle: "Meilleur 50 m", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "2e meilleur 50 m (autre nage)", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "100 4 nages", parmi: ["100 4 Nages"] },
    ],
    seuil: null,
  },
  {
    id: "benjamins-points-u12",
    nom: "Webconfrontation régionale benjamins — qualification aux points",
    detail: "Mulhouse, 26 et 27 juin 2027 — 6 courses obligatoires",
    anneeAge: 2027, ages: [12, 12],
    du: "2026-09-01", au: "2027-06-14",
    note: "Qualifié aux points = engagé sur toutes les épreuves de son choix.",
    elements: [
      { libelle: "Meilleur 50 m", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "2e meilleur 50 m (autre nage)", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "Meilleur 100 m", parmi: CENT },
      { libelle: "Meilleur 200 m (hors 4 nages)", parmi: DEUX_CENTS },
      { libelle: "200 4 nages", parmi: ["200 4 Nages"] },
      { libelle: "400 NL", parmi: ["400 NL"] },
    ],
    seuil: { F: 3000, M: 2400 },
  },
  {
    id: "benjamins-points-u13",
    nom: "Webconfrontation régionale benjamins — qualification aux points",
    detail: "Mulhouse, 26 et 27 juin 2027 — 6 courses obligatoires",
    anneeAge: 2027, ages: [13, 13],
    du: "2026-09-01", au: "2027-06-14",
    note: "Qualifié aux points = engagé sur toutes les épreuves de son choix.",
    elements: [
      { libelle: "Meilleur 50 m", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "2e meilleur 50 m (autre nage)", parmi: CINQUANTE, groupe: "cinquante" },
      { libelle: "Meilleur 100 m", parmi: CENT },
      { libelle: "Meilleur 200 m (hors 4 nages)", parmi: DEUX_CENTS },
      { libelle: "400 4 nages", parmi: ["400 4 Nages"] },
      { libelle: "800 NL", parmi: ["800 NL"] },
    ],
    seuil: { F: 3500, M: 2900 },
  },
];

// Bouton de mise à jour (même relais que les autres sites)
const MISE_A_JOUR = [
  { libelle: "Mettre à jour les courses", relais: "https://natation-maj.audrey-amstuz.workers.dev" },
];
