---
name: docs-writing
description: Write and edit the prose people read on a project's site, in French and English, so that it reads as written by a careful person and not generated - technical documentation pages (tutorials, how-to guides, reference, explanations), the home page and other editorial pages (landing, about, announcements), the troubleshooting page. Covers page type, headings, openings, sentence shape, the "slop" tells of generated text and their fixes, a scanner that flags them, and the site's mascots (the Corsicamons: which one, which mood, where, and how rarely). Use this skill whenever the user asks to write, rewrite, edit, review, shorten or "de-slop" a documentation page, a README section meant for readers, the home page or a landing page, adds or moves a Corsicamon or a speech bubble, documents an error or a fix, or complains that the site's text sounds generated, flat, pompous, dense or "slop", even if they only say "this page is bad" or "rewrite the intro".
---

# Writing documentation and site pages

Text on a project's site has two jobs: tell a reader what the thing is, and let them do something with it. Generated prose fails both in recognizable ways: it inflates, it announces instead of saying, it repeats one sentence shape, and it piles facts into sentences nobody can read aloud. This skill is a method to avoid that, a catalogue of the faults with their fixes, and a scanner for the ones a machine can find.

Write code comments and JSDoc in English. In multilingual documentation, translate reader instructions inside code snippets into the article’s language. Leave implementation notes in English. See `CLAUDE.md` and the code-comments skill.

Before outlining an article, [check the evidence and plan an independent structure](references/claims-and-originality.md). Repeat the review on the final wording in each language. Flag claims that need evidence or qualification, reject invented citations and rewrite passages that track a source too closely.

Record target language, tone, reading level and preferred terminology on the article plan before drafting, and validate the brief with `node tooling/article-calibration.ts --file <plan.json>` (see `tooling/article-calibration.ts`). Verify that the final article follows those choices consistently in each language.

## Work in this order

1. **Read before writing.** Read the page, every other page of its section and its other-language mirror. Note the vocabulary the project already uses for its concepts and reuse it; a doc that renames things confuses more than a clumsy one.
2. **Map the facts across the section** before touching one page (see « Across the documentation »): which page holds each command, each file, each option, each snippet. A fact found on two pages is a decision to make, never two texts to polish.
3. **Name the reader and the page type.** Who arrives here, knowing what, wanting what? Then pick one type (`references/structure.md`): tutorial, how-to guide, reference, explanation, or editorial page (home, landing). One page, one type. A page that teaches, lists every option and argues design choices at once is three pages, or one page with three clearly separated parts.
4. **Write the skeleton first**: the h1, the opening sentence, the headings alone. For a page that builds something, the headings follow the arc of `references/human-tone.md`. Read the headings in sequence with no body: they must name the subjects of the page, in one grammar per kind (`references/structure.md`). Fix them before writing a paragraph.
5. **Write the body.** One idea per sentence, one topic per paragraph, the example right after the claim it shows. Prefer the project's real code and commands to invented ones.
6. **Place the mascots last**, if the page has a moment for one (`references/mascots.md`): the text first stands on its own, then a Corsicamon gives a face to the one or two questions a reader would ask.
7. **Run the scanner**, then do the judgment passes below. The scanner finds words and shapes; only reading finds a page that says nothing.
8. **Check the project's own rules** with the whole `tooling` suite (`pnpm vitest run --project tooling`), never a few of its files: the Corsicamons' test reads every page, code blocks of a new guide included (typography tests, link checks, builds) and the other-language mirror: the same facts, the same headings, each written naturally in its language, never translated word for word.

## The rules that matter most

**Cut.** This is the master rule; every other one serves it. Write the fact in the fewest words that carry it, then cut again: articles at the start of headings, introductions that restate the title, sentences that explain what the reader did not ask. A page half as long that says the same is better.

**Front-load.** Readers scan before they read: in Nielsen Norman Group's studies most users scanned a new page, and many read only the first sentence of each paragraph; concise, scannable and objective text together measured 124 % more usable than promotional prose. So the first words carry the subject: of a heading (« Clés du contenu », not « À propos des clés »), of a paragraph (its topic sentence states the fact, the rest supports it), of a meta description (the essential within its first 120 characters, where mobile results cut).

