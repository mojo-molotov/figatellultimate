# The faults of generated prose, and their fixes

Each section names a fault, says why it reads as generated or why it fails the reader, lists what to look for in English and French, and says what to do instead. The lists are examples, not a closed set: use the reason to judge a phrase that is not listed. Sections marked *scanner* are also flagged by `scripts/slop-scan.mts`.

No single sign proves anything; Wikipedia's guide insists that its signs are descriptive and weak alone. What marks a page is their density, and what matters is not whether a machine wrote it but whether a reader gets through it.

## Contents

1. Structure: negative definitions, colon chains, stacked appositions, uniform shape, summing-up lines, announcements, register, filler runs, one idea read as short, code as the subject, pseudo-precision, calques and trailing clauses, impersonal answers, rule of three
2. Words: inflation, filler, false ease, stiff verbs, jargon, figures of speech
3. Contrasts and framing: staged contrasts, staged reveals, borrowed authority, importance claimed at the end
4. Headings and lists
5. Typography and mechanics
6. Examples from this kind of documentation

## 1. Structure

### Negative definitions *(scanner)*

Describing a thing by what it is not or never does: "no server, no external service", "an excerpt is the page's text, never a command", "nothing loads before the first query", « ni serveur, ni service externe », « jamais une erreur », « rien ne se charge », « sans rien charger », « aucun frontmatter ne dit ». In small doses it reassures; in every paragraph it makes the reader rebuild the positive statement in their head, and it sounds defensive.

Look for: never, nothing, no ... no, without, not ... but, none; jamais, rien ne, ni ... ni, sans, aucun, aucune, ne ... que, pas de.

Do instead: say what happens. "The index is a set of static files the browser downloads" instead of "no server". Keep a negative only where a reader would assume the opposite (a cache that is *not* shared between users, a step that does *not* need a restart), and then once, in its own sentence, with the reason.

### Colon chains *(scanner)*

A colon used as a universal connective: `fact: consequence`, `name: definition: example`, sometimes three in one sentence. Dense technical prose written by models (and by tired engineers) leans on it because it lets a sentence keep going without choosing a relation. The reader must guess whether the colon means "because", "so", "for example" or "namely".

Look for: two or more colons in a sentence, or more than one per paragraph. In French, the no-break space before the colon makes it look lighter on screen than it reads.

Do instead: choose the relation and write it ("because", "so", "for example", « donc », « parce que », « par exemple »), or split the sentence. Keep the colon for what it does best: introducing a list, a code block, a quotation, or a single explanation at the end of a sentence.

### Stacked appositions and asides *(scanner, through sentence length)*

"`--locale-folders` is for builds that write every language in its own folder, the default one included, as next-intl does." "Each result is named by its title, its location and its date, short to hear from one arrow to the next; its excerpt is its description, read after a pause." Every comma adds a qualification; by the fourth, the subject is lost.

Look for: sentences over about 35 words; more than two commas between the subject and the end; parentheses inside a sentence that already has a colon.

Do instead: one fact per sentence. Move the qualifications that matter into their own sentences and drop the rest. Read the sentence aloud: if you need to breathe twice, split it.

### Uniform shape

Every paragraph built the same way (claim, one sentence of support, one example), every list item opening with a bold label and a colon, every section the same length. The uniformity is the strongest structural tell of generated text.

Do instead: let each paragraph and section take the shape its content needs. Vary where the main idea sits. In a list, start each item with its own sentence; keep bold for a term defined once.

### Summing-up lines

The last sentence of a paragraph or section that restates it with bigger words, turns it into a slogan or a balanced epigram ("Write once, run everywhere.", "Simple by default, powerful when you need it.", « Moins de code, plus de contenu. »).

Do instead: stop when the point is made. If something is still needed, it belongs in the body.

### Announcements and meta-commentary *(scanner)*

Sentences about the text instead of its subject: "In this guide, we will...", "This page explains...", "As mentioned above", "Let's dive in", "It's worth noting that", "Note that", "Keep in mind", "Here's the thing"; « Dans ce guide, nous allons », « Cette page présente », « Comme vu plus haut », « Il est important de noter », « Notez que », « Il convient de souligner », « À noter : ».

