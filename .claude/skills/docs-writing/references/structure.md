# Page types, headings and openings

## Contents

1. Page types (Diátaxis)
2. Headings
3. Openings
4. Paragraphs, examples, lists and tables
5. Two languages
6. Long pages
7. Depth
8. What well-known projects do

## 1. Page types

Diátaxis sorts documentation by what the reader is doing. A page serves one of these needs; when it serves two, split it or separate the parts with headings that make the switch obvious.

| Type | The reader | The page | Voice |
|---|---|---|---|
| Tutorial | is learning, follows along | a complete path to a working result, every step shown, a visible check after each | addresses the reader at each step (« Lancez », "Run"); steps headed by action nouns in French (« Installation »), imperatives in English ("Configure the project"); no options, no detours |
| How-to guide | has a goal, knows the basics | the steps to reach one goal, with the variations that matter | addresses the reader where they act; title says the goal (« Ajouter la recherche à un site Next.js ») |
| Reference | looks something up | every option, type, default and error, in a consistent order, usually a table | neutral, present tense, no advice |
| Explanation | wants to understand | the design, its reasons, the alternatives rejected, the limits | discursive prose, no procedure |
| Troubleshooting | has a symptom, wants it gone | one entry per symptom: what the reader sees, the cause in one sentence, the fix | the symptom in the reader's words (« Vous modifiez une page »), the fix as an imperative; headings name the symptom (« Recherche indisponible ») |
| Editorial page | arrives, decides whether to stay | what the project is, its problems settled, for whom, a way in | see `home-copywriting.md` |

Signs a page mixes types: a tutorial that stops to list every option (move them to the reference and link), a reference table cell that tells a story (move it to an explanation), a how-to guide that opens with three paragraphs of design history (cut to one sentence and link).

A quick start is a tutorial: one path, the default choices, a working result at the end.

### Troubleshooting

A documentation needs one troubleshooting page: a reader arrives with a symptom (an error in the editor, a page missing in production, a search box that says it is unavailable), not with the name of the feature behind it. The page is indexed by symptom, so that the reader recognizes theirs in the table of contents.

- **What goes there**: what goes wrong around the tool, where its own messages do not reach or do not explain the cause: the generated code not built yet in a fresh clone, a mode that hides drafts, a step run in the wrong order, a setting of the framework or the host, an editor extension that interferes. Each entry comes from a real case: an issue, a question asked, a failure met while building the site. Never invented.
- **What stays out**: what the tool already explains when it happens. A diagnostic that says where, why and how to fix is not repeated; the page covers the cases where the reader does not see one, or sees one that points elsewhere.
- **Each entry**: a heading naming the symptom as the reader meets it, a noun phrase or the message itself in code (« Module `#figatellultimate/pages` introuvable », « Page absente en production »); then the three beats of `human-tone.md` (« Situation, problem, solution »): what the reader sees, quoted from the screen when there is a message; the cause, in one sentence; the fix, as the command or the snippet to write, with its file. No « vérifier que… » list of guesses: one cause, one fix, or the two or three real causes each with its sign.
- **Order**: the reader's path, from installation to development, build, deployment; within a stage, the most frequent first.
- **One fact, one page**: a pitfall of one feature stays on that feature's page, under its own heading; the troubleshooting page holds the symptoms whose cause is not where the reader would look. When an entry needs a fact another page explains (the search index is built after the site), it keeps one sentence of it and the fix, never the explanation.
- **Mascots**: `casu-martzu`, the bug, is this page's Corsicamon (`mascots.md`): a mini where a reader would ask « pourquoi ça ? », at most one per entry, and often none.

### Overview

A documentation of twenty pages needs a first one that presents the others (`docs/overview.mdx`, « Présentation »). Its reader knows the product's name and little else, and asks two things: what do I gain here, and where do I go? It is neither the home page, which convinces, nor the installation, which starts the work.

- **Value before the plan.** It opens on what the tool does with one file the reader writes, shown whole (the post’s page, its place in the category list, its line in the feed), then on one real message of the build. « Cette documentation comprend… » comes after, or never. The first paragraph says that in words, and each line of the diagram repeats it: a comment that only makes sense once the rest of the documentation is known (« sa carte », « son annonce ») is rewritten until a newcomer can read it alone.
- **Two pages, then a choice.** It names the two pages that are enough to start, then the entries of the readers who are elsewhere (an existing project, an option to look up, a failure).
- **Rows say a need, never a page's subject.** « Classer les articles par catégories, tags, auteurs et séries » leads to « Blog »; « Tout sur le blog » says nothing. A need comes from the page's own questions and meta description, so it is true of the page.
- **Sections follow the life of a site** (content, look, readers, code, release), each opened by one sentence that says why its reader gets there, not what the section contains.
- **The only page of links.** Every other page stands alone; this one links them all, each under its own title (checked by `tooling/__tests__/example-docs.test.ts`): a page added or renamed is added or renamed here.

