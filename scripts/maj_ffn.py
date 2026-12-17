"""
Mise à jour automatique depuis le site de la FFN (ffn.extranat.fr).

1. Liste des nageurs : on part des nageurs déjà connus (nageurs-ffn.js). Pour
   chaque compétition récente où ils ont nagé, on lit les résultats filtrés
   sur le club (idclb) : on y trouve tous les nageurs du club présents, avec
   leur année de naissance, leur IUF et leur sexe (épreuves Dames/Messieurs).
   Les nouveaux jeunes sont signalés sur le site (à valider dans donnees.js :
   liste « suivis » ou « ignores »).
2. Courses : pour chaque nageur suivi, on lit sa fiche (vue « Performances », 25 m
   et 50 m) et on enregistre toutes ses courses individuelles, avec
   l'identifiant de la compétition.
3. Compétitions : le nom de chaque compétition est gardé dans
   competitions-ffn.js (il sert à savoir quelles courses comptent pour les
   qualifications nationales ou la sélection avenir).
"""
import datetime
import json
import re
import sys
import time
import unicodedata
from pathlib import Path

import requests
from bs4 import BeautifulSoup

RACINE = Path(__file__).resolve().parent.parent
F_NAGEURS = RACINE / "nageurs-ffn.js"
F_PERFS = RACINE / "donnees-ffn.js"
F_COMPETS = RACINE / "competitions-ffn.js"
F_REGLAGES = RACINE / "donnees.js"

IDCLB = 470
AGE_MAX = 18        # nouveaux nageurs signalés : 18 ans et moins
BASE = "https://ffn.extranat.fr/webffn/"
URL_FICHE = BASE + "nat_recherche.php?idact=nat&idrch_id={iuf}&idbas={bassin}&idopt=prf"
URL_CLUB = BASE + "resultats.php?idact=nat&idcpt={cpt}&go=res&idclb={clb}"
ENTETE = {"User-Agent": "Suivi-natation-club USBL (1 lecture par semaine)"}
PAUSE = 1.5

NAGES = {"NL": "NL", "Dos": "Dos", "Bra.": "Brasse", "Brasse": "Brasse",
         "Pap.": "Papillon", "Papillon": "Papillon", "4 N.": "4 Nages", "4 Nages": "4 Nages"}
NAGEUR = re.compile(r"^(?P<nom>.+?) \((?P<an>\d{4})/\d+ ans\) [A-Z]{3} \[(?P<iuf>\d{6,8})\]$")
TITRE = re.compile(r"^.+ - .+\([A-Z]{3}\)$")

session = requests.Session()
session.headers.update(ENTETE)


def annee_courante():
    return datetime.date.today().year


def lire(url):
    r = session.get(url, timeout=30)
    r.raise_for_status()
    time.sleep(PAUSE)
    return BeautifulSoup(r.text, "html.parser")


def texte(el):
    return " ".join(el.get_text(" ").split())


def sans_accents(txt):
    return "".join(c for c in unicodedata.normalize("NFD", txt) if unicodedata.category(c) != "Mn")


def normaliser_temps(t):
    m, s = t.split(":")
    return f"{int(m)}:{s}" if int(m) else s


def separer_nom(complet):
    """« MOSTEFA SBA Islem » -> ("MOSTEFA SBA", "Islem")"""
    mots = complet.split()
    i = 0
    while i < len(mots) - 1 and mots[i] == mots[i].upper():
        i += 1
    return " ".join(mots[:i]) or complet, " ".join(mots[i:])


# ---------------------------------------------------------------- lecture des pages

