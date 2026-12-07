---
name: docs-writing
description: Write and edit the prose people read on a project's site, in French and English, so that it reads as written by a careful person and not generated - technical documentation pages (tutorials, how-to guides, reference, explanations), the home page and other editorial pages (landing, about, announcements). Covers page type, headings, openings, sentence shape, the "slop" tells of generated text and their fixes, and a scanner that flags them. Use this skill whenever the user asks to write, rewrite, edit, review, shorten or "de-slop" a documentation page, a README section meant for readers, the home page or a landing page, or complains that the site's text sounds generated, flat, pompous, dense or "slop", even if they only say "this page is bad" or "rewrite the intro".
---

# Writing documentation and site pages

Text on a project's site has two jobs: tell a reader what the thing is, and let them do something with it. Generated prose fails both in recognizable ways: it inflates, it announces instead of saying, it repeats one sentence shape, and it piles facts into sentences nobody can read aloud. This skill is a method to avoid that, a catalogue of the faults with their fixes, and a scanner for the ones a machine can find.

It does not cover code comments and JSDoc: in a repository with a `CLAUDE.md`, those follow it.

## Work in this order

1. **Read before writing.** Read the page, its sibling pages and its other-language mirror. Note the vocabulary the project already uses for its concepts and reuse it; a doc that renames things confuses more than a clumsy one.
2. **Name the reader and the page type.** Who arrives here, knowing what, wanting what? Then pick one type (`references/structure.md`): tutorial, how-to guide, reference, explanation, or editorial page (home, landing). One page, one type. A page that teaches, lists every option and argues design choices at once is three pages, or one page with three clearly separated parts.
3. **Write the skeleton first**: the h1, the opening sentence, the headings alone. Read the headings in sequence with no body: they must name the subjects of the page, in one grammar per kind (`references/structure.md`). Fix them before writing a paragraph.
4. **Write the body.** One idea per sentence, one topic per paragraph, the example right after the claim it shows. Prefer the project's real code and commands to invented ones.
5. **Run the scanner**, then do the judgment passes below. The scanner finds words and shapes; only reading finds a page that says nothing.
6. **Check the project's own rules** (typography tests, link checks, builds) and the other-language mirror: the same facts, the same headings, each written naturally in its language, never translated word for word.

## The rules that matter most

**Cut.** This is the master rule; every other one serves it. Write the fact in the fewest words that carry it, then cut again: articles at the start of headings, introductions that restate the title, sentences that explain what the reader did not ask. A page half as long that says the same is better.

**Front-load.** Readers scan before they read: in Nielsen Norman Group's studies most users scanned a new page, and many read only the first sentence of each paragraph; concise, scannable and objective text together measured 124 % more usable than promotional prose. So the first words carry the subject: of a heading (« Clés du contenu », not « À propos des clés »), of a paragraph (its topic sentence states the fact, the rest supports it), of a meta description (the essential within its first 120 characters, where mobile results cut).

