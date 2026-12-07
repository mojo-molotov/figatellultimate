# Home and landing pages

A home page is read in seconds by someone deciding whether this project solves their problem. It has to say what the project is, show that it works, and give one way in. Generated home pages fail by doing the opposite: a welcome, a slogan, a grid of adjectives, and three equal buttons.

The journalistic style applies here with most force: understatement, evidence before claims, plain words, no summing-up lines. The Economist's rule holds: think what you want to say, then say it as simply as possible.

## Contents

1. The order of a home page
2. The first sentence
3. Proof
4. Capability sections
5. Calls to action
6. Voice, jokes and themes
7. Checklist

## 1. The order of a home page

1. **Name and first sentence**: what it is, for whom, in one sentence.
2. **Proof**: a command, a snippet of real code, or a screenshot, visible without scrolling.
3. **Capabilities**: a few sections, each one thing the project does, shown with its own small example.
4. **Way in**: one primary call to action (the quick start), optionally one secondary (the documentation index or the repository).

Anything else (sponsors, community, changelog) comes after, briefly, or lives elsewhere.

## 2. The first sentence

It answers "what is this?" with a category and a difference: "Astro is a JavaScript web framework optimized for building fast, content-driven websites." A reader who knows the category understands at once; the difference tells them why this one.

Write it with:

- a subject and a verb (`X is a library that...`, « X est une bibliothèque qui... »), not a slogan fragment;
- the reader's words for their problem ("a documentation site", "a blog in two languages"), not the project's internal vocabulary;
- one or two facts, not a list of six.

Avoid: "Welcome to X", « Bienvenue sur X », "The ultimate X", "X reimagined", "Build faster", "Your content, supercharged", "the X for the modern web", and any sentence that would fit every project in the category.

Before: "Welcome to figatellultimate: your MDX files become a typed, translated site, checked at build time."
After: "figatellultimate turns folders of MDX files into a typed site in several languages. The build checks every page and lists each missing translation before anything is published."

## 3. Proof

Show, before claiming. The strongest proof is short and real:

- the install command and the one file a user writes first;
- a snippet where the type error appears in the editor, or the CLI's diagnostic output;
- a screenshot of the result, with its alt text saying what it shows.

A claim without proof ("type-safe", "fast", "accessible") is cut or moved next to its proof. A number needs its source and its conditions: how many pages, on what machine, measured how, rather than "blazing fast".

## 4. Capability sections

Each section names one thing a user can do, in a heading that is a short noun phrase without a leading article ("Typed content", « Contenu typé »; "Search without a server" is a negative definition, prefer "Local search", « Recherche locale »). Under it: one or two sentences saying what happens, then the example, then a link to the page that explains it.

Do not build every section the same way (heading, two sentences, link, repeat): vary length and form, let a section that needs a snippet have one and a section that needs one sentence stay short. Three to five sections are enough; twelve feature tiles are a catalogue, not a page.

## 5. Calls to action

One primary action, named by what it does: "Get started", « Démarrer », "Read the quick start". Not "Learn more", « En savoir plus », "Discover", « Découvrir », which do not say where they go. The documentation and the repository are secondary links.

## 6. Voice, jokes and themes

A project may have a voice: an example site with a fictional setting, a running joke, a mascot. Keep it in the content that illustrates (the sample posts, the screenshots, the names in examples) and keep the sentences that describe the project plain. A reader must be able to understand what the project does from the first sentence without getting the joke.

A playful line works once, in a place where it costs nothing (a footer, an empty state, a 404). In the title, the first sentence or the meta description it costs the reader's understanding and the search engine's.

## 7. Checklist

- [ ] The first sentence says what the project is and for whom, with a verb.
- [ ] A real command, snippet or screenshot appears before the first claim of quality.
- [ ] Every adjective of quality is backed by a fact on the page or removed.
- [ ] Each section shows one capability with an example and links to its documentation.
- [ ] Sections differ in shape; none ends on a slogan.
- [ ] One primary call to action, named by its destination.
- [ ] The meta title and description say what the project is, plainly.
- [ ] The French and English pages say the same things, each in its own idiom.
- [ ] `scripts/slop-scan.mjs` reports nothing you cannot justify.