Do instead: delete the announcement and keep the statement. A page's purpose belongs in its title and first sentence, stated as what the reader will do ("Add search to a Next.js site"), not as what the page will do.

### Register: the reader where they act, the thing where it is described *(scanner, for the tics)*

Documentation that never addresses the reader reads as generated: every sentence gets a tool or a file for its subject, procedures turn into passives (« Une page s’écarte par son frontmatter », "A page is left out by its frontmatter"), and the reader has to guess what they are meant to do. Native documentation addresses the reader on 13 to 81 % of its sentences, in French as in English. The opposite fault is real too: Astro's English guide writes "you can" fifty times on one page, and its French translation « vous pouvez » forty-nine times.

Look for, on the neutral side: a passive or a pronominal verb where the reader is the one acting; a step written as a description. On the addressed side *(scanner)*: two "you can" or « vous pouvez » in one paragraph, "allows you to", "lets you", « vous permet de », three « votre », « vos » or "your" in one sentence, and the French « on » (« on ajoute », « l’on peut »).

Do instead: address the reader where they act or choose, with « vous » and the imperative in French, "you" and the imperative in English: an instruction, a condition (« Si vous préférez… », "If you’d rather…"), an answer to the reader's question. Describe the tool with the tool as the subject. An article usually does the job of the possessive.

- Before: « Une page s’écarte par son frontmatter, un passage par la balise `<llm-exclude>` entourée de lignes vides. »
- After: « Pour écarter une page entière, ajoutez `llmExclude: true` à son frontmatter. Pour un seul passage, entourez-le de la balise `<llm-exclude>`, avec une ligne vide de chaque côté. »
- Before: "A page is left out by its frontmatter, a passage by the `<llm-exclude>` tag surrounded by blank lines."
- After: "To leave out a whole page, add `llmExclude: true` to its frontmatter. For a single passage, wrap it in an `<llm-exclude>` tag, with a blank line on each side."
- Before: "In the configuration, `splitRoutes` lets you choose between one route for every page and one route per base."
- After: "The configuration must say how the site spreads its pages across routes. With `splitRoutes: false`, one route serves every page. With `splitRoutes: true`, each base gets its own route."

### Filler runs

Short sentences of the same shape in a row, each stating something obvious: « figatellultimate s’ajoute à un projet existant. Il lit vos dossiers de contenu et génère le code que votre application importe. Votre framework garde sa propre configuration. » Every sentence is correct and the paragraph says almost nothing; the last one exists to close the triplet.

Do instead: find the one fact the reader needs and write it in one sentence: « La CLI lit les dossiers de contenu d’un projet et écrit dans `.figatellultimate/` le code qu’importe l’application. »

### One idea read as short *(scanner: uniform sentences, runs of one-sentence paragraphs)*

"One idea per sentence" is not "short sentences". Applied as a length rule, it gives juxtaposed sentences of eight to twelve words, none linked to the next, which a reader has to connect alone. Native references average 14 to 22 words per sentence, and 19 to 47 % of their sentences carry a connective (« donc », « mais », « pourtant », « alors », "so", "but", "still", "then"); this project's generated pages measured 11.5 words and 13 %.

Look for: four sentences or more of nearly the same length in a paragraph; three one-sentence paragraphs in a row; a paragraph where no sentence says how it follows from the previous one.

Do instead: keep one idea per sentence and group the sentences of one subject into a dense paragraph. Say how each follows from the last: a consequence, a contrast, a condition. Let a sentence run longer when its idea needs a condition and a result.

- Before: « Une page de dossier n’a pas de frontmatter. Sa meta description vient des messages du dossier, et la configuration est refusée si un niveau ne déclare pas ce champ. »
- After: « Une page de dossier n’a pas de frontmatter, donc sa meta description vient des messages du dossier. Si un niveau ne déclare pas ce champ, la configuration est refusée. »
- Before: "Facets combine with AND."
- After: "When a reader checks several facets, an entry has to match all of them."

### Code as the subject

A sentence opening on an option, a function or a package name, page after page (« `order` classe une page… », « `inherit: fr` reprend… », "`related` picks…"). It reads as a reference table written out as prose, and it hides who acts: 22 % of this project's generated sentences opened on code, against 0 to 15 % in the references.

