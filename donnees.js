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
  ageMax: 18,              // les jeunes (18 ans et moins dans l'année) ont une fiche…
  // … ainsi que ces nageurs plus âgés (IUF), ajoutés à la demande :
  ajouts: [
    "2007989", // AUDOUY Guillaume (2007)
    "2007985", // JACQUET Nathan (2006)
    "1964983", // DEGLIN Antoine (2005)
    "1549571", // AUDOUY Paul (2003)
  ],
  // Nageurs à ne pas suivre (IUF), même s'ils nagent encore pour le club :
  retraits: [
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
//   temps       : une ligne par épreuve, un temps par colonne ("-" = épreuve non proposée)
// ---------------------------------------------------------------------

const COL_DEP = [
  { label: "U10 et -", min: 0, max: 10 }, { label: "U11", min: 11, max: 11 },
  { label: "U12-U13", min: 12, max: 13 }, { label: "U14-U15", min: 14, max: 15 },
  { label: "U16 et +", min: 16, max: 99 },
];
const COL_REG = [
  { label: "U14 et -", min: 0, max: 14 }, { label: "U15", min: 15, max: 15 },
  { label: "U16", min: 16, max: 16 }, { label: "U17", min: 17, max: 17 },
  { label: "U18 et +", min: 18, max: 99 },
];
const COL_U14_U18 = [
  { label: "U14", min: 0, max: 14 }, { label: "U15", min: 15, max: 15 },
  { label: "U16", min: 16, max: 16 }, { label: "U17", min: 17, max: 17 },
  { label: "U18", min: 18, max: 18 },
];

// Ligue Grand Est 2026-2027 — temps « grand bassin » (identiques à la grille
// « tous bassins » des régionaux hiver, sauf le 100 4 nages propre à l'hiver)
const REG_GB_F = {
  "50 NL": "32.94 32.27 31.61 30.81 30.04", "100 NL": "1:10.68 1:09.31 1:07.98 1:06.35 1:04.77",
  "200 NL": "2:35.46 2:32.37 2:29.35 2:25.68 2:22.11", "400 NL": "5:24.37 5:18.12 5:12.02 5:04.60 4:57.38",
  "800 NL": "11:01.36 10:48.88 10:36.69 10:21.86 10:07.44", "1500 NL": "21:20.81 20:56.48 20:32.74 20:03.84 19:35.73",
  "50 Dos": "38.19 37.32 36.47 35.44 34.44", "100 Dos": "1:20.77 1:18.99 1:17.26 1:15.14 1:13.09",
  "200 Dos": "2:50.45 2:46.92 2:43.48 2:39.29 2:35.21", "50 Brasse": "41.80 40.90 40.03 38.96 37.92",
  "100 Brasse": "1:32.05 1:30.00 1:28.00 1:25.56 1:23.19", "200 Brasse": "3:13.77 3:09.71 3:05.75 3:00.93 2:56.23",
  "50 Papillon": "35.46 34.71 33.97 33.08 32.21", "100 Papillon": "1:19.45 1:17.74 1:16.08 1:14.05 1:12.08",
  "200 Papillon": "2:49.56 2:46.21 2:42.94 2:38.97 2:35.10",
  "200 4 Nages": "2:51.68 2:48.28 2:44.97 2:40.94 2:37.02", "400 4 Nages": "5:58.13 5:51.31 5:44.65 5:36.55 5:28.67",
};
const REG_GB_M = {
  "50 NL": "31.00 29.58 28.10 27.30 26.53", "100 NL": "1:07.33 1:04.08 1:00.99 59.35 57.75",
  "200 NL": "2:24.62 2:18.10 2:11.94 2:08.64 2:05.44", "400 NL": "5:03.51 4:50.37 4:37.94 4:31.30 4:24.84",
  "800 NL": "10:32.33 10:05.65 9:40.40 9:26.93 9:13.80", "1500 NL": "20:12.04 19:19.66 18:30.11 18:03.66 17:37.89",
  "50 Dos": "35.39 33.53 31.77 30.84 29.92", "100 Dos": "1:15.26 1:11.39 1:07.73 1:05.78 1:03.87",
  "200 Dos": "2:39.95 2:32.17 2:24.82 2:20.89 2:17.07", "50 Brasse": "38.92 36.85 34.89 33.85 32.83",
  "100 Brasse": "1:24.49 1:20.33 1:16.39 1:14.29 1:12.25", "200 Brasse": "2:58.16 2:49.80 2:41.88 2:37.66 2:33.54",
  "50 Papillon": "33.16 31.52 29.98 29.15 28.34", "100 Papillon": "1:14.62 1:10.84 1:07.26 1:05.34 1:03.48",
  "200 Papillon": "2:40.14 2:32.62 2:25.51 2:21.71 2:18.01",
  "200 4 Nages": "2:40.96 2:33.62 2:26.67 2:22.96 2:19.34", "400 4 Nages": "5:37.24 5:22.50 5:08.56 5:01.12 4:53.87",
};
const REG_PB_F = {
  "50 NL": "32.24 31.57 30.91 30.11 29.34", "100 NL": "1:09.48 1:08.11 1:06.78 1:05.15 1:03.57",
  "200 NL": "2:32.56 2:29.47 2:26.45 2:22.78 2:19.21", "400 NL": "5:18.17 5:11.92 5:05.82 4:58.40 4:51.18",
  "800 NL": "10:48.46 10:35.98 10:23.79 10:08.96 9:54.54", "1500 NL": "20:56.31 20:31.98 20:08.24 19:39.34 19:11.23",
  "50 Dos": "36.89 36.02 35.17 34.14 33.14", "100 Dos": "1:18.47 1:16.69 1:14.96 1:12.84 1:10.79",
  "200 Dos": "2:45.05 2:41.52 2:38.08 2:33.89 2:29.81", "50 Brasse": "41.10 40.20 39.33 38.26 37.22",
  "100 Brasse": "1:30.15 1:28.10 1:26.10 1:23.66 1:21.29", "200 Brasse": "3:09.27 3:05.21 3:01.25 2:56.43 2:51.73",
  "50 Papillon": "34.86 34.11 33.37 32.48 31.61", "100 Papillon": "1:18.05 1:16.34 1:14.68 1:12.65 1:10.68",
  "200 Papillon": "2:46.26 2:42.91 2:39.64 2:35.67 2:31.80",
  "200 4 Nages": "2:48.28 2:44.88 2:41.57 2:37.54 2:33.62", "400 4 Nages": "5:50.63 5:43.81 5:37.15 5:29.05 5:21.17",
};
const REG_PB_M = {
  "50 NL": "30.30 28.88 27.40 26.60 25.83", "100 NL": "1:05.83 1:02.58 59.49 57.85 56.25",
  "200 NL": "2:21.02 2:14.50 2:08.34 2:05.04 2:01.84", "400 NL": "4:55.81 4:42.67 4:30.24 4:23.60 4:17.14",
  "800 NL": "10:16.43 9:49.75 9:24.50 9:11.03 8:57.90", "1500 NL": "19:41.94 18:49.56 18:00.01 17:33.56 17:07.79",
  "50 Dos": "33.89 32.03 30.27 29.34 28.42", "100 Dos": "1:12.26 1:08.39 1:04.73 1:02.78 1:00.87",
  "200 Dos": "2:33.05 2:25.27 2:17.92 2:13.99 2:10.17", "50 Brasse": "37.82 35.75 33.79 32.75 31.73",
  "100 Brasse": "1:21.99 1:17.83 1:13.89 1:11.79 1:09.75", "200 Brasse": "2:52.26 2:43.90 2:35.98 2:31.76 2:27.64",
  "50 Papillon": "32.46 30.82 29.28 28.45 27.64", "100 Papillon": "1:13.22 1:09.44 1:05.86 1:03.94 1:02.08",
  "200 Papillon": "2:36.84 2:29.32 2:22.21 2:18.41 2:14.71",
  "200 4 Nages": "2:36.86 2:29.52 2:22.57 2:18.86 2:15.24", "400 4 Nages": "5:28.24 5:13.50 4:59.56 4:52.12 4:44.87",
};

// France U18 50 m 2026 (mêmes temps U14 à U18 pour l'Open d'Été 2026)
const FRA_U18_F = {
  "50 NL": "28.58 28.01 27.71 27.33 27.09", "100 NL": "1:02.33 1:00.53 59.91 59.19 58.65",
  "200 NL": "2:16.25 2:11.86 2:10.84 2:08.60 2:07.55", "400 NL": "4:44.84 4:36.87 4:32.62 4:28.39 4:27.47",
  "800 NL": "9:44.60 9:25.59 9:21.58 9:09.94 9:09.46", "1500 NL": "18:53.26 18:07.55 17:55.76 17:43.08 17:39.73",
  "50 Dos": "32.80 31.98 31.45 31.10 30.86", "100 Dos": "1:10.87 1:09.24 1:08.05 1:06.94 1:06.53",
  "200 Dos": "2:32.41 2:29.09 2:26.81 2:25.64 2:24.78", "50 Brasse": "36.40 35.35 34.72 34.33 34.14",
  "100 Brasse": "1:19.66 1:17.08 1:16.43 1:16.04 1:15.30", "200 Brasse": "2:51.96 2:46.73 2:45.61 2:43.67 2:42.66",
  "50 Papillon": "30.47 29.58 29.17 28.79 28.58", "100 Papillon": "1:08.92 1:06.54 1:05.36 1:04.59 1:04.04",
  "200 Papillon": "2:38.79 2:31.16 2:28.41 2:24.20 2:23.74",
  "200 4 Nages": "2:34.13 2:30.89 2:28.15 2:26.95 2:25.47", "400 4 Nages": "5:27.34 5:15.02 5:12.75 5:08.72 5:07.02",
};
const FRA_U18_M = {
  "50 NL": "26.69 25.84 25.12 24.62 24.12", "100 NL": "58.35 56.40 54.74 53.58 52.84",
  "200 NL": "2:07.82 2:03.32 1:59.17 1:57.16 1:55.48", "400 NL": "4:30.66 4:19.17 4:13.10 4:06.12 4:02.58",
  "800 NL": "9:20.58 8:56.13 8:43.25 8:31.04 8:25.11", "1500 NL": "17:57.75 17:06.91 16:37.59 16:13.01 16:02.04",
  "50 Dos": "31.01 29.75 28.82 28.08 27.69", "100 Dos": "1:07.51 1:03.80 1:02.16 1:00.70 59.70",
  "200 Dos": "2:27.36 2:19.06 2:15.12 2:11.69 2:10.64", "50 Brasse": "34.37 32.44 31.47 30.79 30.10",
  "100 Brasse": "1:15.49 1:11.83 1:08.99 1:07.27 1:06.34", "200 Brasse": "2:45.40 2:36.44 2:29.68 2:27.33 2:26.62",
  "50 Papillon": "28.69 27.57 26.72 26.05 25.55", "100 Papillon": "1:04.55 1:01.68 59.46 58.19 57.14",
  "200 Papillon": "2:27.53 2:17.95 2:14.77 2:11.64 2:09.44",
  "200 4 Nages": "2:26.46 2:19.61 2:15.93 2:12.61 2:10.50", "400 4 Nages": "5:09.80 4:57.12 4:48.11 4:42.69 4:39.07",
};

// Compétitions qui comptent pour les qualifications nationales (règlement FFN 2026)
const COMPETS_NATIONALES = "Championnats? de France|Ligue.*Web ?Confront|Challenge National|Qualificati|Open d.?[ÉEée]t[ée]|Giant Open";

const GRILLES = [
  {
    id: "dep-ete",
    nom: "Championnats départementaux d'été",
    detail: "Joeuf, 12 et 13 juin 2027",
    source: "Programme sportif CD54 2026-2027",
    anneeAge: 2027, ages: [0, 99],
    colonnes: { F: COL_DEP, M: COL_DEP },
    bassins: "tous", du: "2026-09-01", au: "2027-06-11",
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
    id: "reg-hiver",
    nom: "Championnats régionaux hiver 25 m",
    detail: "Charleville-Mézières, 18 au 20 décembre 2026",
    source: "Règlement Ligue Grand Est 2026-2027",
    anneeAge: 2026, ages: [12, 99],
    colonnes: { F: COL_REG, M: COL_REG },
    bassins: "tous", du: "2025-09-01", au: "2026-12-13",
    note: "Plus une épreuve au choix (pas les 400, 800, 1500 ni le 400 4 nages).",
    temps: {
      F: { ...REG_GB_F, "100 4 Nages": "1:21.85 1:20.15 1:18.49 1:16.48 1:14.51" },
      M: { ...REG_GB_M, "100 4 Nages": "1:15.67 1:12.00 1:08.54 1:06.69 1:04.89" },
    },
  },
  {
    id: "webconf-1",
    nom: "Webconfrontation régionale n°1 (50 m)",
    detail: "Vittel, 5 au 7 mars 2027",
    source: "Règlement Ligue Grand Est 2026-2027",
    anneeAge: 2027, ages: [12, 99],
    colonnes: { F: COL_REG, M: COL_REG },
    bassins: "separes", du: "2025-09-01", au: "2027-02-28",
    note: "Temps grand bassin pour les courses en 50 m, petit bassin pour les courses en 25 m. Plus une épreuve au choix (pas les 400, 800, 1500 ni le 400 4 nages).",
    temps50: { F: REG_GB_F, M: REG_GB_M },
    temps25: { F: REG_PB_F, M: REG_PB_M },
  },
  {
    id: "webconf-2",
    nom: "Webconfrontation régionale n°2 (50 m)",
    detail: "Metz, 2 au 4 juillet 2027",
    source: "Règlement Ligue Grand Est 2026-2027",
    anneeAge: 2027, ages: [12, 99],
    colonnes: { F: COL_REG, M: COL_REG },
    bassins: "separes", du: "2025-09-01", au: "2027-06-27",
    note: "Temps grand bassin pour les courses en 50 m, petit bassin pour les courses en 25 m. Plus une épreuve au choix (pas les 400, 800, 1500 ni le 400 4 nages).",
    temps50: { F: REG_GB_F, M: REG_GB_M },
    temps25: { F: REG_PB_F, M: REG_PB_M },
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
  {
    id: "france-u13",
    nom: "Championnats de France U13 (25 m)",
    detail: "Grille 2026, en attente du règlement 2027",
    source: "Règlement FFN Natation course 2026",
    anneeAge: 2027, ages: [12, 13],
    colonnes: { F: [{ label: "U12", min: 0, max: 12 }, { label: "U13", min: 13, max: 13 }],
                M: [{ label: "U12", min: 0, max: 12 }, { label: "U13", min: 13, max: 13 }] },
    bassins: 25, du: "2026-09-01", au: "2027-12-31",
    competitions: "Automne",
    note: "Seuls comptent les temps des championnats départementaux d'automne en webconfrontation. Combinaisons interdites.",
    temps: {
      F: {
        "50 NL": "30.54 29.05", "100 NL": "1:07.22 1:04.18", "200 NL": "2:27.99 2:21.42", "400 NL": "5:06.06 4:55.76",
        "800 NL": "- 10:21.29", "50 Dos": "35.56 33.66", "100 Dos": "1:18.11 1:14.34", "200 Dos": "2:44.48 2:39.60",
        "50 Brasse": "39.78 38.29", "100 Brasse": "1:27.49 1:24.63", "200 Brasse": "3:06.75 2:58.78",
        "50 Papillon": "33.49 31.38", "100 Papillon": "1:17.77 1:13.61", "200 Papillon": "- 2:53.49",
        "200 4 Nages": "2:48.12 2:42.21", "400 4 Nages": "- 5:42.55",
      },
      M: {
        "50 NL": "29.36 27.75", "100 NL": "1:04.94 1:01.79", "200 NL": "2:23.69 2:17.05", "400 NL": "4:54.42 4:44.83",
        "800 NL": "- 9:54.39", "50 Dos": "34.10 32.07", "100 Dos": "1:14.26 1:09.72", "200 Dos": "2:39.84 2:29.82",
        "50 Brasse": "39.35 35.86", "100 Brasse": "1:26.28 1:20.80", "200 Brasse": "3:04.48 2:52.94",
        "50 Papillon": "32.14 30.48", "100 Papillon": "1:16.55 1:10.84", "200 Papillon": "- 2:47.58",
        "200 4 Nages": "2:42.39 2:33.51", "400 4 Nages": "- 5:25.72",
      },
    },
  },
  {
    id: "france-u18",
    nom: "Championnats de France U18 50 m et Open d'Été",
    detail: "Grille 2026 (mêmes temps U14 à U18 pour les deux), en attente du règlement 2027",
    source: "Règlement FFN Natation course 2026",
    anneeAge: 2027, ages: [14, 18],
    colonnes: { F: COL_U14_U18, M: COL_U14_U18 },
    bassins: 50, du: "2026-01-01", au: "2027-12-31",
    competitions: COMPETS_NATIONALES,
    note: "Seuls comptent les temps en 50 m faits en championnat national, webconfrontation de Ligue, Challenge National ou meeting qualificatif.",
    temps: { F: FRA_U18_F, M: FRA_U18_M },
  },
  {
    id: "challenge",
    nom: "Challenge National (50 m)",
    detail: "Grille 2026, en attente du règlement 2027",
    source: "Règlement FFN Natation course 2026",
    anneeAge: 2027, ages: [14, 99],
    colonnes: {
      F: [...COL_U14_U18.slice(0, 4), { label: "18 ans et +", min: 18, max: 99 }],
      M: [...COL_U14_U18, { label: "19 ans et +", min: 19, max: 99 }],
    },
    bassins: 50, du: "2026-01-01", au: "2027-12-31",
    competitions: COMPETS_NATIONALES,
    note: "Seuls comptent les temps en 50 m faits en championnat national, webconfrontation de Ligue ou meeting qualificatif.",
    temps: {
      F: {
        "50 NL": "30.00 29.27 28.81 28.28 27.78", "100 NL": "1:05.44 1:03.25 1:02.30 1:01.26 1:00.14",
        "200 NL": "2:23.06 2:17.79 2:16.07 2:13.10 2:10.93", "400 NL": "4:59.08 4:49.32 4:43.52 4:37.78 4:35.88",
        "800 NL": "10:13.83 9:51.04 9:44.04 9:29.18 9:28.20", "1500 NL": "19:49.92 18:56.48 18:38.79 18:20.28 18:13.35",
        "50 Dos": "34.44 33.41 32.70 32.18 31.68", "100 Dos": "1:14.41 1:12.35 1:10.77 1:09.28 1:08.42",
        "200 Dos": "2:40.03 2:35.79 2:32.68 2:30.73 2:28.96", "50 Brasse": "38.22 36.94 36.10 35.53 35.12",
        "100 Brasse": "1:23.64 1:20.54 1:19.48 1:18.70 1:17.17", "200 Brasse": "3:00.55 2:54.23 2:52.23 2:49.39 2:47.30",
        "50 Papillon": "31.99 30.91 30.33 29.79 29.36", "100 Papillon": "1:12.36 1:09.53 1:07.97 1:06.85 1:05.70",
        "200 Papillon": "2:46.72 2:37.96 2:34.34 2:29.24 2:28.29",
        "200 4 Nages": "2:41.83 2:37.68 2:34.07 2:32.09 2:29.02", "400 4 Nages": "5:43.70 5:29.19 5:25.26 5:19.52 5:16.00",
      },
      M: {
        "50 NL": "28.02 27.00 26.12 25.48 24.84 24.44", "100 NL": "1:01.26 58.93 56.93 55.45 54.42 53.25",
        "200 NL": "2:14.21 2:08.86 2:03.93 2:01.26 1:58.94 1:57.39", "400 NL": "4:44.19 4:30.83 4:23.22 4:14.73 4:09.85 4:08.94",
        "800 NL": "9:48.60 9:20.25 9:04.18 8:48.92 8:40.26 8:37.19", "1500 NL": "18:51.63 17:53.12 17:17.49 16:47.06 16:30.90 16:29.77",
        "50 Dos": "32.56 31.08 29.97 29.06 28.52 27.96", "100 Dos": "1:10.88 1:06.67 1:04.64 1:02.82 1:01.49 1:00.34",
        "200 Dos": "2:34.72 2:25.31 2:20.52 2:16.29 2:14.55 2:12.77", "50 Brasse": "36.08 33.90 32.72 31.86 31.00 30.69",
        "100 Brasse": "1:19.26 1:15.06 1:11.75 1:09.62 1:08.33 1:07.56", "200 Brasse": "2:53.67 2:43.48 2:35.66 2:32.48 2:31.01 2:29.28",
        "50 Papillon": "30.12 28.81 27.78 26.96 26.31 25.96", "100 Papillon": "1:07.77 1:04.45 1:01.83 1:00.22 58.85 57.75",
        "200 Papillon": "2:34.90 2:24.15 2:20.16 2:16.24 2:13.32 2:11.88",
        "200 4 Nages": "2:33.78 2:25.89 2:21.36 2:17.25 2:14.41 2:13.15", "400 4 Nages": "5:25.29 5:10.49 4:59.63 4:52.58 4:47.44 4:44.33",
      },
    },
  },
  {
    id: "france-elite",
    nom: "Championnats de France Élite 50 m et Open d'Été toutes catégories",
    detail: "Grille 2026 (mêmes temps pour les deux), en attente du règlement 2027",
    source: "Règlement FFN Natation course 2026",
    anneeAge: 2027, ages: [16, 99],
    colonnes: { F: [{ label: "Toutes catégories", min: 0, max: 99 }], M: [{ label: "Toutes catégories", min: 0, max: 99 }] },
    bassins: 50, du: "2026-01-01", au: "2027-12-31",
    competitions: COMPETS_NATIONALES,
    note: "Seuls comptent les temps en 50 m faits en championnat national, webconfrontation de Ligue, Challenge National ou meeting qualificatif.",
    temps: {
      F: {
        "50 NL": "26.84", "100 NL": "58.10", "200 NL": "2:06.50", "400 NL": "4:26.55", "800 NL": "9:08.98", "1500 NL": "17:36.38",
        "50 Dos": "30.61", "100 Dos": "1:06.11", "200 Dos": "2:23.92", "50 Brasse": "33.94", "100 Brasse": "1:14.56",
        "200 Brasse": "2:41.64", "50 Papillon": "28.36", "100 Papillon": "1:03.48", "200 Papillon": "2:23.28",
        "200 4 Nages": "2:23.98", "400 4 Nages": "5:05.32",
      },
      M: {
        "50 NL": "23.62", "100 NL": "51.45", "200 NL": "1:53.42", "400 NL": "4:00.52", "800 NL": "8:19.70", "1500 NL": "15:59.20",
        "50 Dos": "27.01", "100 Dos": "58.30", "200 Dos": "2:08.28", "50 Brasse": "29.65", "100 Brasse": "1:05.27",
        "200 Brasse": "2:24.24", "50 Papillon": "25.09", "100 Papillon": "55.79", "200 Papillon": "2:07.42",
        "200 4 Nages": "2:08.65", "400 4 Nages": "4:34.71",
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

const CUMULS = [
  {
    id: "avenir-u11",
    nom: "Sélection avenir U11",
    detail: "Cumul de points, classement départemental",
    anneeAge: 2027, ages: [11, 11],
    du: "2026-09-01", au: "2027-06-30",
    competitions: "Avenir|U11",
    note: "Seules comptent les courses des compétitions avenir (circuit U11).",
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
    competitions: "Avenir|U11",
    note: "Seules comptent les courses des compétitions avenir (circuit U11).",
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