## 2. Headings

Headings are read alone more often than the text: in the table of contents, in search results, when skimming. Read them in sequence with no body; they must tell the reader what each section covers.

Rules, from Google's developer documentation style guide unless noted:

- **Sentence case** in English ("Search index", not "Search Index"). French uses sentence case anyway.
- **Tasks and steps**: in French, an action noun: « Initialisation », « Installation », « Configuration du projet », « Création d’une page ». In English, an imperative, as Tailwind writes them: "Install the packages", "Configure the project", "Create a page", "Run the site". An English action noun ("Page creation") reads as translated, and a French infinitive heading (« Créer une page ») as a to-do list. Never a gerund (Next.js's "Creating a layout").
- **Concepts and reference sections**: a noun phrase without a leading article. English "Search index", "Precedence", "Options"; French « Index de recherche », « Priorité », « Options », never « Les options » or « Le client ».
- **Short and front-loaded**: one to five words for most sections, never past 60 characters (the OQLF's ceiling, eight to ten words); the word a reader scans for comes first. Vite's and Rust's headings rarely pass four.
- **No leading article**: none of Astro, Next.js, Vite, React, Svelte, Stripe or Tailwind starts a heading with « Le », « La », « Les », "The" or "A"; the OQLF advises dropping the leading determiner too.
- **Siblings share a grammar** (MDN): the h3s under one h2 are all steps (action nouns in French, imperatives in English), or all noun phrases. A single subsection is kept only as a signpost for something a reader looks for by name (« Séries » under « Taxonomies », « Montage automatique des URLs des documents » under a tutorial step); otherwise it is folded into its parent, its first sentence front-loading the subject (`sort` vaut `relevance`…, not « ### Tris »), or raised a level when it is not part of its parent (« Slots et tokens » under « Composants »).
- **Not** a question ("Why Rust?" works on a home page, not in a guide), an explainer ("How it works", "What you import", "Where the page lands"), a count ("Three ways to..."), a claim ("Search just works"), an emoji, a link, or trailing punctuation.
- **Code in headings** only with a noun that says what it is: "The `searchable` option", not "`searchable`". Google's guide asks to avoid code in headings when possible.
- **Numbered steps**: in a tutorial or quick start, numbering the step headings ("1. Create the project") is acceptable and common (React uses "Step 1:"); elsewhere, let the hierarchy carry the order.
- **No skipped levels**, one h1 per page, and no section heading that repeats the page title.
- **Optional sections** say so first: "Optional: add a theme" (Google's form), « Facultatif : ajouter un thème ».

Before and after, from documentation like this project's:

| Before | After | Why |
|---|---|---|
| Where the page lands | Output folder | explainer heading |
| What you import | Imports | explainer heading |
| What wins over | Precedence | explainer heading, vague |
| Wiring the bridge | Connect the generated code | gerund, metaphor |
| Getting Started With Search | Add search | title case, gerund |
| Continuously | Watch mode | an adverb names nothing |
| Turnkey blog building blocks | Blog components | inflated |

## 3. Openings

The h1 says what the page is about; the first sentence says what the subject is or what the reader will do. Projects whose documentation is admired open the same way:

- Definition first. Vite: "Vite ... is a build tool that aims to provide a faster and leaner development experience for modern web projects." Astro: "Astro is a JavaScript web framework optimized for building fast, content-driven websites."
- Mechanism first. Tailwind: "Tailwind CSS works by scanning all of your HTML files, JavaScript components, and any other templates for class names..."
- Task first. Stripe: "Create a payment page on your website with Stripe Elements and the Checkout Sessions API..."

Avoid the meta opening ("This page will guide you through...", which Next.js and React use and which adds nothing the title did not say), the welcome ("Welcome to..."), the history ("Since its first release..."), and the promise ("In a few minutes you will..."; say what the reader will have instead).

A reader lands on any page from a search (Mark Baker's *Every Page is Page One*), so a page must make sense on its own. The h1, the meta description, the sidebar and the breadcrumb already give that context; the opening does not restate it, and a page may start on its first heading or snippet.

The first paragraph, when there is one, is one to three sentences, each carrying a fact. A long page's may say the path it follows and what the reader may skip (see « Long pages »). Prerequisites, if any, come right after it as a bullet list, one requirement per item.

## 4. Paragraphs, examples, lists and tables

- **One topic per paragraph**, two to five sentences. A paragraph of one long sentence is a sentence to split.
- **The example follows the claim** it illustrates, immediately. Real code from the project, runnable, complete enough to copy; no `foo`, `bar`, `my-thing` unless the name is truly arbitrary.
- **Code before prose** when the reader will copy it; prose before code when they must understand it first.
- **Tables** for anything with three or more parallel attributes (option, type, default, description). A table cell holds a phrase or one sentence; a cell with a semicolon and a parenthesis is prose in the wrong place.
- **Lists** for steps in order (numbered) or parallel items the reader scans (bulleted). Each item starts with its own words, not a bold label.
- **Admonitions** (note, warning) are rare: one per page at most, for something that will hurt the reader if missed. A note that is merely interesting belongs in the text or nowhere.
- **Links** sit on the words that name their target, inside a sentence that has its own point (« Les utilitaires de [Tailwind](...) peuvent suivre les mêmes tokens. »). Never "click here", « cliquez ici », "this page", and never a sentence that exists only to send the reader elsewhere ("See X for more", « Pour en savoir plus, consulter X », « Le détail est dans X »): Astro, Next.js, Vite and Stripe write them several times per page, and they are the first lines a reader skips.
- **Versions** are a constraint, written the same everywhere: « Node.js ≥ 24 ». Observed elsewhere: "20.19+" (Vite), "Minimum Node.js version: 20.9" (Next.js), « `v22.12.0` ou supérieures » (Astro), several forms on one page; pick one notation for the site.
- **Code blocks name their file**: on the first line as a comment here (`// app/layout.tsx`, `# .gitignore`); Next.js uses a fence title, Astro, Vite and Tailwind a label line, Svelte and Stripe only the prose. A snippet is complete enough to paste: MDN's guide warns that "users _will_ copy and paste your example".

## 5. Two languages

When a site has French and English pages for the same content:

- The same facts, the same sections, the same examples. A reader switching language mid-page lands in the same place.
- Each version written in its own idiom, not translated word for word. French prefers fewer nominal chains and more verbs than literal translations produce; English prefers shorter sentences than literal translations of French produce.
- Terms of the domain fixed once per language and used consistently (`collection` stays « collection »; a UI label is quoted as the UI writes it in that language).
- French typography (no-break spaces, typographic apostrophes, « » quotes) in French text only; code, inline code and URLs keep their own syntax.

## 6. Long pages

**Past 3,000 words, code included, a page is cut by subject**, in both languages, without waiting to be asked: a reader looks for one option among twenty sections. `example-docs.test.ts` refuses a longer one. What is about to go over is cut in the pull request that adds to it, never trimmed of facts to fit.

- **Cut where a part is read by itself**: each page answers one question, under a title of its own. Two halves of one task stay together.
- **The old address still opens**: its page stays, and names the new ones under the old anchors, since what follows `#` never reaches a server and no redirect can sort the sections. With the overview, it is the only page to link others of the documentation. The first cut writes that exception in `example-docs.test.ts`.
- **The reading order, the search, the published skill and the READMEs** follow the parts to their new page.

Under that length, what makes a page tiring is an order with no reason, the « fourre-tout ». The configuration page's 21 sections were each right, yet they mixed the site's settings with the collections' options, and drafts hid under a table of options.

**Find the thread first.** Ask what the reader's thing goes through, and order the sections along it. For the configuration it is a document: where it is stored (locales, collections, files), its address (URLs, routes), what it holds (metadata, MDX, code, images), what ties it to the others (taxonomies, related entries, folder pages, navigation), what is published of it (drafts, deindexing, LLMs). An order by package, by date of addition or by the option's place in the types is the tool's, not the reader's.

To test a thread, write beside each section the one question it answers along the path (« où ? », « à quelle adresse ? », « avec quoi dedans ? », « relié à quoi ? », « visible par qui ? »). A section answering two of them holds two subjects: the images' checks answer « avec quoi dedans ? », but the image a folder borrows from its newest post belongs to the folder pages. A section answering none is a leftover to place, never a « Divers » at the end. The groups stay in the writer's plan: no « Partie 2 » heading, no summary of the plan on the page.

- **The shortest path comes first**: what is enough for most readers (the presets) opens the page, the details follow.
- **Each subject sits where the reader looks for it**, not where its option is declared: the fields translations share go under the locales, though `shared` is an option of a collection.
- **A subject someone looks for by name has a heading.** Read the table of contents alone, looking for five settings: each must be found without opening a section.
- **A section holding several subjects gets subheadings**: the normal case, the exception, the mistake the build catches (« Extensions », « Longueur des noms », « Dossier généré »). One idea needs none.
- **Two questions of a mascot in one section** mean two subjects: raise one to its own section.

**Say the thread, lightly.** Moving sections is half of the work: a good order the reader cannot see still reads as a list. Two means, and no more:

- an opening of one or two sentences, which says the path and what the reader may skip: « Cette page suit vos documents, de leur dossier à leur publication. Pour un site courant, avec des pages et un blog, les préréglages suffisent souvent, et vous lirez le reste le jour où vous voudrez changer un réglage. »
- a passing sentence or two where the page changes subject, on a handful of sections, never on all. It starts from what the reader has just read and states a fact that holds without the transition: « Un dossier range chaque article à un seul endroit. Les taxonomies le rattachent aussi à des tags, à des auteurs ou à une série. »

A passing sentence is a hinge: its first half stands on what is known, its second opens what comes. The hinges that worked, each from a real relation between the two subjects:

| Relation | Passing sentence |
|---|---|
| what the last subject cannot do | « Un dossier range chaque article à un seul endroit. Les taxonomies le rattachent aussi à des tags… » |
| the part, then the whole | « Une collection donne une adresse à chacun de ses documents… Quelques choix valent en revanche pour tout le site… » |
| a state reached, then the next decision | « Une fois le document servi à son adresse, son frontmatter décide de ce qu’en montrent les onglets… » |
| the place on the page or in the file | « Sous le frontmatter, le texte s’écrit en MDX… » |
| the default, then the exception | « Par défaut, chaque document est publié… Vous pouvez en garder certains à l’écart… » |

Vary the relation from one hinge to the next; that, more than the wording, keeps the page from sounding mechanical. Find the relation before the sentence: when none comes, the two sections may be in the wrong order, or simply need no hinge. Never invent a fact to make the link: « beaucoup de lecteurs passent par la liste d’une catégorie » was dropped before the folder pages, since nothing showed it. And read the hinge with the sentence that follows: « Le bloc `urls` règle… » twice in a row says one thing twice.

The same movement serves inside a section: the definition, its example, then the mascot's question. A question placed before the definition (« Mes articles sont rangés par année… » before saying what a collection is) asks about a thing the reader has not met.

The test of a passing sentence: remove it. If only the link is lost (« Voyons maintenant les taxonomies. », « Passons à la publication. », "Now that..., let's..."), it was an announcement: cut it. If each section opens on the same turn of phrase, the page reads as a robot's: keep the ones at the real turns. A section that opens on a mascot's question or on its own definition needs none.

**Move, then reread.** Reorder with a script that checks that every line is there once, in both languages, and commit no rewriting hidden in the move. Then read the whole page in its new order for what the move broke: a term used before its definition, « cette option » whose option is now elsewhere, a fact said twice, links to a renamed heading (`git grep '<page>#'`).

## 7. Depth

A page can be well ordered, well written, and still shallow: it names each option and never says when to want it. Depth is measured by the reader's situations the page answers, not by its length.

**An option deserves more than its row** when a reader would not guess its use from its name. Look for them in the tables: for each row, ask « dans quel cas ? ». If the answer takes more than the cell, it is a missing section. On the configuration page, `mounted: false` said « aucune page, contenu lu par les fonctions générées seulement »; its section starts from customer reviews shown on the home page. `route`, `reserved` and `menus` hid the same way. Search the other direction too: every option a snippet shows must be explained beside it, or leave the snippet.

**The full shape of an answer**, of which a section takes what it needs and never the five by duty:

1. the situation, in the reader's terms (« Une page de contact a souvent sa propre mise en page… »);
2. the setting, in a snippet that holds nothing else;
3. what it gives: the address, the menu, the file tree, the message on screen;
4. the mistake the reader will make, and what the build answers;
5. a page of this site where it can be seen.

Most shallow sections stop at 2. Point 3 is the one to add first: a tree or an output says in four lines what a paragraph describes badly.

**Pick the illustration by what changes:**

| What the setting changes | Show |
|---|---|
| where files go | two trees, before and after |
| an address | `file → address`, as a comment in the snippet |
| what a page shows | a table, what is written beside what is displayed |
| an order, a menu | the folder, then the menu it gives |
| a choice made by a calculation | the calculation on four lines of data (the related entries' scores) |
| a refusal | the real message, with `valid` and `invalid` tabs |

**Facts are run, not remembered.** Copy the example into a git-ignored folder (`.tmp/`), make the mistake, and paste what the build prints. The message you expect is often not the one printed: one folder too many answers `unknown-locale`, not a depth error. Read the function that returns a value before saying how many things it returns: « trois préréglages, chacun avec ses taxonomies » was true of one.

**Open on the reader's event, not on the tool's file.** « Messages » began with how keys are derived, then the schema; nobody arrives with that question. It now begins with « J'ajoute un dossier à mon blog, il faut aussi que je touche aux messages ? »: the tree with the new folder, the build's refusal, the lines to add. The schema comes after, once the reader has a reason to want it. For each page, write the event that brings someone there (a folder added, a file renamed, a site just created, a brand's color to set) before writing its first heading.

**One small set of data, carried through the page.** Four posts with their tags and authors are enough to show a filter, its counts, two values checked together and an empty intersection; the reader checks each result by eye. Run them through the real function and paste what it returns: the counts next to a filter turned out to announce the size of the list *if* that value were checked too, which no reading of the types said.

**Try the example at its edges before publishing it.** Examples copied from page to page were wrong exactly there:

| Edge | What the page now says |
|---|---|
| zero and a million | in French, zero takes the singular (`one`) and a million its own form (`many`) |
| the night | a color set on `:root` replaces the dark value too: the snippet gives both |
| both languages | an address the two languages use is not redirected by a migration: it changes language |
| an option that replaces | `metadata: { noindex }` would drop the preset's other fields: « ajoutez … aux `metadata` » |

**Use the names the reader has on disk.** A snippet about a created site names the files the scaffolder writes (`site.ts`, `lib/site.tsx`), and says first that they are already there. Create a site in `.tmp/` and compare.

**A table groups what is looked up together.** Fifteen components in one table are fifteen rows to read; under « Navigation », « Articles », « Contenu », the reader opens one. A table that only lists (options, slots, factories) goes after the uses, at the end of its section or of the page. A table that decides (« développement / en ligne / moteurs ») replaces three paragraphs and goes first.

**A breakdown is told in the order it is lived**: what is on the screen, word for word when it is a message, then the cause in one sentence, then the gesture. The title is the symptom (« Couleurs illisibles la nuit »), never the cause, which the reader does not know yet.

**What to cut while deepening:** a fact said before the example, in the example, then after it. Keep the example and one sentence. A warning repeated from one section to the next stays when it names that section's own field, and goes when it is word for word the same.

**Vary the question.** Read the mascots' questions alone, in a row. Twenty « …, est-ce que je peux… ? » make twenty good questions sound like one: turn some into « Faut-il que… », « Et si… », a plain statement with a question mark, as people speak.

## 8. What well-known projects do

Observed on the documentation and home pages of Astro (French and English), Vite, Tailwind CSS, React (French and English), Stripe (French), Svelte, Next.js and Rust (December 2026):

- Section headings are short noun phrases or imperatives, mostly one to four words. Next.js is the exception, with gerunds throughout ("Creating a layout", "Linking between pages").
- Sentence case dominates in headings; several projects still title-case their h1 ("Getting Started").
- Documentation pages carry almost no marketing adjectives; home pages carry many (Astro's "world's fastest", Rust's "blazingly fast", Svelte's "breathtakingly concise"). The useful lesson is the docs' restraint, not the home pages' excess.
- Procedures are numbered imperatives (Tailwind: "Create your project", "Install Tailwind CSS", "Configure the Vite plugin"; Stripe French: « Installer la bibliothèque Node de Stripe », « Créer une session Checkout »).
- French documentation addresses the reader (« vous » in Astro, React, Python, PostgreSQL and Stripe), with infinitive headings (« Installer Astro », « Ajouter React à un projet existant ») or imperative ones (Stripe's « Créez une page de paiement »). This project addresses the reader where they act, as they do, and keeps action nouns for French headings.
- Measured sentence by sentence (React, Astro, Python, PostgreSQL, Tailwind, Stripe; December 2026): 14 to 22 words on average, 19 to 47 % of sentences with a connective, 13 to 81 % addressing the reader, 0 to 15 % opening on code. The tic to avoid from them is the chain: Astro's English guide writes "you can" fifty times on one page.
- Pointer sentences ("See the TypeScript reference page for more information.", "Learn more about...") appear several times per page on Next.js, Vite and Astro.
- Home pages pair one call to action ("Get started") with an install command shown on the page.
