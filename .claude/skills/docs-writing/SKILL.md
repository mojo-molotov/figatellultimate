---
name: docs-writing
description: Write and edit the prose people read on a project's site, in French and English, so that it reads as written by a careful person and not generated - technical documentation pages (tutorials, how-to guides, reference, explanations), the home page and other editorial pages (landing, about, announcements), the troubleshooting page. Covers page type, headings, openings, sentence shape, the "slop" tells of generated text and their fixes, a scanner that flags them, and the site's mascots (the Corsicamons - which one, which mood, where, and how rarely). Use this skill whenever the user asks to write, rewrite, edit, review, shorten or "de-slop" a documentation page, a README section meant for readers, the home page or a landing page, adds or moves a Corsicamon or a speech bubble, documents an error or a fix, or complains that the site's text sounds generated, flat, pompous, dense or "slop", even if they only say "this page is bad" or "rewrite the intro".
---

# Writing documentation and site pages

Text on a project's site has two jobs: tell a reader what the thing is, and let them do something with it. Generated prose fails both in recognizable ways: it inflates, it announces instead of saying, it repeats one sentence shape, and it piles facts into sentences nobody can read aloud. This skill is a method to avoid that, a catalogue of the faults with their fixes, and a scanner for the ones a machine can find.

Write code comments and JSDoc in English. In multilingual documentation, translate reader instructions inside code snippets into the article’s language. Leave implementation notes in English. See `CLAUDE.md` and the code-comments skill.

Before outlining an article, [check the evidence and plan an independent structure](references/claims-and-originality.md). Repeat the review on the final wording in each language. Flag claims that need evidence or qualification, reject invented citations and rewrite passages that track a source too closely.

Record target language, tone, reading level and preferred terminology on the article plan before drafting, and validate the brief with `node tooling/article-calibration.ts --spec <plan.json>` (see `tooling/article-calibration.ts`). Verify that the final article follows those choices consistently in each language.

## Work in this order

1. **Read before writing**: the page, the others of its section, its mirror in the other language. Reuse the project's words for its concepts. On a page that exists, choose the edit first ([marketingskills](https://github.com/coreyhaines31/marketingskills/blob/52e78c716af7/skills/copy-editing/SKILL.md), MIT): asked for one point, change that sentence in both languages, and say in a line what else is wrong without touching it; asked for a rewrite, start again from the facts. Then reread the diff and undo each change that is only different, not better.
2. **Map the facts across the section** (« Across the documentation »): which page holds each command, file, option and snippet. A fact found on two pages is a decision to make, never two texts to polish.
3. **Name the reader and the page type**: who arrives, knowing what, wanting what. One page, one type (`references/structure.md`): tutorial, how-to guide, reference, explanation, or editorial page.
4. **Write the skeleton first**: the h1, the opening sentence, the headings alone. Read in sequence, they name the page's subjects in one grammar per kind. A page that builds something follows the arc of `references/human-tone.md`.
5. **Write the body**, the example right after the claim it shows, with the project's real code. For a page with code, read `references/snippets.md` first.
6. **Place the mascots last** (`references/mascots.md`).
7. **Run the scanner**, then the judgment passes below.
8. **Run the whole `tooling` suite** (`pnpm vitest run --project tooling`), never a few of its files: the Corsicamons' test reads every page, the code blocks of a new guide included.

## French typography

`tooling/__tests__/french-typography.test.ts` states the rule in its header and checks the content and the messages: no-break spaces before `:`, `;`, `!`, `?` and inside « », `&nbsp;` in an MDX body, and `’` in both languages. Generated French text follows it too, though no test reads it.

It stops at what machines read. The meta description, Open Graph's and the structured data's have plain spaces, turned so by `@figatellultimate/site`, and a `metaTitle`, which only the tab and the link previews show, is written with plain spaces. The RSS feed, which a reader reads, keeps the French spacing. The example's `example:verify` checks them.

## The sentences

