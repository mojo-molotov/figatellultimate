# Mascots: the Corsicamons

The example site has mascots, the Corsicamons: eight characters, each drawn in 25 moods, at two sizes. A page uses one where a person reading it would stop and think « hé, comment ça marche ? », and where a face makes that moment easier to read than a sentence alone. A mascot gives the reader's question a voice and the passage a tone; it never decorates.

Only the Corsicamons of the Corsicadex exist (`consts/corsicadexData.ts` of `mojo-molotov/tests-workers`): Castagna, Casu Martzu, Coppa, Donkey Sausage, Fiadone, Figatellu, Pietra and Prisuttu. Text, titles and tables never name another; prose writes their proper names (« Donkey Sausage »), code and file names their kebab-case (`donkey-sausage`).

They are shown by the example's `<Corsicamon>` MDX component (`examples/next/components/content/corsicamon.tsx`), from the sprites of `public/corsicamojis/<who>/<size>/<mood>.png`.

## Contents

1. When a page shows one
2. Mini: the reader's question and its answer
3. Big: a moment of the page
4. Roles: which Corsicamon
5. Moods: which face
6. What is checked

## 1. When a page shows one

A Corsicamon marks the one or two places in a page where confusion is real (`human-tone.md`, « Answer the question the reader is about to ask »): the reader has just met something that raises a question, and the next paragraph answers it. Signs that a place deserves one:

- the paragraph introduces a rule whose consequence the reader cannot see yet (the key of an entry, the fallback language);
- the obvious next thought is a « et si… ? » the page answers (a missing translation, a page left out of production);
- the behavior surprises a newcomer (the watch keeping the last valid code while a build fails);
- a mistake is common and costly (« Name the usual mistake »).

Most paragraphs get none. Every documentation page but its index asks one or two questions, even a page of reference: each brings out a use case the page serves, as a reader meets it (« Si je change la langue par défaut, est-ce que mes anciens liens vont casser ? »). Look for them where the page settles a worry: a check that catches a mistake, a setting that keeps something out, a change that keeps what exists. Other pages with no such moment get none: an index page, a list of links. At most one Corsicamon per section (the text under a `##` heading), one big per page. A short page asks one to three questions; a long reference page (the configuration, a dozen sections) keeps its rhythm with one in most of its sections, each a use case of the reader's own site (« Mon blog est lourd et mes landing pages doivent s’afficher vite, est-ce que je peux les séparer ? », « J’ai déjà des centaines d’articles en Markdown… »), never a question about the option itself (« À quoi sert `splitRoutes` ? »). Its closing recap (« Closing recap ») does not count.

