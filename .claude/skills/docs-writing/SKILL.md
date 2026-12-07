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

These are the faults found most often in generated documentation, this project's included. The full catalogue, in French and English, with before/after examples, is `references/anti-slop.md`.

**Say what a thing is and does, positively.** Defining by negation ("no server, no external service", "never a command", « jamais », « sans », « aucun », « rien ne ») is the commonest tic of dense technical prose. A negative is worth writing only when a reader would otherwise assume the opposite, and then once, with its reason, in its own sentence.

**One fact per sentence, and few colons.** A sentence that chains `statement: consequence: example` or stacks appositions ("each X, its Y, the Z included, as W does") makes the reader parse instead of read. Split it. As a rough budget, a paragraph keeps at most one colon, and a colon introduces a list, a quotation or an example, not the rest of the argument.

**No inflation.** No "powerful", "seamless", "robust", "blazing", « puissant », « fluide », « robuste », no "plays a key role", no "a testament to". Replace an adjective by the fact that would justify it: not "fast search" but "results appear as you type, from an index in the browser".

**No announcements.** Cut "In this guide, we will...", "It's worth noting that...", "Note that", « Il est important de noter », « Dans cette section », and every closing line that restates the paragraph. Open on the substance; stop when it is said.

**No staged contrasts.** "Not X, but Y", "It's not just X, it's Y", "Y rather than X" argue against something nobody said. State Y.

**Vary the shape.** Three sentences in a row of the same length, every list item opening with a bold label, every section built the same way: these read as generated even when each sentence is fine.

**Plain verbs and the copula.** "is", "has", "uses", "returns" rather than "serves as", "boasts", "leverages", "empowers", « permet de » chains.

**Address the reader directly where they act.** Procedures in the imperative ("Run", « Lancez »), descriptions in the present indicative. No "simply", "just", "easily", « il suffit de », « facilement »: they are false for the reader who is stuck.

## Headings

Short, in sentence case, naming the section's subject. Tasks take an imperative or infinitive ("Install the CLI", « Installer la CLI »); concepts take a noun phrase ("Search index", « L’index de recherche »). Never an explainer heading ("How it works", "What you get", "Where the page lands", « Comment ça marche »), a question, a count ("Five reasons"), a conclusion, an emoji, or a gerund at the start of an English heading. Details and examples from Google's guide, Vite, Next.js, React, Tailwind and Stripe are in `references/structure.md`.

## Editorial pages

The home page and landing pages follow `references/landing-pages.md`: a first sentence that says what the project is and for whom, a concrete proof (a command, a snippet, a screenshot) before any claim, sections that each show one capability with an example, one call to action. The journalistic rules (understatement, evidence before claims, no summing-up lines) apply with most force there, because marketing copy is where generated text is most recognizable.

## The scanner

`scripts/slop-scan.mjs` reads Markdown and MDX (prose only: frontmatter, code blocks, inline code, JSX tags and URLs are skipped) and reports, per line, the patterns of `references/anti-slop.md` a machine can find, in French and English: inflated and filler words, announcements, staged contrasts, negative definitions, colon chains, explainer and question headings, em dashes, long sentences.

```sh
node .claude/skills/docs-writing/scripts/slop-scan.mjs examples/next/content/pages
node .claude/skills/docs-writing/scripts/slop-scan.mjs page.mdx --summary
node .claude/skills/docs-writing/scripts/slop-scan.mjs page.mdx --strict   # exit 1 on any finding
```

A finding is a question, not a verdict: "never" is right where a reader would expect the opposite, a colon is right before a list. Justify each one you keep. A page with no findings can still be empty; the judgment passes decide.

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