Do instead: open on what the reader wants, then name the code that does it. « Pour placer une page parmi ses voisines, donnez-lui un `order`. », "To place a page among its siblings, give it an `order`."

- Before: « `inherit: fr` reprend du français tous les champs omis, partagés ou non. »
- After: « Pour reprendre tous les champs omis, partagés ou non, ajoutez `inherit: fr` au frontmatter de la traduction. »
- Before: "`related` picks, at build time, the entries of the same collection and language sharing the most terms."
- After: "At build time, `related` picks for each entry the ones that share the most terms with it, in the same collection and language."

### Pseudo-precision

A sentence that sounds exact and tells nothing: an abstract noun where an example would do (« une taxonomie ordonnée », "a closed list", « les formes d’un mot » left unexplained), a category named in place of the case (« la rubrique parente qui existe »), a term of art the reader has to decode (« racinisation », "stemming", "in a single hop"). It reads as precise to the writer, who knows what it covers.

Do instead: say the concrete thing, or give the example that makes the term clear.

- Before: « Une série est une taxonomie ordonnée. »
- After: « Une série est une taxonomie dont les termes se lisent dans un ordre. »
- Before: "Each language has its own index and stemming."
- After: "Each language has its own index, which knows that “post” and “posts” are the same word."
- Before (an answer on the home page): « Oui, figatellultimate a été pensé pour s’adapter à la taille du contenu, d’une page à des milliers. »
- After: « Oui. Chaque page de la liste du blog reste aussi légère avec mille articles qu’avec dix. »

### Calques and trailing clauses

Sentences built on the other language's syntax: an absolute participle trailing the sentence ("…the default one included", « …celle par défaut comprise »), a gerund meta description in English ("Building, checking in CI, changing the default language"), a French noun stacked on « de » the English way (« forme de chemin »), "whatever the blog's size", « en ET ». A translator's sentence, correct and foreign.

Do instead: write the sentence a native writer of that language would write first, then check that it carries the same fact. In English, meta descriptions and headings of tasks take the imperative.

- Before: "Building, checking in CI, changing the default language or adding a section from the terminal."
- After: "Build, check in CI, change the default language or add a section from the terminal."
- Before: « Une collection regroupe des documents de même forme de chemin. »
- After: « Une collection regroupe des documents dont les chemins ont la même forme, comme les articles d’un blog rangés par catégorie. »
- Before: "`/blog/news/page/2` holds five, whatever the blog’s size."
- After: "`/blog/news/page/2` holds five, however big the blog gets."

### Impersonal answers

The reader asks in the first person (« Est-ce que je dois connaître React ? », "Will my site keep up?") and the answer comes back about the tool, in the third person, with a qualification first (« Non, sauf en mode strict. »). The question was personal, so the answer reads as a press release.

Do instead: answer the person, in the second person, plainly first. Keep the exception for a later sentence, as a choice the reader can make.

- Before: « Non, sauf en mode strict. Une page écrite seulement en français est publiée en français. »
- After: « Non. Une page écrite seulement en français n’est publiée qu’en français. […] Si vous voulez chaque article dans chaque langue, un réglage le rend obligatoire. »
- Before: "No, except in strict mode."
- After: "No. A post written only in French is published only in French. […] If you want every post in every language instead, one setting makes it required."

### Prose where a list belongs

Prerequisites, supported versions, required settings written as a paragraph (« figatellultimate demande Node 24 ou plus récent. Node y exécute… Le projet doit être… npm, pnpm, Yarn et Bun conviennent tous. »). The reader scans for "do I have this?".

Do instead: a bullet list, one requirement per item, a reason only where the requirement is surprising.

### Architecture in user documentation

Explaining how the library is built inside: « Le cœur pur », « l’adaptateur confie à Content Collections… puis transmet le résultat au cœur », "the core reads no file". A user installing or configuring the tool does not act on that and cannot follow it.

Do instead: say what the user installs, writes, runs and gets. Internal design belongs in the code's own comments.

### Technical meta descriptions