The faults found most often, this project's included. The catalogue, in French and English with before and after, is `references/anti-slop.md`: read it when a passage reads as generated.

- **Cut.** The master rule: the fewest words that carry the fact, then cut again.
- **Front-load.** The first words carry the subject: of a heading (« Clés du contenu », not « À propos des clés »), of a paragraph, of a meta description.
- **Verbs in sentences, nouns in headings**: « appliquer le thème », not « l’application du thème ».
- **Write for the user, not about the architecture**: what they write, run and get, never a "pure core" or its adapters.
- **Say what a thing does, positively.** A negative is worth writing only where the reader would assume the opposite, once, with its reason.
- **One idea per sentence, few colons**: at most one a paragraph, before a list, a quotation or an example.
- **Dense paragraphs, not short sentences.** The sentences of one subject go together, and each says how it follows from the last (« donc », « mais », « sinon », "so", "but", "otherwise"): 14 to 22 words on average, a fifth to a half of them with a connective. Three paragraphs of one sentence in a row are a list of slogans.
- **A paragraph of two short sentences breaks its line** (twenty words or fewer each): the first ends with two spaces, in both languages. Not after an answer word alone (« Oui. »), nor in a longer paragraph. Inside a component, leave a blank line after the opening tag and before the closing one, the text unindented, or Prettier joins the lines.
- **Name what a path is**: « le dossier `.figatellultimate/` », "the `redirects.json` file".
- **Write as a native, not a translator.** Open on what the reader wants, then name the code (« Pour placer une page parmi ses voisines, donnez-lui un `order`. »). The concrete case, not a category: « aussi légère avec mille articles qu’avec dix ».
- **No inflation**: replace an adjective by the fact that would justify it, "results appear as you type, from an index in the browser".
- **No announcements** ("In this guide", « Il est important de noter »), no closing line that restates, no staged contrast ("not X, but Y").
- **Vary the shape**; plain verbs ("is", "has", "uses").
- **Address the reader where they act**: « vous » and the imperative, "you" and the imperative. A description keeps the thing as its subject. No chain of « vous pouvez » / "you can", no « vous permet de », no « votre » on every noun, no « on », no « il suffit de » / "simply".
- **One word per thing**, across pages and languages (« article », never « billet »). A feature is not named like an action: « la fonctionnalité de recherche ».
- **Jargon defined once**, by example, where first needed. An internal API name is not a heading, and a coined umbrella word (« les briques ») gives way to the list itself.

**Every sentence earns its place by what the reader does with it.** Cut, without asking:

- an opening that restates the title or the description, a sentence that restates the snippet;
- what the tool checks, prints or explains on screen by itself, and reassurance about errors at the end of a step;
- what another page already says, unless the reader needs it here to act;
- a pointer to a distant page (« Le détail est dans [X] »): never between two pages of the documentation, which do not link each other; elsewhere, link only where a word of the sentence is the natural link, or for the one onward step a page leads to;
- a spatial reference (« ci-dessous », "above"), a line about the site's own interface;
- an internal constant or a benchmark, unless the reader sets it;
- what a user notices by using the site: keyboard moves, animations, what collapses on a phone. A prop stays only when the developer must pass it.

An index page such as `/docs` stays a title and its list of links.

**Human, not telegraphic.** Cutting removes repetition and filler, never the sentence of context that says why the reader writes the snippet that follows (« Le code généré s’importe par un alias, et les scripts lancent `figatellultimate` avant Next. »). `references/human-tone.md` has the moves that keep a page human.

**Meta descriptions speak to a person.** At most 160 characters, the essential in the first 120: who the page is for, what bothers them, how the page settles it, with no visible template. No feature list, no step count. Write it last, from the page's best question: « Un bouton oublié dans une langue arrête le build. Traduire une interface sans texte manquant, ni texte qui ne sert plus. » Then read those of all the pages in a row: two that open alike, one is rewritten.

## The code and the views

Each with its cases in `references/snippets.md`.