**Verbs in sentences, nouns in headings.** In prose, a verb beats its nominalization (« appliquer le thème » rather than « l’application du thème », the Office québécois de la langue française's rule): the sentence gets shorter and has an actor. Headings are the one place for nouns, as action nouns (see Headings).

**Write for the user, not about the architecture.** Documentation says what a user writes, runs and gets. How the library is built inside (a "pure core", adapters handing work to each other, layers) stays out unless the user acts on it: name the package they install, the function they call, the file they write.

These are the faults found most often in generated documentation, this project's included. The full catalogue, in French and English, with before/after examples, is `references/anti-slop.md`.

**Say what a thing is and does, positively.** Defining by negation ("no server, no external service", "never a command", « jamais », « sans », « aucun », « rien ne ») is the commonest tic of dense technical prose. A negative is worth writing only when a reader would otherwise assume the opposite, and then once, with its reason, in its own sentence.

**One idea per sentence, and few colons.** A sentence that chains `statement: consequence: example` or stacks appositions ("each X, its Y, the Z included, as W does") makes the reader parse instead of read. Split it. As a rough budget, a paragraph keeps at most one colon, and a colon introduces a list, a quotation or an example, not the rest of the argument.

**Dense paragraphs, not short sentences.** One idea per sentence is not a length rule. The sentences of one subject are grouped in a paragraph, and each says how it follows from the last, with a connective where the link is a consequence, a contrast or a condition (« donc », « mais », « pourtant », « sinon », "so", "but", "still", "otherwise"). Native documentation averages 14 to 22 words a sentence, and a fifth to a half of its sentences carry a connective; a page of juxtaposed ten-word sentences reads as generated. A paragraph of one sentence is fine once; three in a row are a list of slogans.

**A paragraph of two short sentences breaks its line.** When a whole paragraph is two short sentences (twenty words or fewer each), end the first with two spaces so it ends its line, the Markdown `<br />`: « Une collection peut échapper au mode strict.␣␣ » then « C’est utile pour un blog dont certains articles restent en français&nbsp;: » on the next line. Mirror the break in the other language. Not after an answer word alone (« Oui. »), and not in a longer paragraph. `.editorconfig` keeps the two spaces in `.mdx` files. Inside a component (a FAQ answer), leave a blank line after the opening tag and before the closing one, the text unindented: MDX then reads it as Markdown and Prettier keeps the break. Text written against the tags is JSX text, whose lines Prettier joins. The scanner flags two short sentences left on one line.

**Name what a path is.** A folder, a file or an alias named in prose says what it is: « écrit dans le dossier `.figatellultimate/` », « Ajoutez au fichier `package.json` », « l’alias `#figatellultimate/*` »; "in the `public/` folder", "the `redirects.json` file". A bare path reads too fast, and a reader cannot tell a folder from a package or a URL. Commands, options and URLs keep their own syntax.

**Write as a native technical writer, not a translator.** Open a sentence on what the reader wants, then name the code (« Pour placer une page parmi ses voisines, donnez-lui un `order`. »), not on the option name. Say the concrete case rather than a precise-sounding category (« aussi légère avec mille articles qu’avec dix », not « s’adapte à la taille du contenu »). No calques: no trailing absolute clause ("…the default one included"), no gerund list for an English meta description, no « de » stacked the English way (« forme de chemin »). Write the sentence a native writer would write first, then check it carries the same fact.

**No inflation.** No "powerful", "seamless", "robust", "blazing", « puissant », « fluide », « robuste », no "plays a key role", no "a testament to". Replace an adjective by the fact that would justify it: not "fast search" but "results appear as you type, from an index in the browser".

**No announcements.** Cut "In this guide, we will...", "It's worth noting that...", "Note that", « Il est important de noter », « Dans cette section », and every closing line that restates the paragraph. Open on the substance; stop when it is said. A long page is the one place for a word about its path, in its opening and at its real turns, and each such sentence states a fact of its own (`references/structure.md`, « Long pages »).

**No staged contrasts.** "Not X, but Y", "It's not just X, it's Y", "Y rather than X" argue against something nobody said. State Y.

**Vary the shape.** Three sentences in a row of the same length, every list item opening with a bold label, every section built the same way: these read as generated even when each sentence is fine.

**Plain verbs and the copula.** "is", "has", "uses", "returns" rather than "serves as", "boasts", "leverages", "empowers", « permet de » chains.

**Address the reader where they act.** An instruction, a condition or a choice speaks to the reader, as French and English documentation does (React, Astro, Python, PostgreSQL, Stripe, the OQLF): « vous » and the imperative (« Lancez cette commande après le build : », « Si vous préférez écrire une route vous-même… »), "you" and the imperative ("Run this command after the framework’s build:"). A description keeps the thing as its subject (« Le build vérifie chaque image locale. »). Avoid the tics of address: no chain of « vous pouvez » / "you can", no « vous permet de » / "allows you to" / "lets you", no « votre » / "your" on every noun (an article usually does), and no « on ». No "simply", "just", "easily", « il suffit de », « facilement » either: they are false for the reader who is stuck.

**One useful fact, then stop.** A run of short sentences of the same shape, each restating something obvious ("X is added to an existing project. It reads your folders. Your framework keeps its configuration."), is filler however clean each sentence is. Keep the one sentence that tells the reader something they did not know, and write it densely.

**Every sentence earns its place by what the reader does with it.** Before keeping a sentence, ask whether the reader, following the page, would miss it. Cut, without asking:

- an opening line that restates the title or the meta description (« Un site Next.js dont chaque page est un fichier MDX, vérifié au build. » under « Installation »); a page may open on its first heading or snippet;
- a precondition the tool checks and explains on screen (« Le dossier doit être vide ou absent. »), or a rare context its own message covers (« Hors d’un terminal interactif, les options ou `--yes` remplacent les questions. »): the reader finds out in a second, at the moment it matters;
- what the tool prints by itself (« Le site est servi sur `http://localhost:3000`. »);
- reassurance about errors at the end of a step (« Une erreur de contenu arrête le build, avec son fichier et sa correction. »): diagnostics have their own page, and the reader meets them on screen;
- a sentence another page already says, unless the reader needs it here to act;
- a pointer to a distant page: a parenthetical link (« … ([Next.js](/docs/nextjs#routes)) »), « Le détail est dans [X] », « Détails dans [X] », a teaser snippet of what another page covers (two `import` lines from generated modules on the installation page), a line listing other commands « (Ligne de commande) ». A reader who does not yet know the term learns nothing from it. Link only where a word of the sentence is the natural link (« Les utilitaires de [Tailwind] peuvent suivre les mêmes tokens. »), or for the one onward step a page leads to; when cutting the link leaves an empty sentence, cut the sentence;
- a spatial reference (« ci-dessous », « ci-dessus », « plus bas », "below", "above"): the snippet or list simply follows, and a section is named by its heading. Text is read on screens of every width and by tools that drop the layout;
- a line about the site's own interface (« Le gestionnaire choisi dans un onglet vaut pour toute la documentation. »): content describes the tool, not the tabs it is shown in;
- an internal constant or benchmark (thresholds, chunk sizes, timings) unless the reader sets it.

What stays is what changes what the reader types or decides. An index page such as `/docs` stays a title and its list of links: too much text kills the text. What presents the documentation is its first page, the overview (`references/structure.md`, « Overview »).

**Meta descriptions speak to a person.** At most 160 characters, the essential within the first 120, and as few words as carry it. Underneath, they answer who the page is for, what bothers them and how the page settles it; that structure stays invisible. No visible template ("For X: …", « Problème : … ») and no shape repeated from page to page: « Ajouter figatellultimate à un projet Next.js qui publie déjà du contenu. », « Pages orphelines, traductions oubliées : figatellultimate les repère avant la mise en ligne d’un site multilingue. » No feature list, no step count (« en sept étapes »), no "typed and checked", no clause stating the obvious ("…that give the site its look"). Write it last, once the page is done: the easy draft then is the list of its headings (« Routes, mise en page, métadonnées, sitemap, flux RSS… »), which is the fault above. Start from the page's best question instead: « Un bouton oublié dans une langue arrête le build. Traduire une interface sans texte manquant, ni texte qui ne sert plus. » Then read the descriptions of all the pages in a row: two that open alike, one is rewritten.

**Code explains itself in its comments.** A sentence above a snippet that lists what the snippet declares (« Tout se déclare dans `x.ts` : les langues, les collections… ») is cut. Every snippet of a file opens with that file's path as a comment (`// figatellultimate.config.ts`, `# content/…` on the line after an MDX frontmatter's `---`), even a fragment of a file already shown: a reader who lands on the snippet must know where it goes. This is checked (`tooling/__tests__/example-docs.test.ts`); commands, terminal views and trees (`sh`, `text`) name no file. The snippet carries very short comments on the lines that need one (`// une seule route pour toutes les pages`), placed on that line, as close as possible to what they explain. Prose around it keeps only what the code cannot show: a consequence, an error, a link.

**Snippets that show, not sentences that tell.** Each file the reader edits gets its own snippet whose first line is a comment naming the file (`// package.json` in a `json` block, since Prettier adds to `jsonc` a trailing comma that `package.json` rejects; `# .gitignore` in an `sh` block, the conventional fence for files the highlighter has no grammar for), never a sentence such as « Alias dans `package.json`, et `.figatellultimate/` dans `.gitignore` : ». A correspondence (a path and its URL, an input and its output) is written with arrows (`content/pages/index.mdx` → `/`), never « est », as a plain list under the snippet it illustrates, introduced by one sentence (and a subheading when it deserves one, « Montage automatique des URLs des documents »). Not a callout: a callout is for a warning or a tip, not for content.

**Mirror what the reader has in front of them.** Before writing a sentence, ask where the reader is at that moment and what they see: a terminal, a folder, an editor. Then show that, not a description of it. Files and their URLs are a commented tree (`├── launch.mdx  # /blog/news/launch`); what the build reports is its real output, copied from a run, in a `text` block opening on the command (`$ figatellultimate build`); where a label or a value comes from is a snippet whose comment sits on the line that sets it. A technical sentence that sums these up (« le build signale avec son fichier chaque nom invalide, champ manquant ou traduction incomplète », « ses libellés viennent des messages, dans la langue du lecteur, par `searchLabelsFrom` ») is replaced by the view, never kept beside it. A diagram, a tree or a snippet is worth a thousand words.

**A rule is shown by its case, not stated.** When an option changes behavior, the snippet shows the case that needs it: a right-to-left language in the locales (`ar: { label: 'العربية' }, // de droite à gauche`), not a sentence saying the direction can be set.

**Code is wrapped and indented.** A call with nested objects is written one property per line, as Prettier would print a real file, never squeezed onto one line; a comment that only spells out what a one-liner holds (« // langues du site, et celle par défaut ») disappears once the code is readable.

**Alternatives are tabs, framed by what the reader wants.** When the reader picks one of several setups (one route or one route per base; MDX only, MDX and Markdown, Markdown only), each is a tab of one snippet: consecutive fences marked with one group's markers (```` ```tsx une-route ````, ```` ```tsx route-par-base ````), the groups declared in the example's `content-collections.ts`, one group per language since their names are text. The prose never states the internal rule (« seuls les fichiers `.mdx` sont lus, sauf avec `extensions` »); the tabs are the « si je veux X » the reader came for. Only the package manager's choice is remembered across pages; the other groups are choices of the moment. Tabs are never introduced by a sentence about them (« Choisissez l’onglet qui correspond à vos fichiers. »). A constraint that binds the tabs' snippets together (« Les deux fichiers doivent lister les mêmes extensions. ») goes under them, in a `> [!WARNING]` callout.

**Show, on a reference page, every rule a reader can break.** A sentence stating a rule in the abstract (« Avec `strict: true`, une entrée absente d’une langue arrête le build », « Si un niveau ne déclare pas ce champ, la configuration est refusée ») is not understood until it is shown. Each one gets an example in the shape that fits it:

- **a rule the build enforces**: two tabs of the `verdict-fr` / `verdict-en` group (« Correct » / « Erreur », "Valid" / "Invalid"), the valid input in the first, the invalid one in the second with the build's error as a comment under it, in the terminal's format (file, `✖`, message, `[code]`, `→` suggestion). Capture the message by running the build on a broken input (`pnpm exec figatellultimate build` in the example, then undo), never by writing it from memory;
- **a layout on disk** (translations, keys, routes): a commented tree (```` ```text ````), one `#` comment per file saying what it is or what it gives (`# clé news/launch`, `# order: 2`);
- **an outcome the reader sees elsewhere** (the menu an `order` gives, the tab title a `metaTitle` gives): the input, then the result, such as a tree of files then the menu they produce, or a frontmatter with a comment showing the title it gives (« onglet : "Installation · Mon site" »). A phrase like « sans le nom du site » says nothing until the two titles are side by side;
- **a computation** (a score, a ranking, a pagination): a worked example with small numbers, in a table, the way Hugo documents related content (articles A to D, their shared terms, each score);
- **a diagnostic**: its terminal output, real, in a ```` ```text ```` block;
- **a convention of the frontmatter** (a taxonomy key, a series and its place): the frontmatter itself, commented.

**A sentence that describes a format gives its result.** « L’onglet du navigateur l’affiche suivi du nom du site » makes the reader build the string in their head, and they get it wrong. Every sentence about how something is built (a title, a URL, a file name, a message) shows the concrete result next to it, with realistic values: where the parts come from (the `site` object and its `name`), then each case side by side in a table (`title` alone → `Installation · Mon site`; with a `metaTitle` → the `metaTitle` as written), then the exceptions (the home page) and how to change the shape (`titleTemplate`). Stop on each such sentence when rereading: if a reader cannot write down the exact result from it, it needs its example.

**An option is recalled before it is qualified.** A sentence about an option's value (« `splitRoutes` n’a pas de valeur par défaut ») presumes the reader knows what the option does. Say what it decides, what each value gives and what it costs, then show it (a tab per value). Likewise for the project's own words: « les messages » means nothing to a newcomer until the page says they are the site's translation files (`messages/fr.ts`) and shows one. Every option a snippet carries (`perPage`) is explained where it appears, with a concrete case (« une sous-catégorie de douze articles s’étale sur trois pages »).

**A sentence that restates the snippet or a definition goes.** « Une série est une taxonomie dont les termes se lisent dans un ordre », « Le frontmatter y renvoie par clé »: the code shows it, the reader skips it. What stays says what the code cannot.

**The example site is the proof.** Pages of the documentation never link each other (checked by `tooling/__tests__/example-docs.test.ts`, `/docs` included), the overview aside, which links them all. A reference page does link, at the end of an explanation, to the pages of the example site that its snippets give in practice, saying so in one sentence (« Ce site a deux séries, [Contes de veillée](/series/vigil-tales)… »): a series, an author, a folder page and its second page, a post with its related posts. Check that each URL answers 200 on the live site before writing it, in both languages (`/en/…`). A link to a non-HTML resource (`.md`, `llms.txt`) is absolute (`https://…/docs/installation.md`): the MDX link of a local path is a client-side navigation, which a Markdown file cannot answer.

**Every fact is checked in the code or by running it.** Before writing a behavior, read the code that implements it: a key of `reserved` that matches nothing is a warning, not an error; `perPage` counts folders on a page listing folders. A tool's behavior is tried (whether npm and pnpm run `prebuild` before `build`) or read in its own documentation (Bun), never assumed; what cannot be checked is not written.

**A page is compared with the code whole, not only where it changed.** Reading six finished pages beside their code found faults no reread of the prose had: an example whose first line was right and whose call broke the build, two installations naming packages the library already brings, options that existed in a type and on no page. For each page, in this order: its snippets are built as written (`scripts/extract-snippets.mts`), its commands are run and their output compared with the one shown, each table is read beside the type it describes (a missing row is a missing option), and each number is recomputed.

**Missing options are looked for from the code.** A page read again shows what it says, never what it lacks. Take the library's public options, from its exported types, and search the documentation for each name: the one found nowhere is either documented or removed. Plugins a reader could add and several options of the kit were found this way, after several rereadings had missed them.

**A page is followed in a fresh project.** Create what the reader has (an empty folder, or today's `create-next-app`), then do what the page says and nothing else, down to the production build. A new version of the tool had turned an option on by default, and the route shown on the page no longer built: nothing in the text had changed, and only following it could tell.

**A setting is tried where it hurts.** What differs between development and production (a Content-Security-Policy, a cache, a prefetch, an index) is tried on the built site: a policy with `'unsafe-eval'` in development hid that the search stopped in production. When the library has a helper for it (`createSecurityHeaders`), the page shows the helper first, and the hand-written values after it.

**Prose names only what the snippets show.** A function or module named in a sentence of a tutorial or guide appears in a snippet on the page, imported, where the reader meets it naturally. An optional extra that no snippet uses (« `compileWithHeadings` extrait aussi les titres ») is cut from a tutorial; it belongs on the reference page that shows it in code. Internal plumbing stays out of user documentation altogether.

**Tutorials follow the reader's order and end running.** Configuration comes right after installation, before content. The last step shows how to run the result, with a subsection each for development (the watch mode) and production (build, then serve).

**Every snippet is checked against the code.** Before publishing a snippet, compare it with the real API (the generated types, the package's exports) and with what the scaffold the page starts from creates: a `create-next-app` project ships an `app/page.tsx` that a root catch-all route conflicts with, so the route's snippet says it replaces it, on its first line. A component read by the server and the browser shows both sides: what the page gives it, and what it does with it. `scripts/extract-snippets.mts` writes a page's whole snippets into a disposable site, where `tsc` and `next build` judge them:

```sh
node .claude/skills/docs-writing/scripts/extract-snippets.mts page.mdx <site> --map "app/blog/page.tsx=app/[locale]/x/page.tsx"
```

**A claim about the API is run, not reasoned.** A sentence saying what a function returns, that two functions give the same result, or where a value goes (« pass it to `app/manifest.ts` ») is checked by running it: print the result, compile the documented use in the example. Two such sentences were wrong although each function's code had been read: `securityHeadersOf` started from a stricter policy than `createSecurityHeaders`, under which a Next.js page does not hydrate, and `webManifestOf`'s result does not type as Next's `MetadataRoute.Manifest`. A sequence of steps names every function down to the last file it produces: a split sitemap named the function that splits the entries and the one that writes the index, but not the one that writes each child sitemap the index points to. A workflow given to readers follows the workflow-security skill like the repository's own: `permissions: {}` when it needs no token.

**Lists where the reader scans.** Prerequisites, supported versions and requirements are a short bullet list, never a paragraph. A version is written as a constraint, « Node.js ≥ 24 », never « Node 24 ou plus récent ». Only what could stop the reader is listed: a hard constraint they may not meet (« ESM uniquement (`"type": "module"`) »), never the obvious (« npm, pnpm, Yarn ou Bun »).

**Snippets paste and run.** Every identifier a snippet uses is imported or defined in it, or in an earlier snippet of the page shown with its file path (`// lib/site.ts`); a reader copying it gets no undefined name. An import from the application's own modules (`import { sections } from '@/lib/sections'`) brings that module's snippet too, down to the library's factories: a route that rests on an unseen `siteKit` cannot be written from the page. To find the missing ones, list the names the snippets import from `@/lib/…` and look for the export of each in a snippet: a created site has them all, so compiling there hides the gap from a reader who adds the library to their own project. Every command runs where it stands: a build placed before the configuration exists fails (« No config file »), so it moves after it. A reference table of component or function names alone is replaced by one snippet that uses them, plus a sentence naming the others.

**Jargon defined once.** A term the project uses with a precise meaning (an entry's « clé ») is defined in one sentence by example, where the reader first needs it, and other pages use it as defined. An internal API name (`skeleton`) is not a heading or a concept in prose: the heading names what the reader sees (« Clés du contenu »), and the API name appears in code. A coined umbrella word for a short list (« les briques », "the features" for Tailwind CSS, the search feature and llms.txt) is replaced by the list itself: the reader recognizes the names and has no word to decode.

**One word per thing.** A thing keeps the same name across pages and languages (« article », never « billet » on one page and « article » on the next). A feature is named so it cannot be read as an action: « la fonctionnalité de recherche », "the search feature", never « la recherche » or "search" alone, which also mean a reader's query or the act of searching.

## Across the documentation

A section of pages is read as a whole: a reader who meets the same commands, the same configuration file and the same options on three pages stops trusting any of them, and cannot tell which page is the one to follow. Most of the confusion in a documentation comes from its structure, before any sentence.

**One fact, one page.** Each command, file, option table and snippet lives on the page where a reader first looks for it; the other pages assume it. Installing and running the site belong to the installation page; the CLI page is a reference of commands, options and exit codes, and does not retell how to create or start a site; the configuration page does not open by reprinting the configuration file the installation already wrote; a page about the framework does not restate what the messages page says about messages. When a page needs a fact from elsewhere to act, it keeps one sentence, never the section.

**Pages that serve the same moment merge.** Two pages a newcomer reads one after the other to get started (a quick start and an installation) are one page with one section per path (a new site, an existing project) and their shared steps once (running in development and in production). Before adding a page, ask whether a reader would ever read it without the one next to it.

**A snippet shown twice shows the difference.** When a later page builds on an earlier snippet (the single-language route becoming a route with a language), it says what changes in one sentence and shows the new code, not the whole file again with a different comment.

**Pages are reorganized without losing anything.** Before splitting or merging pages, list their headings, the rows of their tables and their snippets. Afterwards, find each one in its new page, or write down why it went. The addresses stay, or redirect. What the split leaves twice is cut at once, since each new page was written as if it stood alone.

**Steps in one block.** Commands a reader runs together sit in one block (`npm run dev` and `npm run watch`); one block per step, not one per command. Package-manager tabs multiply every block by four, so every block cut is four cut.

**Document what a developer writes or decides, never what a user sees.** Behavior a reader notices by using the site stays out: keyboard moves inside a widget (« ↓ sur le dernier résultat atteint « Voir plus » »), what a screen reader announces, what collapses on a phone, an animation or transition, what a component hides when space runs out, the order of untied results. It works, and that is noticed by using it. A prop or a label stays only when the developer must pass it; then it is named, without describing its effect on screen.

**Callouts shown whole.** A callout is short and meant to be read: it is never folded (`> [!WARNING]-`) to save space. Folding is for a long, secondary passage, and even then rarely.

**Human, not telegraphic.** A sentence before a snippet says why the reader writes it (« Le code généré s’importe par un alias, et les scripts lancent `figatellultimate` avant Next. »), in plain words a person would say aloud; the snippet then shows how. Cutting hard removes repetition and filler, never the one sentence of context that turns a list of files into a path the reader can follow. A page that builds something follows one arc: the goal shown first, the obstacle that makes the tool necessary, the principle and its outline, the pieces it takes, the assembly, then variations. Examples grow from minimal to complete, how-to content is cut by the reader's situation, a reference follows the shape of the thing it documents, and a costly pitfall gets its own heading where the reader meets it. All of it, with examples, is in `references/human-tone.md`.

## Mascots

The example site's mascots, the Corsicamons, give a face to the question a reader asks at a given point (« Une page doit-elle exister dans toutes les langues ? ») or to a moment of the page. A mini (its face 72 pixels wide, never less, and a speech bubble) stands above the paragraph that answers it, both starting at the text's edge, which opens as an answer does (« Oui », « Non », « Si », "Yes", "No") and reassures in a sentence or two before any technical detail. Several questions on a page follow the reader's train of thought. A big one, centered, marks a moment with a feeling to show: a result reached, a costly pitfall. Sparingly: most paragraphs have none, a section at most one (the questions of a FAQ accordion aside), a page at most one big. Every documentation page but its index asks one or two questions, each bringing out a use case, and ends on a big one, its recap: what the reader can now do, in its bubble, and its name under it. Each Corsicamon has a role (the guide, the newcomer, the worker, the structure, the look, the build, the visitor, the bug) and the passage's subject picks it, the page's subject on a documentation page, which keeps one Corsicamon throughout; each mood is one face, named alike for all of them. The roles, the moods, the placement rules and their checks are in `references/mascots.md`.

## Troubleshooting

The documentation has one troubleshooting page, indexed by symptom: a reader arrives with what they see, not with the name of the feature behind it. Each entry names the symptom as the reader meets it, then the cause in one sentence and the fix as code. It covers what the tool's own messages do not explain (a fresh clone, a mode, a step's order, the framework, the host, the editor), from real cases only, and never restates a diagnostic. Its rules are in `references/structure.md`.

## Headings

Short, in sentence case, naming the section's subject. Tasks and tutorial steps take an action noun in French (« 1. Initialisation », « 2. Installation », « 3. Configuration du projet », « Création d’une page »; never « Créer le projet ») and an imperative in English, as Tailwind's do ("Install the packages", "Configure the project", "Create a page"; never "Page creation", which reads as translated). Concepts take a noun phrase without a leading article ("Search index", « Index de recherche »). Never an explainer heading ("How it works", "What you get", "Where the page lands", « Comment ça marche »), a question, a count ("Five reasons"), a conclusion, an emoji, or a gerund at the start of an English heading. Details and examples from Google's guide, Vite, Next.js, React, Tailwind and Stripe are in `references/structure.md`.

## Editorial pages

The home page and landing pages follow the home-copywriting skill: what the project is, the problems it settles, who it is for and not for, one call to action toward the getting-started page, a few questions answered simply; no command and no code. This skill's rules still hold for each sentence, with most force there, because marketing copy is where generated text is most recognizable.

## The scanner

`scripts/slop-scan.mts` reads Markdown and MDX (prose only: frontmatter, code blocks, inline code, JSX tags and URLs are skipped) and reports, per line, the patterns of `references/anti-slop.md` a machine can find, in French and English: inflated and filler words, announcements, staged contrasts, negative definitions, the tics of address (two « vous pouvez » or "you can" in a paragraph, three possessives in a sentence, « on »), colon chains, em dashes, long sentences, paragraphs whose sentences all have the same length, runs of one-sentence paragraphs, spatial references (« ci-dessous », "below"), pointers to other pages (« pour en savoir plus », "see the"), vague link text, and headings that explain, ask, run long, or start with a French infinitive or an English gerund. On a page whose Corsicamons ask questions, it reports every stretch of more than 150 lines without one (`question-gap`).

```sh
node .claude/skills/docs-writing/scripts/slop-scan.mts examples/next/content/pages
node .claude/skills/docs-writing/scripts/slop-scan.mts page.mdx --summary
node .claude/skills/docs-writing/scripts/slop-scan.mts page.mdx --strict   # exit 1 on any finding
```

A finding is a question, not a verdict: "never" is right where a reader would expect the opposite, a colon is right before a list. Justify each one you keep. A page with no findings can still be empty; the judgment passes decide.

The scanner stays primitive on purpose: a few patterns, no ambition to catch everything. The real filter is the judgment passes below, done without mercy: every page, every sentence, every heading and every table cell is read as if it had to justify its place. A page that passes the scanner is not done; it is done when a reread finds nothing left to cut, clarify or show instead of tell.

## Judgment passes

Read the whole page once for each, fixing as you go:

1. **As the reader**, straight through, noting where you had to read a sentence twice. Those sentences are the ones to split.
2. **Headings alone**, in order: they name subjects, one grammar per kind, no two alike, in an order whose reason can be said in one sentence (`references/structure.md`, « Long pages »).
3. **First sentences** of each paragraph: no three in a row with the same shape or opening words.
4. **Last sentences**: delete every summing-up line, slogan or epigram.
5. **Claims**: every adjective of quality ("fast", "simple", "accessible") is either backed by a fact in the same sentence or removed.
6. **Aloud**: triplets, staged contrasts and colon chains are easy to hear.
7. **Against the mirror**: the other language says the same things, with the same headings, in its own idiom.
8. **Across the section**: every command, file, option and snippet of the page appears on no other page, and no paragraph describes what a user only sees on screen.
9. **Mascots, as a comic strip**: read the page's Corsicamons alone, in order. Each asks a question a reader would ask there, the one the previous answer raises, answered by the next paragraph opening on « Oui », « Non » or their nuances; cut any other.
10. **Mirror**: every sentence that describes a tree, a terminal output, a configuration or where a value comes from is replaced by that view; what remains is what no view can show.
11. **Links between sentences**: in each paragraph, the reader sees how every sentence follows from the one before. Where they cannot, add the connective, or move the sentence to the paragraph it belongs to.
12. **Register**: where the reader acts, the sentence speaks to them; where a thing is described, the thing is the subject. No passive hides who acts, and no « vous pouvez » / "you can" chain fills the gaps.

When a passage still reads as generated and no rule names why, describe the fault in one sentence and add it to `references/anti-slop.md`.

## Sources

The catalogue draws on Wikipedia's "Signs of AI writing", practitioners' anti-slop guides, Google's developer documentation style guide, the Diátaxis framework, The Economist's style guide via the journalistic-writing-style skill, and the documentation of well-known projects. All are listed in `references/sources.md`.
