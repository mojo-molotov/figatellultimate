# Human tone in technical pages

Cutting hard removes repetition and filler. It must not remove the reasoning: a page that is only snippets and tables reads like a dump, and a reader cannot tell why a step exists or which option fits their case. The best hand-written technical articles share a handful of moves that keep them short and still human. Each is listed with how it applies here, under this skill's other rules (the reader addressed where they act, no smileys, no jokes, no exclamation marks).

## The arc of a page that builds something

Good guides follow the same arc, whatever they build. Each step answers the question the previous one raised, so the reader never wonders why they are reading a section.

1. **The goal, shown.** What the reader will have at the end, before any explanation: a screenshot, the generated URL, the command's output, the final tree. Seeing the result first lets the reader judge whether the page is for them and recognize success when they get there.
2. **The obstacle.** Why the obvious approach does not work, in one or two sentences, which is why the tool or the technique exists (« une jauge se règle par le zoom d’une image, mais l’éditeur ne prend pas de variable pour le zoom »). Without it, the solution looks arbitrary.
3. **The principle in plain words**, then **its outline**: the steps as a short list of what happens, before any real code (« afficher le fond ; afficher la jauge ; à chaque image, calculer le pourcentage et l’appliquer »). The reader holds the shape; the code then fills a frame they already have.
4. **What it takes.** The pieces the build needs, each with its one-line role: the packages, the files, the functions (`actor_hp(id)`, the current points; `percent(value, max)`, the ratio).
5. **The assembly**, outline line by outline line, then **the complete code** once, whole, ready to paste.
6. **Variations**, a sentence each, as the ending (the gauge turning from green to red as it empties). A page ends on what the reader can do next, never on a summary.

Scope is stated at the start when a reader could expect more: « La page couvre le stockage de l’ordre, pas l’interface qui le modifie. »

## Growing examples

A page that teaches several capabilities builds one example at a time, each bigger than the last and reusing it: a first zone, then a zone that follows a character, then a polygon for a full stealth system. A minimal version first, the complete one after (« version minimale », then every option). A reader can stop at any section with something that works.

## Usage by situation

How-to content is cut by the reader's situation, not by the API's functions: the moment a character joins, the moment one leaves, the whole team changing at once. Each situation is a heading, as a noun phrase (« Départ d’un personnage », « Équipe remplacée d’un coup »), with exactly the steps it needs.

## Reference in the shape of the thing

A reference follows the structure the reader meets in the tool: a dialog's three parts in their order (the variable, the operation, the operand), a configuration object's keys in the order they are written, a command's arguments in signature order. The reader finds an entry by looking at the screen or the code, without a search.

## Pitfalls under their own heading

A mistake with a real cost (a crash, lost data, a silent wrong result) gets its own short section, named after the pitfall (« Division par zéro »), right where the reader meets the feature: what happens, the guard, and the one related surprise (integers truncate, 2 / 3 gives 0). Not a callout lost in a paragraph, not a warnings page at the end.

## Scope marked where it applies

A fact true only for one version, one framework or one mode carries its scope at the place it applies, in the heading or the first words (« Next.js 16 seulement », "with `splitRoutes: true`"), so readers outside it skip the section without reading it.

## Series

A page that continues another opens on two sentences of what the earlier one established, so it can be read alone, and ends with what the next one will build.

## Write as a native technical writer

French and English technical writers who write their own language share a few habits that generated text lacks. Measured on React, Astro, Python, PostgreSQL, Tailwind and Stripe, in both languages, they come down to four.

- **One idea per sentence, several sentences per paragraph.** The sentences stay simple, and the paragraph groups those of one subject. Density comes from that grouping, never from a sentence that piles commas, appositions and « et ».
- **Connectives.** A fifth to a half of the sentences say how they follow from the last one: « donc », « mais », « pourtant », « alors », « sinon », "so", "but", "still", "then", "otherwise".
- **The reader where they act.** An instruction, a condition, a choice addresses the reader (« vous » and the imperative, "you" and the imperative); a description keeps the thing as its subject.
- **The purpose before the code.** A sentence opens on what the reader wants (« Pour garder une page hors de la production, », "To place a page among its siblings,") and names the option after.

