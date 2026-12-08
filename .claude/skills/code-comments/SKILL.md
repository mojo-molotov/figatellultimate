---
name: code-comments
description: The comment policy of figatellultimate's code - module headers, JSDoc, inline `//` comments and CSS comments in TypeScript, JavaScript and stylesheets - with a catalogue of comment smells and a scanner that flags them. Use this skill whenever you write, rewrite, review or clean up comments or JSDoc in this repository, add a module or an export, change code whose comments might now be wrong, or when the user says comments are slop, telegraphic, dense, pompous, out of date or "too much", even if they only say "clean up this file" or "document this".
---

# Comment policy

A comment carries what the code cannot say: why it is written this way, what would break otherwise, which invariant holds and which test checks it, which alternative was rejected. Everything the code already says, a comment repeats at a cost: it has to be read, and it rots when the code changes and the comment does not.

This skill covers comments in code: module headers, JSDoc, inline `//` and CSS `/* */`. The prose of the site and the documentation follows the docs-writing skill. The structural rules of `CLAUDE.md` (what a module header holds, a full JSDoc on every export, lines within 120 columns, no `*/` inside a comment, no ids, no process traces) apply as they are; this skill says how to write the sentences that fill them.

## Kinds of comments and their readers

| Kind | Reader | Says |
| --- | --- | --- |
| Module header | Someone about to change the module | What it is, its flow (a diagram when it helps), its key decisions and why, the invariants a change could break silently with the test file checking them, its limitations |
| JSDoc on an export | Someone calling it, in their editor | What it does and returns, from the outside; when it throws; a short example |
| Inline `//` | Someone reading this line | Why this line is so, the failure it prevents, the external quirk it works around |
| CSS `/* */` | Someone changing the look | Only what the rule cannot say: the failure it avoids, a browser's quirk, who sets a variable or an attribute, where a value comes from. Most rules need none |

An interface comment (JSDoc) never describes the implementation; an implementation comment never repeats the interface. A decision that shapes a whole module goes in its header, not on the line that happens to implement it.

## Work in this order

1. **Read the code first**, all of it that the comment speaks about. A comment written from the name of a function describes what the name promises, not what the code does.
2. **Try to make the comment unnecessary.** If a comment explains what a block does, extract the block into a function named after it; if it explains a variable, rename the variable. A comment that is hard to write often marks code that is hard to read: fix the code first.
3. **Write what is left**: the why, the failure prevented, the invariant, the unit or the limit, the rejected alternative. Name the failure concretely ("a folder named `constructor` would find `Object.prototype`'s function"), not abstractly ("for safety").
4. **Run the scanner**, then do the judgment passes below.
5. **When code changes, reread its comments.** A comment that no longer matches the code is worse than none: readers trust it. The module header's invariants must name tests that still exist and still check them.

## The rules that matter most

These are the faults most often found in this repository's comments. The full catalogue, with before and after examples taken from the code, is `references/smells.md`.

**Write sentences, with a subject and a verb.** A comment is read by someone who does not have the context in mind. "Its end: ↓ stays on it" makes them reconstruct the subject; "At the list's end, ↓ stays on the last item" does not. Noun phrases chained with colons, semicolons and appositions ("The field's row: the input, the spinner; its select, …") are notes, not explanations.

**One fact per sentence, and few colons.** A colon introduces a list, an example or a consequence, once per sentence at most. Two colons in one sentence mean two sentences.

**Name the failure the code prevents.** The most useful inline comment says what would go wrong without the line: "Assigning the canvas's size clears its bitmap: reassign it only when the pixel size changes." It stops the next reader from "simplifying" the code back into the bug.

**Say what it does, positively.** "X, never Y" and stacked negations ("no A, no B, never C") define a thing by what it is not. Write what it does; keep a negation only where a reader would expect the opposite, and give its reason.

**Values, not adjectives.** "Comfortable breathing room under the navbar" says nothing; "A followed anchor stops 5.5rem below the screen's top, so that the floating navbar does not cover its heading" says what the rule does and why. No decoration in CSS comments: crisp, frosted, luminous, bouncy, cleanly, smoothly, elegant, polished, premium. Name the color, the size, the duration, the behavior.

**Describe the present.** No "now", "previously", "no longer", "the old way", no trace of how the code came to be or who asked for it. That history lives in git.

**Don't paraphrase the code.** `/** Returns the user's id. */` on `userId()`, or a `@param` that repeats the parameter's type, adds reading and no information. A trivial member gets a one-line summary that says what the name cannot (a unit, a default, a range), or the shortest true sentence.

**Keep the terms of the code.** A comment uses the names the code and the rest of the module use, with backticks for identifiers, selectors, attributes and values. A synonym makes the reader wonder whether it is a different thing.

## TypeScript and JavaScript comments

Inline `//` comments in this code are mostly justified: they name a quirk or a failure. The excess sits in two places, and that is where to cut.

