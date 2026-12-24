---
name: code-comments
description: The comment policy of figatellultimate's code - module headers, JSDoc on exports and members, inline `//` comments, test comments and CSS comments in TypeScript, JavaScript and stylesheets - with a catalogue of comment smells, a template per kind of comment, a method for repository-wide passes, and a scanner that flags what a machine can find. Use this skill whenever you write, rewrite, review or clean up comments or JSDoc in this repository, add a module, an export or a stylesheet rule, change code whose comments might now be wrong, or when the user says comments are slop, telegraphic, dense, pompous, out of date or "too much", even if they only say "clean up this file", "document this" or "pass the chainsaw".
---

# Comment policy

Write all code comments in English, including JSDoc, test comments and stylesheet comments. Only translate a comment when it guides the reader inside a code snippet in multilingual documentation. Use the article’s language for that comment. Keep implementation notes in English.

A comment carries what the code cannot say: why it is written this way, what would break otherwise, which invariant holds and which test checks it, which alternative was rejected, where a value comes from. Everything the code already says, a comment repeats at a cost: it has to be read, and it rots when the code changes and the comment does not.

This skill covers comments in code. The prose of the site and the documentation follows the docs-writing skill.

## What a header and a JSDoc hold

`tooling/__tests__/docs.test.ts` checks the form, in the packages, the tooling and the example.

- **A module's header**: what it is; its architecture, with an ASCII diagram of the flow when it helps; its key design decisions and why, the alternatives rejected included when it matters; its essential invariants; its limitations. Lines stay within 120 columns (`printWidth` in `prettier.config.js`), and a diagram stays aligned, without wrapped continuation lines.
- **Its invariants** are only those a change could break silently, one sentence each, bulleted under "Invariants, checked by" and the test file that checks them, or under "Invariants, checked by the test each one names:" when each bullet names its own. The test files named exist. The exhaustive list lives in the test titles.
- **An export's JSDoc**: a summary, `@param`, `@returns`, `@throws` when it throws, and an `@example` for public functions and components, kept short, since the detail lives in the module's header. A result an example states (`chunkCountOf(500); // 21`) is written whole and never guessed: the test runs it in the packages without I/O, where one had kept the answer of an earlier constant, and another left out two fields. Elsewhere, run it yourself. What is not the exact value is said in words.
- **A member of an exported type** gets a comment only when it says more than its name and type: a unit, a default, a format, a constraint.
- **No id and no process trace**: no decision, spec, step or bug number, no "as chosen with the user". A decision taken with the user is a key design decision like the others, with its reason.
- Never write `*/` inside a comment (a path like `.figatellultimate/*/index.js`): it closes the comment.

The rest of this skill says how to write the sentences that fill them, and what to cut.

## Where the excess is

Passes over the whole repository (every stylesheet, then every TypeScript and JavaScript file) found the excess in predictable places, and almost none in others. Spend the effort where it is:

| Kind | What a pass found | What to do |
| --- | --- | --- |
| CSS comments | Most restated the selector or described the look | Delete most; keep the failure, the quirk, who sets what, where a value comes from |
| Module headers | Invariants copied from the test titles into one sentence; descriptions packed into one breath of appositions | Essential invariants as bullets under the test file; one fact per sentence |
| JSDoc of members | "Active locale code." on `locale: string`, by the dozen | Delete; keep a unit, a default, a format, an order, a constraint |
| `@returns` of exports | The whole behavior in one sentence of semicolons | Split into sentences, keeping every fact |
| Inline `//` | Mostly justified: a quirk, a failure prevented | Light cuts: filler, decoration, slogans |
| Test comments | Mostly justified: a precondition, a scenario's numbers | Keep "never" when it is the assertion |

Each kind has a template, with real examples, in `references/kinds.md`. Read the section of the kind you are writing.

## Work in this order

1. **Read the code first**, all of it that the comment speaks about, and the test the header names. A comment written from the name of a function describes what the name promises, not what the code does.
2. **Try to make the comment unnecessary.** If a comment explains what a block does, extract the block into a function named after it; if it explains a variable, rename it. A comment that is hard to write often marks code that is hard to read.
3. **Write what is left**: the why, the failure prevented, the invariant, the unit or the limit, the rejected alternative. Name the failure concretely ("a folder named `constructor` would find `Object.prototype`'s function"), not abstractly ("for safety").
4. **Run the scanner**, then do the judgment passes below.
5. **When code changes, reread its comments.** A comment that no longer matches the code is worse than none: readers trust it. A header's invariants name tests that still exist and still check them.

For a pass over many files, follow `references/repo-pass.md`: inventory, triage by kind, scripted edits for the mechanical cuts, rewrites by hand, and the checks that catch a script gone wrong.

## The rules that matter most

The full catalogue, with before and after examples from this repository, is `references/smells.md`.

**Write sentences, with a subject and a verb.** "Its end: ↓ stays on it" makes the reader rebuild the subject; "At the list's end, ↓ stays on the last item" does not. Noun phrases chained with colons and appositions are notes, not explanations.

**One fact per sentence, and few colons.** A colon introduces a list, an example or a consequence, once per sentence at most. Two colons, or two semicolons, mean two sentences.