On a long page, find the gaps before writing a question: the scanner reports every stretch of more than 150 lines without one (`question-gap`), and the gaps are where a reader goes a long way without a use case. When one `##` section is long and already holds its question (the configuration's « Collections », with its grammar, options, metadata, folder pages and pages for LLMs), promote its subjects to sections of their own (« Métadonnées », « Pages de dossier »): each gets its question, and the table of contents reads better. Never relax the one-per-section rule to fit more. When asked for candidate questions, list one per gap and section, each with its use case and its one-line answer, and expect to write them all: a reference page carries more of them than seems reasonable at first.

Every answer is checked in the code before it is written, and says what the reader must do for it to be true, all of it: « Oui. Avec `trailingSlash: true`, chaque adresse que le site génère finit par une barre oblique. Donnez la même valeur à `trailingSlash` dans `next.config.ts`, pour que Next les serve telles quelles. » A draft « s’affiche pendant que vous écrivez, en développement, et reste hors du build de production »: read in the CLI before written. No ease in the bubble or the answer (« juste », « en quelques lignes », "just"): the scanner flags them. Two exceptions to one per section, both on the home page: its frequently asked questions, an accordion (`<Questions>`) where each question (`<Question>`) has its mini, and its reasons, each opening on the question it answers.

When a page holds several, they follow the reader's train of thought: each question is the one the previous answer raises, or the next thing the same reader wonders. Read the bubbles alone, in order: they tell how a person thinks through the page.

Never:

- one on every paragraph, or one per section by habit;
- a question the page does not answer right after;
- a question nobody asks (« C’est génial, non ? »), a joke, a pun, an exclamation, an emoticon;
- a mascot standing in for a sentence the page needs: the answer is always written in the text.

## 2. Mini: the reader's question and its answer

A mini is the Corsicamon's face, 72 pixels wide, beside a speech bubble holding the reader's question. Its face is never shown smaller: below 72 pixels its expression can no longer be read. The mini stands on its own line, starting at the text's edge like the answer under it, the face on the bubble's left in a left-to-right page: the reader meets the question, then reads on down one straight margin, as in a comic strip. Centered, the bubbles zigzag and the page no longer reads. On a computer, the face wobbles like jelly each time the pointer comes over it.

```mdx
Le sélecteur de langue mène à la section traduite la plus proche.

<Corsicamon who="coppa" size="mini" mood="confused">
  Est-ce que chaque page doit exister dans toutes mes langues&nbsp;?
</Corsicamon>

Non. Une page reste publiée dans les langues où elle existe.
```

- **Placement**: right before the paragraph that answers it, which is prose: never a heading, a code block, a table or another component. Prettier writes the words on their own line, which the component expects.
- **The bubble** is the reader's own words, always in the first person, about their own site and readers: « je », « mon », « mes », "I", "my" (« Est-ce que mes visiteurs peuvent chercher facilement ce qu’ils veulent sur mon site ? »), never addressing the reader (no « vous », no "you"). One question, one sentence, short enough for a bubble (about 80 characters), ending with `?`. A simple question, as a person would ask it: « Avec mille articles, est-ce que mon site tiendra la charge ? », not « Quel est le coût du chargement des entrées ? ». No « Euh… », no doubled punctuation, no « hé ».
- **A closed question** when the answer is yes or no, so that the answer can open on it; « Et si… ? » only when the answer still opens as one does.
- **French typography** applies inside the bubble: `&nbsp;` before `?`, as everywhere in an MDX body. The English page asks the same question in its own idiom.
- **The answer** opens as an answer does, logically with the question: « Oui », « Non », « Si » (to a negative question: « Le paquet n’est pas installé ? » « Si, il l’est. »), « En effet », "Yes", "No". Then it says what the reader wants to know, in a sentence or two, with confidence, speaking to the reader (« vous », "you") since the question was theirs. It gives the concrete case, not a category (« aussi légère avec mille articles qu’avec dix », not « s’adapte à la taille du contenu »). It speaks the reader's language, not the library's: no function, component, option or internal file name (« `AppearancePicker` retient le choix… `siteAppearanceScript` le rejoue » becomes « Le navigateur de chaque lecteur garde son choix dans son stockage local. Chaque page l’applique dès son affichage, sans clignoter. »). A general web notion every browser shares (the local storage, a cookie, the cache) is fine; what the reader types themselves (a command, a Tailwind class) may stay. The names come in the paragraphs after, if the page needs them. It reassures without justifying itself: the claim is true and backed by the code, and the technical detail, when the page needs it, comes in the paragraphs after.
  - Before: « Et une liste de mille articles ? » answered by « Elle ne charge que l’index. »
  - After: « Avec mille articles, est-ce que mon site tiendra la charge ? » answered by « Oui. Chaque page de la liste du blog reste aussi légère avec mille articles qu’avec dix. »
- It does not quote the question or reply to the mascot (« Bonne question : … »).

### Frequently asked questions

The home page's questions are cards that turn over: on the front, a mini asks, in a button; on the back, alone in sight, the same Corsicamon, whole and in a relieved mood, gives the answer in its bubble. Relieved is a smile, a wink or a smug look, never `tears-of-joy`: a character laughing out loud beside a serious answer mocks the question. One card at a time is open, so each answer is laid out for its own Corsicamon (a wide one under the bubble, a bust on the card's edge) and never aligned with the others. Every answer is in the page's HTML even while hidden (`examples/next/components/content/questions.tsx`). The question is an attribute, the answer the children, under the same rules as above. The answer is Markdown: a blank line after the opening tag and before the closing one, its text unindented (in the snippet, the first line of the answer ends with two spaces, a line break).

A close-up is centered on the face, measured on each picture, never on the picture itself nor once per character: the sprites were not all cut alike, and Castagna's headband or Coppa's raised arm moves the middle (`faces` in `examples/next/components/content/home-dialogue-state.ts`).

```mdx
<Questions>
  <Question
    who="pietra"
    mood="thinking"
    question="Est-ce que mes visiteurs pourront faire une recherche sur mon site&nbsp;?"
  >

Oui, dans leur langue.  
Les résultats s’affichent pendant qu’ils tapent.

  </Question>
</Questions>
```

## 3. Big: a moment of the page