- **Module headers.** The invariants are the essentials only, one sentence each, bulleted under `Invariants, checked by` and the test file. The test titles are the exhaustive list; a header that copies them rots. A header's description is a few short sentences: what the module is, then one fact per sentence. A paragraph that reads as one breath of appositions gets split at every colon and semicolon.
- **Members' JSDoc.** A property or prop of an exported type gets a comment only when it says more than its name and type: a unit, a default, a format, an example, a constraint. "Active locale code." on `locale: string` goes.

What stays, whatever the scanner says:

- the JSDoc of an export, with `@param`, `@returns`, `@throws` and `@example`: `tooling/__tests__/docs.test.ts` requires them;
- bundler and tool directives (`webpackIgnore`, `turbopackIgnore`, `@vite-ignore`, `eslint-disable-next-line` with its reason, `@ts-expect-error`);
- a negation that names the failure a check catches, in a test or a browser script ("the reader stays where they were, never taken back up to the header's button"): there, "never" is the assertion.

Rewriting a paragraph keeps every fact it held. Before writing a reason the old text did not give ("so that…"), check it in the code or the test: an invented reason is worse than none.

## CSS comments

A stylesheet is where comments swell most, because a rule looks terse and it is tempting to narrate it. The selector already names the component (`[data-slot='pager']`), the media query already names the screen (`@media (max-width: 36rem)`), the declarations already say the layout (`display: grid`, `justify-content: flex-end`). A comment that restates them is noise, and a comment that describes the look ("raised cards with serif titles", "a terracotta rule below the title") goes stale with the first redesign.

Most rules carry no comment. One earns its place by saying something the rule cannot:

- **the failure it avoids**: "A tap would leave the hover stuck.", "`clip` creates no scroll container, which would break `position: sticky`.";
- **a browser's quirk**, named: "Safari on iOS leaves parts of a transformed fixed scroller unpainted until it scrolls again.";
- **who sets what the rule reads**: "`ImageZoom` sets `transform-origin` to the pressed point.", "Set by `tocScript` before the first paint.";
- **where a value comes from**: a WCAG criterion (`WCAG 2.5.8: at least 24px tall.`), a measured ratio, a sampled spring, the z-index of the layer above;
- **a cascade reason**: why `!important`, why a more specific selector, why a `transition` repeats an earlier one's property;
- **a rejected alternative** someone would otherwise try again.

Keep such a comment to one or two lines, on the declaration it explains rather than above the whole rule when only one declaration needs it. No section labels (`/* Pager */`, `/* Search dialog */`): the slot names are the sections. A module header for a stylesheet entry point keeps the structure of `CLAUDE.md` (what, key decisions, invariants); a partial needs none.

## The scanner

`scripts/comment-scan.mjs` reads the comments of `.ts`, `.tsx`, `.mts`, `.js`, `.mjs` and `.css` files (through the TypeScript parser when the repository has `typescript`, so that a `/*` inside a string such as `'**/*.mdx'` is not taken for a comment; skipping `@example` blocks, diagrams, indented code, directives, inline code and URLs) and reports the smells a machine can find: colon chains, "X, never Y" slogans, stacked negations, telegraphic "Its X:" openings, decorative adjectives, filler words, em dashes, history, ids and sentences over 40 words.

```sh
node .claude/skills/code-comments/scripts/comment-scan.mjs packages/ui/src/styles --summary
node .claude/skills/code-comments/scripts/comment-scan.mjs packages/search/src/react/search-box.tsx
node .claude/skills/code-comments/scripts/comment-scan.mjs <files> --strict   # exit 1 on any finding
node .claude/skills/code-comments/scripts/comment-scan.mjs <files> --full     # whole sentences, not excerpts
```

A finding is a question, not a verdict. A colon before a list is right; "never" is right where a reader would assume the opposite; "Its name: a key in the messages." is the house style for a short `@param`. Justify each one you keep. A file with no finding can still be full of comments that paraphrase the code: only reading finds those.

## Judgment passes

Read the comments of the file once for each:

1. **Covered comment.** Hide the comment and read the code alone. Whatever the code says by itself goes; what remains is the comment. In a stylesheet, this pass removes most of them.
2. **Against the code.** Every claim is true now: each value, each selector, each behavior, each test named in an invariant. Fix or delete every claim the code does not back.
3. **Members.** In an exported type or a props interface, cover each member's comment: if the name and the type say it all, delete it.
4. **The deletion test.** For each comment, would a reader lose anything if it were gone? If not, delete it.
5. **The simplification test.** For each non-obvious line without a comment, would someone remove or "fix" it? If so, write the comment that stops them, naming the failure.
6. **As a newcomer.** Read each comment without the surrounding context in mind. A sentence you have to read twice gets split.
7. **Aloud.** Colon chains, appositions and slogans are easy to hear.

## Sources

The policy draws on John Ousterhout's *A Philosophy of Software Design*, Google's TypeScript style guide, Ellen Spertus's best practices for code comments, the comment smells of refactoring literature, and research on comment smells and code-comment inconsistency. All are listed in `references/sources.md`.
