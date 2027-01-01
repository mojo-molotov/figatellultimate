# Markdown and agent discovery / Markdown et découverte par les agents

## Sub-features

Localized Markdown, full text and the public catalog expose the intended pages.

Les pages Markdown, le texte intégral et le catalogue public exposent le contenu prévu.

## How to get to it (user POV)

Follow /llms.txt to /docs/installation.md and /en/llms.txt to /en/docs/cli.md. Compare /.well-known/ard.json with /.well-known/ai-catalog.json.

Suivez les liens de /llms.txt et /en/llms.txt. Comparez les deux catalogues puis ouvrez le fichier Markdown indiqué.

## Driving it with example:browse

[Run / Exécuter](README.md#checks--contrôles) `example:browse` · Markdown, llms.txt and agent manifest

## Gotchas

The catalog is global. /docs.md must return 404. Gap: parse /llms-full.txt and resolve duplicate footnote labels across pages.

Le catalogue est commun. /docs.md doit renvoyer 404. À vérifier : les notes homonymes de pages différentes dans /llms-full.txt.