def lire_resultats_club(soup):
    """Page de résultats filtrée sur le club : titre + nageurs (iuf -> infos)."""
    titre = next((s.strip() for s in soup.stripped_strings if TITRE.match(s.strip())), "")
    nageurs, courant = {}, None
    for tr in soup.find_all("tr"):
        x = texte(tr)
        m = NAGEUR.match(x)
        if m:
            courant = m.group("iuf")
            nom, prenom = separer_nom(m.group("nom"))
            nageurs.setdefault(courant, {"iuf": courant, "nom": nom, "prenom": prenom,
                                         "naissance": int(m.group("an")), "sexe": None})
            continue
        if courant and "4x" not in x and "Relay" not in x:
            if " Dames " in f" {x} ":
                nageurs[courant]["sexe"] = "F"
            elif " Messieurs " in f" {x} ":
                nageurs[courant]["sexe"] = "M"
    return titre, nageurs


def lire_fiche(soup, iuf):
    """Fiche « Performances » d'un nageur : ses courses individuelles."""
    perfs, bassin = [], None
    for tr in soup.find_all("tr"):
        x = texte(tr)
        mb = re.search(r"Bassin : (25|50) m", x)
        if mb:
            bassin = int(mb.group(1))
            continue
        cel = [texte(c) for c in tr.find_all(["th", "td"])]
        if bassin is None or len(cel) < 7 or not re.fullmatch(r"\d{2}:\d{2}\.\d{2}", cel[1]):
            continue
        dist, _, nage = cel[0].partition(" ")
        md = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", cel[5])
        if nage not in NAGES or not dist.isdigit() or not md:
            continue
        lien = tr.find("a", href=re.compile(r"idcpt=\d+"))
        cpt = re.search(r"idcpt=(\d+)", lien["href"]).group(1) if lien else ""
        mp = re.search(r"(\d+)\s*pts", cel[3])
        perfs.append({
            "iuf": iuf,
            "date": f"{md.group(3)}-{md.group(2)}-{md.group(1)}",
            "epreuve": f"{dist} {NAGES[nage]}",
            "temps": normaliser_temps(cel[1]),
            "points": int(mp.group(1)) if mp else None,
            "bassin": bassin,
            "lieu": sans_accents(re.sub(r"\s*\([A-Z]{3}\)\s*$", "", cel[4])).upper(),
            "niveau": cel[6].strip("[]") or "DEP",
            "cpt": cpt,
        })
    return perfs


# ---------------------------------------------------------------- fichiers

def liste_iuf(cle):
    """Liste d'IUF « ajouts » ou « retraits » de CLUB dans donnees.js."""
    t = F_REGLAGES.read_text(encoding="utf-8")
    m = re.search(cle + r":\s*\[(.*?)\]", t, re.S)
    if not m:
        return set()
    bloc = "\n".join(l.split("//")[0] for l in m.group(1).splitlines())
    return set(re.findall(r'"(\d{6,8})"', bloc))


def lire_js(chemin, nom):
    """Relit un fichier généré : la valeur JSON après « const NOM = »."""
    if not chemin.exists():
        return None
    t = chemin.read_text(encoding="utf-8")
    return json.loads(t[t.index(f"const {nom} =") + len(f"const {nom} ="):].strip().rstrip(";"))


def ecrire_js(chemin, nom, valeur, explication):
    entete = ("// =====================================================================\n"
              "//  FICHIER GÉNÉRÉ AUTOMATIQUEMENT (scripts/maj_ffn.py) — ne pas modifier\n"
              f"//  {explication}\n"
              "// =====================================================================\n\n")
    if isinstance(valeur, list):
        corps = "[\n" + ",\n".join("  " + json.dumps(v, ensure_ascii=False) for v in valeur) + "\n]"
    else:
        corps = json.dumps(valeur, ensure_ascii=False, indent=1, sort_keys=True)
    chemin.write_text(f"{entete}const {nom} = {corps};\n", encoding="utf-8")


# ---------------------------------------------------------------- programme

