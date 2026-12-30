# Ma revue en podcast — Camille & Alex

## Écouter et s'abonner

- Page des épisodes : https://benoitchapheau-gif.github.io/Revue/podcast.html
- Flux RSS : https://benoitchapheau-gif.github.io/Revue/feed.xml
- Dernier MP3 : https://github.com/benoitchapheau-gif/Revue/releases/download/podcast-latest/dernier-podcast.mp3

Dans AntennaPod (Android), choisir **Ajouter un podcast** puis **Ajouter par URL** et coller l'adresse du flux RSS.

## Fonctionnement

Chaque fichier TXT publié dans `incoming/` déclenche le workflow GitHub Actions. Celui-ci génère le dialogue et l'audio, archive l'épisode daté dans la release `podcast-latest`, remplace le raccourci `dernier-podcast.mp3`, puis met à jour `feed.xml`.

Le flux conserve les 100 derniers épisodes. Les épisodes et le flux sont publics : toute personne ayant le lien peut les écouter.