« Un site Next.js dont les pages sont des fichiers MDX, typés et vérifiés, en sept étapes. » A meta description is read in search results by someone deciding whether to click. A list of technologies and qualities, or a step count, briefs nobody.

Do instead: one plain sentence on what the page lets the reader do: « Créer un premier site avec figatellultimate. » In English, the imperative ("Create a first site with figatellultimate."), never a gerund list.

### Rule of three *(scanner, for comparatives)*

Adjectives, nouns or clauses grouped in threes because three sounds complete: "typed, translated and verified", "fast, flexible and fun". Sometimes all three are true and needed; often one is padding. The scanner flags the sales line, three comparatives in a row ("Faster, smarter, cheaper."; « plus rapide, plus simple et plus sûr »), and none of the lists of nouns.

Do instead: count only the items that are true and different. Two is fine. One is often better.

## 2. Words

### Inflation *(scanner)*

Words that claim significance instead of showing it. English: powerful, robust, seamless(ly), blazing(ly) fast, cutting-edge, state-of-the-art, best-in-class, world-class, next-generation, revolutionary, game-changing, effortless(ly), elegant, delightful, magical, comprehensive, holistic, vibrant, pivotal, crucial, key (as an adjective of importance), plays a (key, vital, crucial) role, a testament to, stands as, serves as, underscores, showcases, unlock, empower, elevate, supercharge, streamline, leverage, harness, delve, tapestry, landscape, ecosystem (outside its technical sense), journey. French: puissant, robuste, fluide, performant, intuitif, révolutionnaire, de pointe, incontournable, ultime, sans effort, sans friction, clé en main (as praise), véritable, un atout, joue un rôle (clé, crucial, essentiel), témoigne de, s’impose comme, permet de (in chains), offrir une expérience, sublimer, booster, optimiser (as praise), un écosystème riche, au cœur de.

Do instead: the fact that would justify the word. "Robust" becomes what it survives ("a malformed URL gives a valid state"), "fast" becomes a measure or a mechanism, "intuitive" disappears.

### Filler and intensifiers *(scanner)*

really, actually, truly, very, quite, basically, essentially, fundamentally, literally, obviously, clearly, of course, indeed, in fact, honestly, at the end of the day, at its core, when it comes to, going forward, in today's; vraiment, réellement, véritablement, tout à fait, en effet, bien sûr, évidemment, clairement, totalement, parfaitement, littéralement, absolument, honnêtement, au final, au bout du compte, en fin de compte, force est de constater, quand il s’agit de, lorsqu’il s’agit de.

Do instead: delete. The sentence is stronger without.

### False ease *(scanner)*

simply, just, easily, easy, effortless, quickly (in a procedure), all you need is, it's that simple; simplement, il suffit de, facilement, facile, en quelques clics, en un clin d’œil, tout simplement, en quelques minutes (unless measured).

These are false for the reader who is stuck, and Google's style guide bans them for that reason. Do instead: give the steps; let the reader judge the ease.

### Stiff verbs and avoided copulas *(scanner)*

serves as, stands as, functions as, has the ability to, represents, boasts, features, offers, provides (where "has" or "gives" works), utilize, facilitate, enable (chains of), allows you to, lets you (chains of); fait office de, constitue, a la capacité de, se veut, propose (as filler), met à disposition, permet de ... qui permet de.

Do instead: "is", "has", "uses", "gives", « est », « a », « donne », « sert à ».

### Jargon and undefined terms

A term of art the reader may not know, used without a gloss; a package or framework name used as if familiar. Documentation needs its technical terms, but each new one is defined once, at first use, in plain words, then used consistently. Never introduce a synonym for a defined term: if the page says "collection", it never also says "content type".

### Figures of speech

Metaphors borrowed from building, war, sport or theater ("load-bearing", "the engine behind", "under the hood", "first-class citizen", "batteries included", "a love letter to"; « le moteur de », « sous le capot », « la cerise sur le gâteau », « le nerf de la guerre »). In documentation the reader must translate them back. Name the thing.

A deliberate image on an editorial page is fine once. A dozen are a style.

An idiom that is nearly right is worse than none, because the reader stops on it:

- Before: « sans restyler chaque composant », « de jour comme de nuit ».
- After: « sans restyliser chaque composant », « en thème clair comme en thème sombre ».

## 3. Contrasts and framing *(scanner)*

"Not X, but Y", "It's not just X, it's Y", "Not only X but also Y", "Y rather than X" where X was never in question, "No X. No Y. Just Z.", "You don't have an X problem. You have a Y problem."; « Pas X, mais Y », « Ce n’est pas seulement X, c’est Y », « Non seulement X, mais aussi Y », « Plutôt que X », « Plus de X, juste Y », « Vous n’avez pas un problème de X ».

They argue against a claim nobody made, to make a plain statement sound decisive. Do instead: state Y. If X is a real misconception readers hold, say so and say why it is wrong.

### Staged reveals *(scanner)*

A sentence that sells the next one: "This is the part most people miss", "Nobody talks about this", "Here's where it gets interesting", "Let me be clear", "The uncomfortable truth is", "Let that sink in", "This changes everything"; « Personne ne parle de », « C’est là que tout change », « La vérité, c’est que », « Et si je vous disais ». Two forms do it by punctuation alone: a question of a few words answered at once ("The biggest gain? The cache."), and a colon after a compliment ("The best part: it stays small.").

Do instead: delete the sentence and read what is left. If nothing is lost, it carried nothing.

- Before: "Here's what nobody tells you about the index. The best part? It stays small."
- After: the size of the index, as measured, or no sentence at all.

### Borrowed authority *(scanner)*

"Experts agree", "Studies show", "widely considered", "many developers"; « Les études montrent », « Beaucoup pensent », « Tout le monde sait », « Il est reconnu que », « de nombreux développeurs ». The scanner knows every phrase of the list but "many developers" and « de nombreux développeurs », too common in a plain sentence, and close forms ("research suggests", "many argue"). Do instead: name the source and what it found, with its link, or cut. "Studies show" followed by the link and the figure is a finding of the scanner to leave alone.

### Importance claimed at the end *(scanner)*

A clause hung on a fact to say that it counts: ", highlighting its importance", ", underscoring the need for"; « , soulignant l’importance de », « , témoignant de ». Do instead: end the sentence on the fact, or write the consequence the reader can check.

## 4. Headings and lists

### Explainer and question headings *(scanner)*

"How it works", "What you get", "What you import", "Where the page lands", "Why it matters", "What's next", "Getting started with X"; « Comment ça marche », « Ce que vous obtenez », « Pourquoi c’est important », « Et après ? ». They read as product copy and promise the section's point instead of naming its subject.

Do instead: a noun phrase for a concept ("Imports", « Imports »), an action noun for a task in French (« Import des composants »), an imperative for a tutorial's step in English ("Import the components"). See `structure.md`.

### Gerund and title-case headings in English *(scanner)*

"Creating a page", "Wiring the bridge", "Getting Started With Search". Google's guide asks for sentence case and no -ing verb at the start; Next.js and Vite do otherwise, and mixing styles inside one site is the real fault. Here, a tutorial's steps take the imperative, as Tailwind's do ("Create a page", "Run the site"), and concepts take a noun phrase.

### Headings with counts, conclusions, emoji or trailing punctuation *(scanner)*

"Five reasons to switch", "Search just works", "🚀 Quick start", "Options:". Rewrite as a plain subject.

### Bold run-in labels in lists

Every item opening with **Label:** or **Label.** followed by a sentence that repeats it. Start each item with its own sentence.

### Lists that should be prose, prose that should be a list

Three bullets of one short sentence each are a paragraph. Six options with a type and a default each are a table. Steps the reader performs in order are a numbered list. Choose by what the reader does with them.

## 5. Typography and mechanics

**Em dashes** *(scanner)*: generated English text overuses them, often with spaces around. Replace each by what it stands for: a colon, a comma pair, parentheses, a period. In French, the dash of an incise is rare in documentation; prefer commas or parentheses.

**Exclamation marks** *(scanner)*: none in documentation. One on an editorial page, at most.

**Emoji**: none in documentation headings or lists.

**Sentence length** *(scanner)*: the scanner flags sentences over 35 words, and paragraphs of four sentences or more whose lengths barely vary ("metronome rhythm"). Vary them, mostly by linking two sentences of one idea with a connective (see "One idea read as short").

