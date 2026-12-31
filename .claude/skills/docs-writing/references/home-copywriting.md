# Home page copywriting

A home page is read in seconds, by someone deciding whether the project is for them. It answers four questions, in this order: what is it, which of my problems does it settle, is it for me, where do I start. Everything else lives on another page.

The docs-writing skill still applies to every sentence (no slop, no inflation, French typography, the mascots' rules): this skill decides what the page says and in which order. The research behind it is in `home-research.md`.

Apply the [claims and originality review](./claims-and-originality.md) to promises, comparisons, testimonials and FAQ answers. Verify each claim against the product or an attributable source. Drop unsupported numbers and invented quotes. Check that the pitch and examples stand apart from the pages studied.

## One thing per place

Each piece of information has one page, and the home page is not the documentation's summary.

| Belongs on the home page | Belongs elsewhere |
|---|---|
| what the project is, in the reader's words | the install command: the getting-started page |
| the problems it settles, as a reader lives them | code, configuration, file trees, APIs: the documentation |
| who it is for, and who it is not for | options, flags, version numbers: the reference |
| one call to action toward the getting-started page | the changelog, the roadmap: their own pages |
| a few questions a newcomer asks, answered simply | troubleshooting: its own page |

The test: could a reader who has never opened a terminal understand every sentence of the page? A word like "MDX" or "Next.js" names the category the reader is choosing in, and stays; a word like `frontmatter`, `Standard Schema` or `generateStaticParams` explains how, and goes to the documentation.

**It looks like a sales page, and sells nothing.** Its readers use open source tools: speak of their taste, their style, their site, never of "your brand" (« votre marque »), customers or an offer.

**An example is never a limit.** A picture shows three palettes or three settings; its text says that there are as many as the reader wants, and that the rest changes too. « Une couleur, une police, un arrondi, et toutes les pages vous ressemblent » read as the whole of what figatellultimate lets them change.

**Samples are real ones.** A preview on this page shows titles, a table and a chart that a professional site publishes, and a picture that says the same as its title. The blog's placeholder posts (« La farine du build ») stay on the blog.

## Order of the page

1. **Headline** (the `h1`): what the project is, as a category and a difference. "A static site generator, built on Next.js." Not the project's name alone, not a slogan, not a promise of speed. It is the one heading that is a sentence: the scanner's `heading-long` finding on it is expected.
2. **Why the project** (« Pourquoi figatellultimate ? », "Why figatellultimate?", the question a visitor asks about any tool): why the project exists, opening on the tools whose irritations it grew out of (static site generators), then numbered reasons, each under a subheading that states it (« Raison #1&nbsp;: vos erreurs restent entre nous », "Reason #1: your mistakes stay between us"). See « Reasons ».
3. **Audience** (« Est-ce fait pour vous&nbsp;? », "Is it for you?", the question the reader asks, never a label such as « Public visé », which reads as a school form): who it is for (the teams, the sites, the situations), and, in the same section, who it is not for, each under a subheading that answers the section's question and names its criterion (« Oui, si votre contenu vit dans des fichiers », « Non, si vos rédacteurs passent par une interface en ligne »; "Yes, if your content lives in files", "No, if your writers work in an online admin"), never a stub such as « Pour qui », which is not a French heading: the visitor places themselves from the headings alone. The scanner's `heading-long` findings on them are expected. Saying where a tool does not fit is what makes the rest believable.
4. **Questions** (« Avant de vous lancer », "Before you dive in", the moment the reader is at, leading to the closing call to action; never « Questions fréquentes »): the frequently asked questions, in the order a newcomer thinks of them (below).
5. **Closing call to action**: the same destination as the first, in one line, under a heading in the reader's voice that points at the button (« Je me lance&nbsp;! », "I’m diving in!"). It is the one section heading that speaks as the reader and ends with an exclamation mark: the exception marks the end of the page.

The headline stands alone: the why section follows it directly, and its end holds the first button. A lead under the headline only restates it in vaguer words (« Vous écrivez votre documentation ou votre blog en MDX. figatellultimate en fait un site… »), and a button there pushes the reader before the page has said anything.

No table of contents: a home page is not read as an article. No mock-up of a site built with figatellultimate, no configurator: the site the reader is on already shows it, better, and the prompts for an assistant do the rest. No install command, no code block, no screenshot of configuration.

## One sentence, one idea

The rule that matters most on the page: each sentence carries one idea. A second idea gets its own sentence, even when a comma or an « et » could hold it. Dense paragraphs come from putting several such sentences together, never from packing a sentence.

- Before: « Le build refuse maintenant tout tag qui n’est pas déclaré, et propose le plus proche. »
- After: « Le build refuse maintenant tout tag qui n’est pas déclaré. Il propose aussi le tag déclaré le plus proche. »
- Before: "Every missing image is reported before the release, as are two pages fighting over the same address."
- After: "Every missing image is now reported before the release. So are two pages fighting over the same address."

## Headline

- A category the reader already knows (a content site, a documentation site, a blog) and the one difference that matters, in one sentence with a verb or a clear noun phrase.
- The reader's words for their problem, never the project's internal vocabulary.
- One fact, not a list.
- Avoid: "Welcome to", « Bienvenue », "the ultimate", "reimagined", "supercharged", "blazing", "modern", "next-generation", and any sentence that would fit every project in the category.

## Reasons

A reason answers one question: why this rather than another tool? Before writing one, name two competitors (Hugo, Astro, Docusaurus, Nextra) and ask whether they could print it word for word. If they could, it is not a reason: a search in the browser, pages translated one at a time and listings that update themselves were all cut for that. A true and useful fact that fails the test belongs to the questions.

**The heading is the punch, in everyday words.** Two to eight words, understood at once and worth repeating: « vos erreurs restent entre nous », « un blog complet en une commande », « vos gabarits sont du vrai code », « zéro vendor lock-in ». Four ways it fails:

- flat, it describes a feature: « vous traduisez une page à la fois », « la recherche est comprise »;
- obscure, it needs its paragraph: « un article écrit met tout le site à jour »;
- contrived, nobody says it: « votre agent IA connaît le règlement », « un site bilingue, pas un site et demi »;
- borrowed, its comparison takes the reader elsewhere: « des filtres dignes d’une boutique en ligne ».

The visitor is a developer: the word of the trade (i18n, vendor lock-in, no-code, serverless) is clearer than a paraphrase. The scanner's `heading-long` findings on these headings are expected.

Look for them in the documentation, page by page, once it is up to date: each page settles a worry, and the strongest are the ones a visitor would not guess from the headline. Look in the code too: each diagnostic the build reports, each default that removes a chore, is a problem someone met.

Write each one as a dense paragraph of four to seven sentences: the irritation as the person who lived it would say it, what happens now, then one more gain the reader did not expect. Every sentence carries a fact; no feature list, no "powerful", no number without its source. Name the old tool only where a reader coming from it gains something (a FAQ question such as "I come from Hugo, will I find my way?"): the irritations are told without blaming anyone.

Six or seven reasons, the strongest first. The last says what stays the reader's, against no-code tools: files in their repository, no database, an ordinary Next.js project, the host they choose. No function, package or option name: that is the documentation's.

Each reason opens on the question a visitor would ask about it, a mini Corsicamon's, and its paragraph opens on the answer (« Non. », « Oui. »): seven reasons, seven Corsicamons. The eighth, under the button that closes them, sums them all up in its bubble.

A reason takes its subject whole: what it says leaves the audience section and the questions, so that nothing on the page is read twice.

## Audience

Two short paragraphs: for whom (who writes the content, in which languages, which kind of site, with which framework, and whether AI agents write beside them), and not for whom (a site edited through an administration interface, a framework the project does not serve). Both speak to the reader, who is deciding: « Si vous et votre équipe tenez une documentation ou un blog sous Next.js… », "If your writers work in an online admin interface, though, you’re better off with another tool." Each "not for" is a fact, said once, without apology.

## Questions

The FAQ follows the reader's train of thought: each question is the one the previous answer raises. A newcomer asks, in roughly this order: will I find my way (coming from another tool); do I need to know X to write; what about my languages; will it hold my size; what will my visitors get; can I make it look like mine; how much will it cost me (« Rien », and what remains the site's own cost, its hosting).

- **Simple questions**, in the reader's voice, first person, as they would say them: « Avec mille articles, est-ce que mon site tiendra la charge ? », « Est-ce que mes visiteurs peuvent chercher facilement ce qu’ils veulent sur mon site ? », not « Quelle est la complexité du chargement des entrées ? ».
- **Reassuring answers**, opening as an answer does: « Oui », « Non », « Rien », « En effet », "Yes", "No", "Nothing", "Indeed", in the same sequence in both languages. The answer speaks to the person who asked (« Vous écrivez vos articles en Markdown »), says what they want to know in a sentence or two, with confidence, and gives the concrete case rather than a category. It does not justify itself technically, and names no function, component or internal file of the project (a general web notion, such as the browser's local storage, is fine): the claim must be true and backed by the code, but the proof lives in the documentation.
  - Before: « Oui, figatellultimate a été pensé pour s’adapter à la taille du contenu, d’une page à des milliers. »
  - After: « Oui. Chaque page de la liste du blog reste aussi légère avec mille articles qu’avec dix. La page d’un article, elle, ne charge que cet article. »
  - Before: "No, except in strict mode."
  - After: "No. A post written only in French is published only in French. […] If you want every post in every language instead, one setting makes it required."
- **A closed question when the answer is yes or no**, so that the answer can open on it; an open question (« Et si… ? ») only when its answer still opens as an answer does.
- Five to eight questions, as cards that turn over: a reader opens the ones they have, and the page stays short. On the example site, `<Questions>` holds one `<Question>` per question, each asked by a Corsicamon in its bubble, the answer on the back, in the bubble of the same Corsicamon, whole (docs-writing's `references/mascots.md`: the role table picks the Corsicamon).

## Calls to action

- **One button, and nothing beside it**: no second link toward the documentation or the repository, which the navigation already offers. It leads to the getting-started page.
- **The same arrow on every link to the installation page**, buttons and the step bar included: `globals.css` draws it from the link's destination, and `example:browse` refuses a link without it.
- **In the reader's voice**, first person, named by what happens: « Créer mon site », "Create my site"; never "Learn more", « En savoir plus », « Découvrir », nor the generic "Get started".
- **Centered**, set apart from the text: it is the one element of the page that is not read but pressed.
- At the end of the why section, once the reader knows what the project settles, and once at the bottom. Never under the headline: the project has nothing to sell, and a button before any reason pushes.

- **The page has one goal: the site installed and running on the reader's computer.** Every button leads to the installation page, and no step speaks of hosting, deployment or going online: that comes later, with the documentation or the reader's AI agent.

## Tone

Present the project; do not push it. A reader who leaves because it is not for them has been served well.

- No urgency, no scarcity, no fear of missing out ("don't miss", "join thousands", « ne ratez pas »).
- No invented proof: no testimonial, no user count, no star count, no logo wall that the project does not really have.
- No superlatives and no comparisons that belittle another tool.
- Plain verbs, one idea per sentence in dense paragraphs, the docs-writing skill's French typography.
- The page speaks to the reader where they decide or act (the audience, the answers, "Its message tells you which file to fix."), and describes the project with the project as the subject. No chain of « vous pouvez » / "you can", no « votre » / "your" on every noun. The reader's own voice is in the bubbles and on the button, which say « je », « mon », "I", "my".

## Checklist

- [ ] Read cold, before going back to the plan (the maintainer's notes on how a book is made from a site): scroll the built page once and write one word per section, what it makes a newcomer feel or understand. A section whose word is not the one it was written for is rewritten; two in a row with the same word are one section.
- [ ] The headline says what the project is, as a category and a difference.
- [ ] No lead and no button under the headline; the first call to action closes the why section.
- [ ] No command, code, file tree or configuration anywhere on the page; no table of contents.
- [ ] Each reason is one no competitor could print word for word, true in the code today, and said nowhere else on the page.
- [ ] The reasons' headings, read alone, are punchy and clear: none merely describes a feature.
- [ ] The audience section says who it is not for.
- [ ] The questions follow one another as a newcomer's thoughts do; each answer opens on « Oui », « Non », "Yes", "No" or their nuances, speaks to the reader, and reassures in a sentence or two with a concrete case.
- [ ] One centered button, in the first person (« Créer mon site »), toward the getting-started page, with no second link beside it.
- [ ] Nothing urgent, invented or superlative.
- [ ] The built page stays within its HTML budget (`HTML gzip of /` in `examples/next/scripts/load-test.ts`): the load test that checks it runs weekly, so measure it before merging a longer text.
- [ ] The French and English pages say the same things, each in its own idiom.
- [ ] docs-writing's `scripts/slop-scan.mts` reports nothing that cannot be justified.