**Name the failure the code prevents.** "Assigning the canvas's size clears its bitmap: reassign it only when the pixel size changes." It stops the next reader from "simplifying" the code back into the bug.

**Say what it does, positively.** "X, never Y" and stacked negations define a thing by what it is not. Keep a negation where a reader would assume the opposite, with its reason, and in a test, where "never" is the assertion.

**Values, not adjectives.** No crisp, frosted, luminous, bouncy, cleanly, smoothly, comfortable, premium. Name the color, the size, the duration, the behavior.

**Describe the present.** No "now", "previously", "no longer", no trace of how the code came to be or who asked for it. Git holds the history; a header holds the decision and its reason.

**Don't paraphrase.** A summary that repeats the function's name, a `@param` that repeats the type, a member comment that repeats the member: delete them, or say what the name cannot.

**Say it once.** A decision lives in the module header; a constant's comment that repeats it goes. An invariant lives in the test's title; the header keeps only the ones a change could break silently.

**Keep the terms of the code**, with backticks for identifiers, selectors, attributes and values. A synonym makes the reader wonder whether it is a different thing.

## Rewriting without losing or inventing

Most of a pass is rewriting dense paragraphs. Two mistakes cost more than the slop they fix:

- **A dropped fact.** Splitting "yielded as built, they fit in 384 MB" into tidy sentences lost the number once. List the facts of the old paragraph, then tick each one in the new.
- **An invented reason.** A rewrite reaches for "so that…" and fills it with something plausible. Before writing a reason the old text did not give, find it in the code or the test; if neither says it, leave it out. A claim the test does not check ("the address keeps no fragment") is deleted, not polished.

## What stays, whatever the scanner says

- The JSDoc of every export, with `@param`, `@returns`, `@throws` and `@example`: `tooling/__tests__/docs.test.ts` requires them.
- Tool directives: `webpackIgnore`, `turbopackIgnore`, `@vite-ignore`, `eslint-disable-next-line` with its reason, `@ts-expect-error`, `prettier-ignore`.
- ASCII diagrams in headers, aligned and without wrapped lines (checked by `docs.test.ts`).
- A negation that is the behavior: an assertion in a test ("the reader stays where they were, never taken back up"), a guarantee of an API ("always a value, never an exception").
- A short `@param` in the house style: "Its name: a key in the messages."

## The scanner

`scripts/comment-scan.mts` reads the comments of `.ts`, `.tsx`, `.mts`, `.cts`, `.js`, `.mjs`, `.cjs` and `.css` files. TypeScript and JavaScript go through the project's own TypeScript parser, so that a `/*` inside a string such as `'**/*.mdx'` is not taken for a comment; `@example` blocks, diagrams, indented code, directives, inline code and URLs are skipped. It reports:

- per sentence: colon chains, "X, never Y" slogans, stacked negations, telegraphic "Its X:" openings, decorative adjectives, filler words, em dashes, history, ids, sentences over 40 words, and invariants run together with semicolons (`copied-invariants`);
- per member: a one-sentence JSDoc on a property that adds at most two words to its name and type, with no code, number, default, order or format (`member-paraphrase`).

```sh
node .claude/skills/code-comments/scripts/comment-scan.mts packages --summary   # counts per smell
node .claude/skills/code-comments/scripts/comment-scan.mts packages/ui/src/navbar.tsx
node .claude/skills/code-comments/scripts/comment-scan.mts <files> --full       # whole sentences, not excerpts
node .claude/skills/code-comments/scripts/comment-scan.mts <files> --strict     # exit 1 on any finding
```

A finding is a question, not a verdict. After the repository's passes, most of what remains is kept on purpose: "never" naming a test's assertion, `member-paraphrase` on a label (`/** The "see more" button. */ more: string`) or on one side of a pair (`/** The page by night. */ dark: string`). Justify each one you keep. A file with no finding can still be full of paraphrase: only reading finds it.

## Judgment passes

Read the comments of the file once for each:

1. **Covered comment.** Hide the comment and read the code alone. Whatever the code says by itself goes. In a stylesheet, this pass removes most comments.
2. **Against the code.** Every claim is true now: each value, selector and behavior, and each test named in an invariant. Fix or delete every claim the code does not back.
3. **Members.** In an exported type or a props interface, cover each member's comment: if the name and the type say it all, delete it.
4. **Once.** A fact said in the header and again on a constant, or in a test title and again in the header's invariants, is said once, where its reader looks.
5. **The deletion test.** Would a reader lose anything if the comment were gone? If not, delete it.
6. **The simplification test.** For each non-obvious line without a comment, would someone remove or "fix" it? If so, write the comment that stops them, naming the failure.
7. **As a newcomer, aloud.** A sentence you read twice gets split; colon chains, appositions and slogans are easy to hear.

## Sources

The policy draws on John Ousterhout's *A Philosophy of Software Design*, Google's TypeScript style guide, Ellen Spertus's best practices for code comments, the comment smells of refactoring literature, and research on comment smells and code-comment inconsistency. All are listed in `references/sources.md`.