def main():
    annee = annee_courante()
    debut_recherche = f"{annee - 1}-09-01"   # compétitions récentes servant à trouver les nageurs
    nageurs = {n["iuf"]: n for n in (lire_js(F_NAGEURS, "NAGEURS") or [])}
    competitions = lire_js(F_COMPETS, "COMPETITIONS_FFN") or {}
    suivis, ignores = liste_iuf("suivis"), liste_iuf("ignores")
    jeune = lambda n: n["iuf"] in suivis                       # nageurs dont on lit la fiche
    a_garder = lambda n: n["iuf"] in suivis or (n["iuf"] not in ignores and annee - n["naissance"] <= AGE_MAX)

    perfs, fiches_lues, erreurs = {}, set(), []
    a_lire = []
    while True:
        # 1) fiches des jeunes pas encore lus
        for iuf, n in list(nageurs.items()):
            if iuf in fiches_lues or not jeune(n):
                continue
            fiches_lues.add(iuf)
            try:
                p = []
                for b in (25, 50):
                    p += lire_fiche(lire(URL_FICHE.format(iuf=iuf, bassin=b)), iuf)
                perfs[iuf] = p
                for q in p:
                    if q["cpt"] and q["date"] >= debut_recherche and q["cpt"] not in competitions \
                            and q["cpt"] not in a_lire:
                        a_lire.append(q["cpt"])
            except Exception as e:
                erreurs.append(f"fiche {n['nom']} {n['prenom']} ({iuf}) : {e}")
        # 2) compétitions pas encore lues : nom + nageurs du club présents
        if not a_lire:
            break
        cpt = a_lire.pop(0)
        try:
            titre, trouves = lire_resultats_club(lire(URL_CLUB.format(cpt=cpt, clb=IDCLB)))
            competitions[cpt] = titre or "?"
            for iuf, n in trouves.items():
                if iuf not in nageurs:
                    nageurs[iuf] = n
                    if a_garder(n):
                        print(f"+ nouveau nageur détecté : {n['nom']} {n['prenom']} ({n['naissance']}) IUF {iuf}")
                elif n["sexe"] and not nageurs[iuf].get("sexe"):
                    nageurs[iuf]["sexe"] = n["sexe"]
        except Exception as e:
            erreurs.append(f"compétition {cpt} : {e}")

    # Nom des autres compétitions récentes (celles qui servent aux qualifications) ;
    # les plus anciennes ne sont pas lues, pour garder une mise à jour rapide
    toutes = sorted({q["cpt"] for p in perfs.values() for q in p
                     if q["cpt"] and q["date"] >= debut_recherche} - set(competitions))
    for cpt in toutes:
        try:
            titre, _ = lire_resultats_club(lire(URL_CLUB.format(cpt=cpt, clb=IDCLB)))
            competitions[cpt] = titre or "?"
        except Exception as e:
            erreurs.append(f"compétition {cpt} : {e}")

    jeunes = sorted((n for n in nageurs.values() if a_garder(n)), key=lambda n: (n["nom"], n["prenom"]))
    if not jeunes or not perfs:
        print("Aucun nageur ou aucune course lue : fichiers inchangés.")
        for e in erreurs:
            print("ERREUR", e)
        sys.exit(1)

    # Un nageur dont la fiche n'a pas pu être lue garde ses anciennes courses
    anciennes = lire_js(F_PERFS, "PERFORMANCES_FFN") or []
    for q in anciennes:
        if q["iuf"] not in perfs and q["iuf"] in suivis:
            perfs.setdefault("_garde", []).append(q)
    liste = [q for p in perfs.values() for q in p]
    liste.sort(key=lambda q: (q["iuf"], q["date"], q["epreuve"], q["bassin"]))

    ecrire_js(F_NAGEURS, "NAGEURS", jeunes,
              "Nageurs suivis + jeunes du club détectés dans les résultats FFN (à valider dans donnees.js).")
    ecrire_js(F_PERFS, "PERFORMANCES_FFN", liste,
              "Courses individuelles lues sur la fiche FFN de chaque nageur (cpt = id de la compétition).")
    ecrire_js(F_COMPETS, "COMPETITIONS_FFN", competitions, "Nom de chaque compétition, par identifiant FFN.")
    print(f"{len(jeunes)} nageurs, {len(liste)} courses, {len(competitions)} compétitions.")
    for e in erreurs:
        print("ERREUR", e)


if __name__ == "__main__":
    main()