- Before: « Une liste filtrée, triée et paginée, dont tout l’état tient dans l’URL. »
- After: « Une collection à facettes est une liste que le lecteur filtre, trie et parcourt page par page. Tout son état tient dans l’URL, donc une vue filtrée se partage par un simple lien. »
- Before: "A list filtered, sorted and paginated, with its whole state in the URL."
- After: "A faceted collection is a list that readers filter, sort and page through. Its whole state lives in the URL, so a filtered view can be shared with a plain link."
- Before: « `watch` garde le dernier code généré valide tant que le build suivant échoue. »
- After: « Quand un build échoue, `watch` garde le dernier code généré valide. Votre site continue donc de tourner pendant que vous corrigez. »
- Before: "`watch` keeps the last valid generated code while the next build fails."
- After: "When a build fails, `watch` keeps the last valid generated code. Your site keeps running while you fix the error."

## Open on the reader's problem

The first sentence names what is tedious, fragile or impossible without the thing, then what the thing changes. Not a definition, not a feature list.

- Weak: « `@figatellultimate/facets` fournit un moteur de collections à facettes. »
- Better: « Une longue liste d’articles se filtre et se trie, et chaque vue se partage par un lien. »

## Situation, problem, solution

A fix, a workaround or a limit is told in three short beats: what the reader is doing, what goes wrong and why, what to write instead. The cause in one sentence is what makes the fix trustworthy; a reader who understands it can adapt it.

## Concepts before commands

When a page relies on a notion the reader may not hold (a key, a grammar, a reading position), it gets one paragraph, with an example, before the first command that uses it. Then every command reads as an application of it. A term is defined where it is first needed, never in a glossary at the end.

## Each command: syntax, arguments, example, result

For an API or a command the reader calls by hand: its signature, each argument with its unit, range and default (« de 0 à 255, 255 par défaut », "in frames, 1/60 s"), one realistic call, and what it produces (output, screenshot, generated URL). The result closes the loop: the reader checks their own run against it.

## Sections that lead into each other

A page is a path. When one section depends on the previous one, its first sentence says so with the fact itself, not a narration: « Les profils reprennent les couleurs déclarées plus tôt. » rather than « Maintenant que nous avons vu les couleurs, passons aux profils. » Order sections so that this link is always backward, never forward.

## Answer the question the reader is about to ask

Where a reader stops and wonders ("which pixel of the sprite is its position?", « pourquoi la page change-t-elle quand je filtre ? »), the next sentence answers it, plainly, as a fact. Do it at the one or two places in a page where confusion is real, not as a rhetorical device every paragraph. On the example site, those places are where a Corsicamon may ask the question in a bubble (`mascots.md`); the answer stays in the text.

## When to use which

When a page offers two or more ways to do one thing (a route for every page or a route per base, implicit or explicit notation), it ends with concrete situations and the choice each calls for, then the one rule that sums them up (« ne pas mélanger deux types de coordonnées dans une même zone »). This is the section readers come back to.

## The constraint behind the design

A design that looks odd makes sense once its constraint is said: memory, a framework's routing, a browser limit. One sentence of why turns a rule to memorize into a consequence to understand. It belongs in explanation pages and in the « when to use which » part of a guide, not in every reference row.

## An image for a mechanism

A mechanism that has no everyday equivalent gets one concrete comparison, kept short and exact (a canvas rolled between two cylinders, repainted where nobody sees it, for a scrolling buffer). One per page at most, and only where the plain description failed a reread.

## Name the usual mistake

When readers commonly get something wrong, often because older material taught it wrong, the page says what the mistake is and what is true instead, once, in its own sentence.

## What stays out

- Jokes, puns, theatrical asides, smileys, emoticons, a signature line, exclamation marks. The site's mascots are not smileys: a Corsicamon voices a real question in plain words, under the rules of `mascots.md`.
- Narration of the writer (« je vous montre », « nous allons voir ») and of the reader (« vous l’aurez compris »).
- A conclusion that summarizes the page or hopes it was clear.