**French typography**: a no-break space before `:`, `;`, `!`, `?` and inside « », written `&nbsp;` in an MDX body (the character U+00A0 in a frontmatter or a message), and the typographic apostrophe `’`. In this repository `tooling/__tests__/french-typography.test.ts` checks it; write it right the first time.

## 6. Examples

Each pair shows a passage as found in documentation like this project's, and a rewrite. The rewrites keep every fact.

**Negative definition and colon chain.**
Before: « La recherche tourne dans le navigateur du lecteur, sur un index construit depuis le HTML de votre site avec Pagefind : ni serveur, ni service externe. »
After: « La recherche tourne dans le navigateur du lecteur. Pagefind construit son index à partir du HTML de votre site, et le navigateur télécharge cet index comme n’importe quel fichier statique. »

**Two colons and a "never".**
Before: "Its code blocks are left out, and the code tabs' names with them: an excerpt is the page's text, never a command."
After: "Code blocks and code tab names are left out of the index, so that a result's excerpt is always a sentence from the page."

**Stacked appositions.**
Before: "`--locale-folders` is for builds that write every language in its own folder, the default one included, as next-intl does."
After: "Pass `--locale-folders` when the build writes each language to its own folder, including the default language. next-intl builds do this."

**Defensive negation.**
Before: « Les données et les corps sont des modules à part, chargés seulement quand une entrée est lue : lister mille billets ne charge jamais mille corps. »
After: « Les données et le corps de chaque entrée sont des modules séparés. Une liste de mille billets charge leurs données, et le corps d’un billet n’est chargé que lorsqu’un lecteur l’ouvre. »

**Explainer headings.**
Before: "Where the page lands", "What you import", "What wins over".
After: "Output folder", "Imports", "Precedence".

**Welcome line.**
Before: "Welcome to figatellultimate: your MDX files become a typed, translated site, checked at build time."
After: "figatellultimate turns folders of MDX files into a typed site. The build checks every page and lists each missing translation."

**Staged contrast.**
Before: "It's not just a search box, it's a complete search experience."
After: "The search box shows results as you type, with filters by collection and sorting by date."

**Prose that narrates the snippet below it.**
Before: « Tout se déclare une fois, dans `figatellultimate.config.ts` : les langues, les collections et leur grammaire de chemins, les taxonomies, la navigation et la source du contenu. » followed by the config.
After: no sentence; the snippet opens with `// figatellultimate.config.ts` and comments its lines briefly (`// langues du site, et celle par défaut`).

**Verb headings for steps, and a sentence where a snippet belongs.**
Before: « 5. Importer le code généré » then « Alias dans `package.json`, et `.figatellultimate/` dans `.gitignore` : » and a bare JSON block.
After: « 3. Configuration du projet », right after the installation, then a `json` block opening with `// package.json` and an `sh` block opening with `# .gitignore`.

**"Is" for a correspondence.**
Before: « Le chemin d’un fichier donne son URL : `content/pages/index.mdx` est `/` ».
After, under the page's snippet, a subheading « Montage automatique des URLs des documents », one sentence, then a list: « `content/pages/index.mdx` → `/` ».

**Sentences the reader would not miss.**
Before: a tutorial opening on « Un site Next.js dont chaque page est un fichier MDX, vérifié au build. », a development step ending on « Le site est servi sur `http://localhost:3000`. », a production step ending on « Une erreur de contenu arrête `figatellultimate build`, avec son fichier et sa correction. ».
After: the tutorial opens on « 1. Initialisation »; each step ends on its last snippet. The title says what the page is, `next dev` prints its own address, and errors are explained where they are the subject.

**Pointers to distant pages.**
Before: « `figatellultimate watch` reconstruit à chaque modification, et `figatellultimate check` vérifie sans écrire ([Ligne de commande](/docs/cli)). » at the end of the installation page, or two generated imports followed by « Le détail est dans [Code généré](/docs/generated-code). »
After: nothing. The page ends on its last step; the other page is in the sidebar. These lines name commands and modules the reader has not met, to advertise another page.
