# Page types, headings and openings

## Contents

1. Page types (Diátaxis)
2. Headings
3. Openings
4. Paragraphs, examples, lists and tables
5. Two languages
6. What well-known projects do

## 1. Page types

Diátaxis sorts documentation by what the reader is doing. A page serves one of these needs; when it serves two, split it or separate the parts with headings that make the switch obvious.

| Type | The reader | The page | Voice |
|---|---|---|---|
| Tutorial | is learning, follows along | a complete path to a working result, every step shown, a visible check after each | neutral; steps in the infinitive (French) or as neutral statements (English); no options, no detours |
| How-to guide | has a goal, knows the basics | the steps to reach one goal, with the variations that matter | neutral; title says the goal (« Ajouter la recherche à un site Next.js ») |
| Reference | looks something up | every option, type, default and error, in a consistent order, usually a table | neutral, present tense, no advice |
| Explanation | wants to understand | the design, its reasons, the alternatives rejected, the limits | discursive prose, no procedure |
| Editorial page | arrives, decides whether to stay | what the project is, for whom, a proof, a way in | see `landing-pages.md` |

Signs a page mixes types: a tutorial that stops to list every option (move them to the reference and link), a reference table cell that tells a story (move it to an explanation), a how-to guide that opens with three paragraphs of design history (cut to one sentence and link).

A quick start is a tutorial: one path, the default choices, a working result at the end.

## 2. Headings

Headings are read alone more often than the text: in the table of contents, in search results, when skimming. Read them in sequence with no body; they must tell the reader what each section covers.

Rules, from Google's developer documentation style guide unless noted:

- **Sentence case** in English ("Search index", not "Search Index"). French uses sentence case anyway.
- **Tasks**: an imperative or a bare infinitive. English "Install the CLI", "Configure the plugin" (Tailwind's and Google's style); French « Installer la CLI », « Configurer le plugin » (Stripe's French docs use infinitives throughout). Google rejects "Installing the CLI"; Next.js uses gerunds ("Creating a page"). Whatever the project uses, use one form per kind across the whole site.
- **Concepts and reference sections**: a noun phrase without a leading article. English "Search index", "Precedence", "Options"; French « Index de recherche », « Priorité », « Options », never « Les options » or « Le client ».
- **Short**: one to five words for most sections. Vite's and Rust's headings rarely pass four.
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

The first paragraph is one to three sentences, each carrying a fact. Prerequisites, if any, come right after it as a bullet list, one requirement per item. The reader is never addressed (no « vous », no "you"): see `anti-slop.md`.

## 4. Paragraphs, examples, lists and tables

- **One topic per paragraph**, two to five sentences. A paragraph of one long sentence is a sentence to split.
- **The example follows the claim** it illustrates, immediately. Real code from the project, runnable, complete enough to copy; no `foo`, `bar`, `my-thing` unless the name is truly arbitrary.
- **Code before prose** when the reader will copy it; prose before code when they must understand it first.
- **Tables** for anything with three or more parallel attributes (option, type, default, description). A table cell holds a phrase or one sentence; a cell with a semicolon and a parenthesis is prose in the wrong place.
- **Lists** for steps in order (numbered) or parallel items the reader scans (bulleted). Each item starts with its own words, not a bold label.
- **Admonitions** (note, warning) are rare: one per page at most, for something that will hurt the reader if missed. A note that is merely interesting belongs in the text or nowhere.
- **Links** say where they go ("see [Tailwind](...)"), never "click here" or "this page".

## 5. Two languages

When a site has French and English pages for the same content:

- The same facts, the same sections, the same examples. A reader switching language mid-page lands in the same place.
- Each version written in its own idiom, not translated word for word. French prefers fewer nominal chains and more verbs than literal translations produce; English prefers shorter sentences than literal translations of French produce.
- Terms of the domain fixed once per language and used consistently (`collection` stays « collection »; a UI label is quoted as the UI writes it in that language).
- French typography (no-break spaces, typographic apostrophes, « » quotes) in French text only; code, inline code and URLs keep their own syntax.

## 6. What well-known projects do

Observed on the documentation and home pages of Astro, Vite, Tailwind CSS, React, Stripe, Svelte, Next.js and Rust (December 2026):

- Section headings are short noun phrases or imperatives, mostly one to four words. Next.js is the exception, with gerunds throughout ("Creating a layout", "Linking between pages").
- Sentence case dominates in headings; several projects still title-case their h1 ("Getting Started").
- Documentation pages carry almost no marketing adjectives; home pages carry many (Astro's "world's fastest", Rust's "blazingly fast", Svelte's "breathtakingly concise"). The useful lesson is the docs' restraint, not the home pages' excess.
- Procedures are numbered imperatives (Tailwind: "Create your project", "Install Tailwind CSS", "Configure the Vite plugin"; Stripe French: « Installer la bibliothèque Node de Stripe », « Créer une session Checkout »).
- Home pages pair one call to action ("Get started") with an install command shown on the page.