A big Corsicamon takes room: centered, 14 to 18rem high, with an optional line above it. It marks a moment of the page rather than a question: the home page's welcome, the result a tutorial reaches, the reaction to a costly pitfall. One per page at most, and most pages have none. The home page is the exception: it gives life to several, one per section at most (the recap of the reasons, the closing call to action), besides the minis of its reasons and of its FAQ. The recap stands under the button that closes the reasons: its bubble sums them up in a few sentences, and Pietra, who asks none of them, says it.

On the home page only, and only while its closing band is in view, Corsicamons also stroll across it now and then (`<CorsicamonParade />`, `components/corsicamon-parade.tsx`): several may be out at once, never two starting together, never the same one twice on screen, walking different ways; nothing strolls for a reader who asks for less motion. A post may have one Corsicamon of its own strolling (Castagna on its post), shown to every reader.

```mdx
<Corsicamon who="figatellu" size="big" mood="grinning">
  Le build relit chaque page avant de la publier.
</Corsicamon>
```

Its line, when there is one, is a short fact said by the character (« Le build relit chaque page avant de la publier. »), never a slogan or a cheer. It may stand between two paragraphs, or between a paragraph and a heading. A big Corsicamon with nothing to express is a hair in the soup: if the moment has no feeling to show, leave it out.

### Closing recap

A documentation page whose minis ask questions ends on a big Corsicamon, the last thing on the page, right before the previous and next buttons. It is the Corsicamon who asked the page's questions, `grinning`, its bubble saying in a sentence what the reader can now do (« Vous savez créer un site ou équiper un projet Next.js, puis le lancer en développement et le construire pour la production. »), its `caption` naming it under the sprite (« Castagna vous félicite&nbsp;! », "Castagna congratulates you!"). The bubble is the one summing-up line a page keeps, and the caption the one cheer: they close the comic strip the questions opened. Never with a caption on the home page, which ends on its call to action, nor on a page without questions.

```mdx
<Corsicamon who="castagna" size="big" mood="grinning" caption="Castagna vous félicite&nbsp;!">
  Vous savez créer un site ou équiper un projet Next.js, puis le lancer en développement et le construire pour la production.
</Corsicamon>
```

## 4. Roles: which Corsicamon

Each Corsicamon embodies one kind of passage, from what it is (worms in a cheese are bugs; a ham aged for months is prerendered work). A page that shows several picks, for each place, the Corsicamon whose role matches the passage it illustrates, not its favorite.

| Corsicamon | Role | Its passages |
|---|---|---|
| `figatellu` | the guide | what figatellultimate does, the home page, an overview |
| `donkey-sausage` | the newcomer | « c’est quoi ? », a first notion, a first step |
| `castagna` | the worker | installation, commands, a procedure under way |
| `coppa` | the structure | files and folders, keys, schemas, types, configuration |
| `fiadone` | the look | the interface, themes, components, CSS, Tailwind |
| `prisuttu` | the build | static generation, production, deployment, performance |
| `pietra` | the visitor | what a site's reader meets: search, languages, feeds, sharing |
| `casu-martzu` | the bug | an error, a diagnostic, a pitfall, troubleshooting |

A question about the content's structure, asked by a newcomer, is the structure's (`coppa`) when it is about the structure, the newcomer's (`donkey-sausage`) when it is about not knowing yet. When two roles fit, the passage's subject wins over the reader's state. A documentation page has one Corsicamon, the role of its subject, for every question and its recap: the reader follows one character through the page. From one page to the next, in reading order, the Corsicamon changes, and the pages are shared out evenly among the eight (three at most each, for twenty pages): the role that fits the subject gives way, when a neighbor already has it, to the next closest one (`figatellu` for writing content, `donkey-sausage` for a first translation). Other pages, such as a blog post, may change Corsicamon where the passage changes subject.

### Skits of the home page

In the step « Donnez votre couleur à votre site », each Corsicamon has one benefit of figatellultimate to itself, read in the documentation, and all of them are about how the site looks. Four lines tell it: the reader's situation, what figatellultimate does, a detail, then the bonus card. The third line gives the look card. The fourth gives the bonus, which is about what the site does out of sight (search, feeds, SEO) and does not restate the look. Each character offers that bonus in their own words. Figatellu’s last line stays his shout, and the bonus still arrives with it. General advice that would hold for any site (how to title a page, how to crop a photo) is off the subject. A benefit that the TV, the questions or another Corsicamon already tells is not told again. Figatellu alone shouts, once (checked by `tooling/__tests__/home-dialogue.test.ts`).

