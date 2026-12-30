# Automatisation du podcast Camille & Alex

Le dépôt conserve la page GitHub Pages existante. Le nouveau flux de génération fonctionne côté GitHub Actions : Gemini transforme le script en dialogue, puis génère les deux voix (Camille = Kore, Alex = Puck). FFmpeg assemble les segments et encode le MP3. Le fichier est publié dans une release permanente, remplacé à chaque nouvel épisode.

## Configuration initiale obligatoire

1. Dans GitHub, ouvrir **Settings > Secrets and variables > Actions**.
2. Ajouter un secret nommé **GEMINI_API_KEY**, avec la clé Google AI Studio.
3. Dans **Settings > Actions > General > Workflow permissions**, autoriser **Read and write permissions** pour que le workflow puisse publier/remplacer le MP3 dans une release.
4. Vérifier que GitHub Actions est activé pour le dépôt.

Ne jamais placer la clé API dans le dépôt, dans un fichier TXT ou dans le code HTML. Le workflow la reçoit uniquement via le secret GitHub.

## Déclenchement

Ajouter un nouveau fichier texte dans le dossier `incoming/`, par exemple `incoming/revue-2026-12-30.txt`, puis le pousser sur la branche principale. Le workflow démarre automatiquement.

Le workflow peut aussi être lancé manuellement depuis **Actions > Générer le podcast Camille & Alex > Run workflow**, en indiquant le chemin du fichier TXT dans `incoming/`.

## Résultat

Le MP3 est publié à cette adresse stable :

https://github.com/benoitchapheau-gif/Revue/releases/download/podcast-latest/dernier-podcast.mp3

La page GitHub Pages comporte également un lien vers ce dernier épisode.

## À savoir

- Le traitement est asynchrone : après l'envoi du TXT, attendre la fin du workflow dans l'onglet Actions.
- Les quotas et éventuels coûts Google dépendent de la clé, du modèle et du volume du script.
- La première exécution doit être surveillée. Les identifiants de modèles et le format TTS reprennent ceux de l'application actuelle ; si Google les a modifiés ou si le compte n'y a pas accès, le workflow échouera et les logs indiqueront l'étape.
- Le MP3 précédent reste disponible jusqu'à ce qu'une nouvelle génération réussisse et remplace l'asset.