- **Show, do not tell.** A tree, a terminal's real output or a snippet replaces the sentence that describes it. A correspondence is written with arrows (`content/pages/index.mdx` → `/`).
- **A snippet opens with its file's path as a comment** (checked by `tooling/__tests__/example-docs.test.ts`), is wrapped as Prettier would, and carries short comments on the lines that need one. Prose keeps what the code cannot show.
- **Snippets paste and run**: every identifier is imported or defined on the page, and every command works where it stands.
- **Alternatives are tabs**, with no sentence about the tabs. Commands run together sit in one block.
- **A rule a reader can break is shown broken**: a « Correct » / « Erreur » tab with the build's real message, captured from a run.
- **A format gives its result**, side by side with its input; an option is recalled before it is qualified.
- **Prerequisites are a short list** of hard constraints, a version written « Node.js ≥ 24 ».
- **Every fact is run or read in the code**, never reasoned: snippets are built (`scripts/extract-snippets.mts`), numbers recomputed, tables read beside their type, the page followed in a fresh project down to the production build.
- **What a page lacks is looked for from the code**: search the documentation for each public option.
- **Pages of the documentation never link each other**, the overview aside (checked by the same test). A reference page can link to the example site's pages that show its snippets at work, once each URL answers 200 in both languages.
- **Callouts are short and never folded**, for a warning or a tip.

## Across the documentation

A reader who meets the same command on three pages cannot tell which one to follow.

- **One fact, one page**, the one where a reader looks first; another that needs it to act keeps one sentence.
- **Pages that serve the same moment merge**, their shared steps written once.
- **A snippet shown twice shows the difference**, not the whole file again.
- **Pages are reorganized without losing anything**: list their headings, table rows and snippets before, find each one after, or write down why it went. The addresses stay, or redirect.

## Mascots

The Corsicamons give a face to the question a reader asks at a given point, or to a moment of the page. Every documentation page but its index asks one or two questions, answered by the paragraph that follows (« Oui », « Non »…), and ends on a big one, its recap; a page keeps one Corsicamon throughout, picked by its subject. The roles, moods, placement and their checks are in `references/mascots.md`: read it before adding or moving one.

## Troubleshooting

One page, indexed by symptom as the reader meets it, then the cause in a sentence and the fix as code; real cases only, never a diagnostic restated (`references/structure.md`).

## Headings

Short, in sentence case, naming the subject. Tasks take an action noun in French (« 2. Installation », never « Installer ») and an imperative in English ("Install the packages"). Concepts take a noun phrase without an article (« Index de recherche »). Never an explainer ("How it works"), a question, a count, a conclusion, an emoji, or an English gerund. Cases in `references/structure.md`.

## Editorial pages

The home page and landing pages follow the home-copywriting skill: what the project is, the problems it settles, who it is for and not for, one call to action toward the getting-started page, a few questions answered simply; no command and no code. This skill's rules still hold for each sentence, with most force there, because marketing copy is where generated text is most recognizable.

## The scanner

For a label, a button, a legend, a hint or an empty state, read [references/interface-text.md](references/interface-text.md).

`scripts/slop-scan.mts` reads Markdown and MDX, prose only, and reports per line the patterns of `references/anti-slop.md` a machine can find, plus every stretch of more than 150 lines without a question on a page whose Corsicamons ask some (`question-gap`).

```sh
node .claude/skills/docs-writing/scripts/slop-scan.mts examples/next/content/pages
node .claude/skills/docs-writing/scripts/slop-scan.mts page.mdx --summary
node .claude/skills/docs-writing/scripts/slop-scan.mts page.mdx --strict   # exit 1 on any finding
```

A finding is a question, not a verdict: justify each one you keep. A prose pattern judges the whole sentence, not a starter phrase alone: pair a staged question with its answer and skip contrasts after a condition (`if`, `when`, `si`, `quand`). A page without findings can still be empty: it is done when a reread finds nothing left to cut, clarify or show instead of tell.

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