## 5. Moods: which face

The mood is the face of the moment: what the reader feels as they ask, or what the passage feels like. Every Corsicamon has the 25 moods of the table, named alike in every sheet, so a mood means the same face whoever wears it. Two sprites are exceptions: `coppa` mini has `pleading` instead of `neutral`, and `casu-martzu` mini has `grumpy` instead of `unamused`. A new sprite takes a mood of the table when it shows that face, and a new name, added here, only for a new face.

| Mood | The face | Fits |
|---|---|---|
| `smiling` | a gentle smile | a welcome, an easy step |
| `grinning` | a wide smile with teeth | a result reached, a feature that pleases |
| `tears-of-joy` | laughing hard, tears flying | rare: an absurd but true case |
| `winking` | one eye closed, a smile | a shortcut, a trick that works |
| `sad` | a frown, wet eyes | a limitation, a loss |
| `crying` | sobbing | data or work lost |
| `angry` | furrowed brows, clenched teeth | an error that blocks |
| `furious` | red face, steam or flames | rare: a repeated, costly failure |
| `surprised` | wide eyes, round open mouth | a behavior nobody expects |
| `scared` | pale or blue face, sweat, trembling | a risk: production, deletion, a migration |
| `confused` | uneven brows, a wavy mouth | « c’est quoi ? », « et si… ? » |
| `suspicious` | a side-eye, one raised brow | « vraiment ? », a claim to check |
| `thinking` | hand on chin, eyes up | « comment choisir ? », a trade-off |
| `shy` | a blush, a sweat drop | a beginner's question |
| `in-love` | heart eyes | a feature the reader will love |
| `sleepy` | eyes closed, Zzz | a slow step, a long wait |
| `bored` | droopy lids, chin on hand | a repetitive task the tool takes over |
| `disgusted` | tongue out, green face | a hack the tool spares the reader |
| `mocking` | laughing, often pointing | rare: a usual mistake |
| `smug` | half-lidded eyes, a satisfied smile | a check that catches a mistake |
| `unamused` | a flat stare, arms crossed | a precondition that wastes time |
| `scheming` | a sly toothy grin | a clever combination |
| `facepalm` | hand over face, wincing | a usual mistake, an obvious cause |
| `neutral` | blank wide eyes, a straight mouth | a plain fact, a definition |
| `evil` | a dark face, a fanged grin | rare: a trap |
| `pleading` | big shiny eyes, a blush | (coppa mini only) a request |
| `grumpy` | a frowning glare, no teeth | (casu-martzu mini only) an annoyance |

A question takes the mood of the reader asking it (`confused`, `thinking`, `surprised`, `scared`, `shy`); a big Corsicamon takes the mood of the moment (`grinning` on a result, `facepalm` on a usual mistake). The loud moods (`furious`, `tears-of-joy`, `evil`, `mocking`) are rare on a documentation page.

## 6. What is checked

`tooling/__tests__/corsicamons.test.ts` reads the content and fails when:

- a sprite folder, a post about a Corsicamon or a table of them names one the Corsicadex does not have;
- a sprite a page names does not exist (the MDX is not type-checked, so this is the check);
- a mini's words are more than one paragraph, or do not end with `?`;
- a section shows two (the questions of a `<Questions>` and the closing recap aside, and a mini under each reason of the home page), or a page but the home page two big ones;
- a documentation page but its index asks no question, or shows two different Corsicamons;
- two documentation pages next to each other in reading order show the same Corsicamon, or one shows on more pages than an even share among the eight;
- a documentation page with minis does not end on its recap, or its caption does not name it; or another page has one;
- the paragraph after a mini is a heading, a code block, a table or a component, or does not open as an answer (« Oui », « Non », « Si », « Rien », « En effet », « Bien sûr », « Pas du tout », « Tout à fait », "Yes", "No", "Nothing", "Indeed", "Of course", "Not at all");
- a page and its translation show different Corsicamons, or in another order.

The example's `example:browse` checks in Chromium that each mini stands above its answer and aligned with it, its face 72 pixels and before its bubble, that the home page's questions open their answers, and that the face wobbles again on each pointer entry. Which Corsicamon suits a passage, whether the question is one a reader asks, and whether the answer reassures, stays the writer's judgment: read the page once with the mascots alone, as a comic strip, and cut every one whose question the reader would not have asked.