**Verbs in sentences, nouns in headings.** In prose, a verb beats its nominalization (« appliquer le thème » rather than « l’application du thème », the Office québécois de la langue française's rule): the sentence gets shorter and has an actor. Headings are the one place for nouns, as action nouns (see Headings).

**Write for the user, not about the architecture.** Documentation says what a user writes, runs and gets. How the library is built inside (a "pure core", adapters handing work to each other, layers) stays out unless the user acts on it: name the package they install, the function they call, the file they write.

These are the faults found most often in generated documentation, this project's included. The full catalogue, in French and English, with before/after examples, is `references/anti-slop.md`.

**Say what a thing is and does, positively.** Defining by negation ("no server, no external service", "never a command", « jamais », « sans », « aucun », « rien ne ») is the commonest tic of dense technical prose. A negative is worth writing only when a reader would otherwise assume the opposite, and then once, with its reason, in its own sentence.

**One fact per sentence, and few colons.** A sentence that chains `statement: consequence: example` or stacks appositions ("each X, its Y, the Z included, as W does") makes the reader parse instead of read. Split it. As a rough budget, a paragraph keeps at most one colon, and a colon introduces a list, a quotation or an example, not the rest of the argument.

**No inflation.** No "powerful", "seamless", "robust", "blazing", « puissant », « fluide », « robuste », no "plays a key role", no "a testament to". Replace an adjective by the fact that would justify it: not "fast search" but "results appear as you type, from an index in the browser".

**No announcements.** Cut "In this guide, we will...", "It's worth noting that...", "Note that", « Il est important de noter », « Dans cette section », and every closing line that restates the paragraph. Open on the substance; stop when it is said.

**No staged contrasts.** "Not X, but Y", "It's not just X, it's Y", "Y rather than X" argue against something nobody said. State Y.

**Vary the shape.** Three sentences in a row of the same length, every list item opening with a bold label, every section built the same way: these read as generated even when each sentence is fine.

**Plain verbs and the copula.** "is", "has", "uses", "returns" rather than "serves as", "boasts", "leverages", "empowers", « permet de » chains.

**Never address the reader.** Most French documentation does the opposite (Astro, React and Stripe write « vous » and « Installez », the OQLF recommends it): do not copy it here. No « vous », « votre », « vos », no "you", "your", and no imperative aimed at someone (« Installez », "Install"). Documentation describes: the subject of a sentence is the tool, the file or the thing described. French procedures use the infinitive (« Installer la CLI : »), English ones a neutral form ("The CLI is installed with:", "Installation:"). No "simply", "just", "easily", « il suffit de », « facilement » either: they are false for the reader who is stuck.

**One useful fact, then stop.** A run of short sentences of the same shape, each restating something obvious ("X is added to an existing project. It reads your folders. Your framework keeps its configuration."), is filler however clean each sentence is. Keep the one sentence that tells the reader something they did not know, and write it densely.

**Every sentence earns its place by what the reader does with it.** Before keeping a sentence, ask whether the reader, following the page, would miss it. Cut, without asking:

- an opening line that restates the title or the meta description (« Un site Next.js dont chaque page est un fichier MDX, vérifié au build. » under « Démarrage rapide »); a page may open on its first heading or snippet;
- what the tool prints by itself (« Le site est servi sur `http://localhost:3000`. »);
- reassurance about errors at the end of a step (« Une erreur de contenu arrête le build, avec son fichier et sa correction. »): diagnostics have their own page, and the reader meets them on screen;
- a sentence another page already says, unless the reader needs it here to act;
- a pointer to a distant page: a parenthetical link (« … ([Next.js](/docs/nextjs#routes)) »), « Le détail est dans [X] », « Détails dans [X] », a teaser snippet of what another page covers (two `import` lines from generated modules on the installation page), a line listing other commands « (Ligne de commande) ». A reader who does not yet know the term learns nothing from it. Link only where a word of the sentence is the natural link (« Les utilitaires de [Tailwind] peuvent suivre les mêmes tokens. »), or for the one onward step a page leads to; when cutting the link leaves an empty sentence, cut the sentence;
- a spatial reference (« ci-dessous », « ci-dessus », « plus bas », "below", "above"): the snippet or list simply follows, and a section is named by its heading. Text is read on screens of every width and by tools that drop the layout;
- a line about the site's own interface (« Le gestionnaire choisi dans un onglet vaut pour toute la documentation. »): content describes the tool, not the tabs it is shown in;
- an internal constant or benchmark (thresholds, chunk sizes, timings) unless the reader sets it.

What stays is what changes what the reader types or decides. An index page such as `/docs` stays a title and its list of links: too much text kills the text.

**Meta descriptions speak to a person.** At most 160 characters, the essential within the first 120, and as few words as carry it. Underneath, they answer who the page is for, what bothers them and how the page settles it; that structure stays invisible. No visible template ("For X: …", « Problème : … ») and no shape repeated from page to page: « Ajouter figatellultimate à un projet Next.js qui publie déjà du contenu. », « Pages orphelines, traductions oubliées : figatellultimate les repère avant la mise en ligne d’un site multilingue. » No feature list, no step count (« en sept étapes »), no "typed and checked", no clause stating the obvious ("…that give the site its look").

**Code explains itself in its comments.** A sentence above a snippet that lists what the snippet declares (« Tout se déclare dans `x.ts` : les langues, les collections… ») is cut. The snippet opens with its file path as a comment (`// figatellultimate.config.ts`) and carries very short comments on the lines that need one (`// une seule route pour toutes les pages`). Prose around it keeps only what the code cannot show: a consequence, an error, a link.

**Snippets that show, not sentences that tell.** Each file the reader edits gets its own snippet whose first line is a comment naming the file (`// package.json` in a `json` block, since Prettier adds to `jsonc` a trailing comma that `package.json` rejects; `# .gitignore` in an `sh` block, the conventional fence for files the highlighter has no grammar for), never a sentence such as « Alias dans `package.json`, et `.figatellultimate/` dans `.gitignore` : ». A correspondence (a path and its URL, an input and its output) is written with arrows (`content/pages/index.mdx` → `/`), never « est », as a plain list under the snippet it illustrates, introduced by one sentence (and a subheading when it deserves one, « Montage automatique des URLs des documents »). Not a callout: a callout is for a warning or a tip, not for content.

**Prose names only what the snippets show.** A function or module named in a sentence of a tutorial or guide appears in a snippet on the page, imported, where the reader meets it naturally. An optional extra that no snippet uses (« `compileWithHeadings` extrait aussi les titres ») is cut from a tutorial; it belongs on the reference page that shows it in code. Internal plumbing stays out of user documentation altogether.

**Tutorials follow the reader's order and end running.** Configuration comes right after installation, before content. The last step shows how to run the result, with a subsection each for development (the watch mode) and production (build, then serve).

**Every snippet is checked against the code.** Before publishing a snippet, compare it with the real API (the generated types, the package's exports) and with what the scaffold the page starts from creates: a `create-next-app` project ships an `app/page.tsx` that a root catch-all route conflicts with, so the route's snippet says it replaces it, on its first line.

**Lists where the reader scans.** Prerequisites, supported versions and requirements are a short bullet list, never a paragraph. A version is written as a constraint, « Node.js ≥ 24 », never « Node 24 ou plus récent ». Only what could stop the reader is listed: a hard constraint they may not meet (« ESM uniquement (`"type": "module"`) »), never the obvious (« npm, pnpm, Yarn ou Bun »).

**Snippets paste and run.** Every identifier a snippet uses is imported or defined in it, or in an earlier snippet of the page shown with its file path (`// lib/site.ts`); a reader copying it gets no undefined name. An import from the application's own modules (`import { sections } from '@/lib/sections'`) brings that module's snippet too, down to the library's factories: a route that rests on an unseen `siteKit` cannot be written from the page. Every command runs where it stands: a build placed before the configuration exists fails (« No config file »), so it moves after it. A reference table of component or function names alone is replaced by one snippet that uses them, plus a sentence naming the others.

**Jargon defined once.** A term the project uses with a precise meaning (an entry's « clé ») is defined in one sentence by example, where the reader first needs it, and other pages use it as defined. An internal API name (`skeleton`) is not a heading or a concept in prose: the heading names what the reader sees (« Clés du contenu »), and the API name appears in code.

**One word per thing.** A thing keeps the same name across pages and languages (« article », never « billet » on one page and « article » on the next).

## Headings

Short, in sentence case, naming the section's subject with a noun. Tasks and tutorial steps take an action noun, never a verb: « 1. Initialisation », « 2. Installation », « 3. Configuration du projet », « Création d’une page », "Project configuration", "Page creation"; never « Créer le projet », « Installer figatellultimate », "Install the CLI". Concepts take a noun phrase without a leading article ("Search index", « Index de recherche »). Never an explainer heading ("How it works", "What you get", "Where the page lands", « Comment ça marche »), a question, a count ("Five reasons"), a conclusion, an emoji, or a gerund at the start of an English heading. Details and examples from Google's guide, Vite, Next.js, React, Tailwind and Stripe are in `references/structure.md`.

## Editorial pages

The home page and landing pages follow `references/landing-pages.md`: a first sentence that says what the project is and for whom, a concrete proof (a command, a snippet, a screenshot) before any claim, sections that each show one capability with an example, one call to action. The journalistic rules (understatement, evidence before claims, no summing-up lines) apply with most force there, because marketing copy is where generated text is most recognizable.

## The scanner

`scripts/slop-scan.mjs` reads Markdown and MDX (prose only: frontmatter, code blocks, inline code, JSX tags and URLs are skipped) and reports, per line, the patterns of `references/anti-slop.md` a machine can find, in French and English: inflated and filler words, announcements, staged contrasts, negative definitions, colon chains, em dashes, long sentences, spatial references (« ci-dessous », "below"), pointers to other pages (« pour en savoir plus », "see the"), vague link text, and headings that explain, ask, run long or start with a verb.

```sh
node .claude/skills/docs-writing/scripts/slop-scan.mjs examples/next/content/pages
node .claude/skills/docs-writing/scripts/slop-scan.mjs page.mdx --summary
node .claude/skills/docs-writing/scripts/slop-scan.mjs page.mdx --strict   # exit 1 on any finding
```

A finding is a question, not a verdict: "never" is right where a reader would expect the opposite, a colon is right before a list. Justify each one you keep. A page with no findings can still be empty; the judgment passes decide.


The scanner stays primitive on purpose: a few patterns, no ambition to catch everything. The real filter is the judgment passes below, done without mercy: every page, every sentence, every heading and every table cell is read as if it had to justify its place. A page that passes the scanner is not done; it is done when a reread finds nothing left to cut, clarify or show instead of tell.
## Judgment passes

Read the whole page once for each, fixing as you go:

1. **As the reader**, straight through, noting where you had to read a sentence twice. Those sentences are the ones to split.
2. **Headings alone**, in order: they name subjects, one grammar per kind, no two alike.
3. **First sentences** of each paragraph: no three in a row with the same shape or opening words.
4. **Last sentences**: delete every summing-up line, slogan or epigram.
5. **Claims**: every adjective of quality ("fast", "simple", "accessible") is either backed by a fact in the same sentence or removed.
6. **Aloud**: triplets, staged contrasts and colon chains are easy to hear.
7. **Against the mirror**: the other language says the same things, with the same headings, in its own idiom.

When a passage still reads as generated and no rule names why, describe the fault in one sentence and add it to `references/anti-slop.md`.

## Sources

The catalogue draws on Wikipedia's "Signs of AI writing", practitioners' anti-slop guides, Google's developer documentation style guide, the Diátaxis framework, The Economist's style guide via the journalistic-writing-style skill, and the documentation of well-known projects. All are listed in `references/sources.md`.
