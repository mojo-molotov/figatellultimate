# Example site journeys / Parcours du site

Checked on January 1, 2027 at `a9f9add8b`. Start with a reader action below. The checks describe what each harness covers. A linked scenario may exercise only one locale. Repeat each journey in both languages and report missing seed data as a failure with its URL and revision.

Vérifié le 1er janvier 2027 à la révision `a9f9add8b`. Choisissez un parcours. Un scénario peut se limiter à une langue. Rejouez le parcours dans les deux langues. Si une donnée manque, signalez l’échec avec l’adresse et la révision.

French uses / and English uses /en. For example, compare [Interface in French](../content/pages/docs/interface.mdx) and [Interface in English](../content/pages/en/docs/interface.mdx). Add /en before a French page path, never before a shared file such as /robots.txt. See also [Blog](../content/pages/en/docs/blog.mdx), [Recherche](../content/pages/docs/search.mdx) and [SEO](../content/pages/en/docs/seo.mdx).

Le français commence à / et l’anglais à /en. Ajoutez /en devant le chemin d’une page française. Les fichiers communs conservent leur adresse.

## Launch / Démarrage

From a fresh worktree at the repository root with dependencies installed and no generated site data, run these in order. The tracked example content supplies both languages. Require successful generation, verified HTML and a usable documentation page with working links before exploring.

Depuis la racine d’une copie de travail neuve avec les dépendances installées, exécutez ces commandes dans l’ordre. Le contenu fourni couvre les deux langues. Attendez la génération, la validation HTML et une documentation navigable.

```sh
pnpm --filter figatellultimate-example-next example:build
pnpm --filter figatellultimate-example-next example:verify
pnpm --filter figatellultimate-example-next exec next start -H localhost -p 31948
```

## Doctor / Diagnostic

In a second terminal, this read-only probe checks the installation link on the built documentation page. Une seconde fenêtre permet de vérifier en lecture seule le lien d’installation.

```sh
curl -fsS http://localhost:31948/docs | grep -F 'href="/docs/installation"' >/dev/null
```

## Checks / Contrôles

[Static checks](../scripts/verify.ts) read the production output. [Browser scenarios](../scripts/browse.ts) start and stop a separate server. Run the command named on the feature page from the repository root. Read the failed criterion and its URL. Keep the log, revision, browser and cache mode.

Les contrôles statiques lisent les fichiers produits. Les scénarios démarrent leur propre serveur. Exécutez la commande indiquée depuis la racine. Conservez le journal, la révision, le navigateur, le mode de cache et l’adresse en échec.

```sh
pnpm --filter figatellultimate-example-next example:verify
pnpm --filter figatellultimate-example-next example:browse --port 31949
```

## Cleanup / Arrêt

Stop only the foreground server you started with Ctrl+C in its terminal. Keep all evidence. Arrêtez uniquement votre serveur au premier plan avec Ctrl+C dans sa fenêtre. Conservez les preuves.

## Journeys / Parcours

- [Home and installation / Accueil et installation](home.md)
- [Television / Télévision](television.md)
- [Background music / Musique de fond](music.md)
- [Collectible cards / Cartes à collectionner](cards.md)
- [Parade and motion / Défilé et mouvements](parade.md)
- [Questions and dialogue / Questions et dialogue](questions.md)
- [Closing effects / Effets de fin de page](celebration.md)
- [Menus and breadcrumbs / Menus et fil d’Ariane](navigation.md)
- [Language switcher / Sélecteur de langue](language.md)
- [Themes and palettes / Thèmes et palettes](appearance.md)
- [Search and filters / Recherche et filtres](search.md)
- [Documentation reader / Lecture de la documentation](docs.md)
- [Contents and anchors / Sommaire et ancres](contents.md)
- [Code, tables and callouts / Code, tableaux et encadrés](code.md)
- [Blog and categories / Blog et catégories](blog.md)
- [Filters and sorting / Filtres et tri](facets.md)
- [Pagination and infinite scrolling / Pagination et défilement continu](pages.md)
- [Authors and tags / Auteurs et tags](authors.md)
- [Chronological archive / Archives chronologiques](archive.md)
- [Reading and sharing / Lecture et partage](article.md)
- [Series navigation / Navigation dans une série](series.md)
- [Images and zoom / Images et agrandissement](images.md)
- [Mobile history / Historique mobile](history.md)
- [Footer and return / Pied de page et retour](footer.md)
- [Accessible reading and print / Lecture accessible et impression](access.md)
- [Missing pages / Pages introuvables](errors.md)
- [RSS and JSON feeds / Flux RSS et JSON](feeds.md)
- [Search engine discovery / Indexation](discovery.md)
- [Markdown and agent discovery / Markdown et découverte par les agents](markdown.md)
- [Prompt chooser / Choix des requêtes](prompts.md)
- [Home section tracker / Repères de l’accueil](steps.md)
- [Article characters / Personnages des articles](mascots.md)
- [Unlisted landing page / Page de campagne](landing.md)
