# Suivi des nageurs — USB Longwy Natation

Site de suivi des jeunes nageurs du club (18 ans et moins) pour le coach : records personnels, dernière compétition, qualifications par catégorie (départementaux, régionaux, benjamins, France) et sélection avenir. Aucune comparaison entre nageurs.

- `index.html` : le site. Pas besoin d'y toucher.
- `donnees.js` : les grilles de qualification et les cumuls de points (avenir, benjamins). C'est ici qu'on change une grille ou une date.
- `nageurs-ffn.js`, `donnees-ffn.js`, `competitions-ffn.js`, `maj.js` : générés par la mise à jour. Ne pas les modifier.
- `scripts/maj_ffn.py` : lit les résultats FFN du club (idclb 470), trouve les nouveaux nageurs, lit leurs fiches.

## Mettre à jour depuis la FFN

Bouton en bas du site (il lance la mise à jour de tous les sites), ou onglet **Actions** > « Mise à jour depuis la FFN » > **Run workflow**.
Les nouveaux nageurs du club sont ajoutés seuls dès qu'ils nagent une compétition avec un nageur déjà suivi.
