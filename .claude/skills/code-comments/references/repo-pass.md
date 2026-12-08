# A pass over the whole repository

How to clean the comments of hundreds of files without breaking the code, losing a fact or rewriting what was right. This method comes from two passes over this repository: every stylesheet, then the 624 TypeScript and JavaScript files.

## 1. Inventory

```sh
node .claude/skills/code-comments/scripts/comment-scan.mjs packages tooling examples/next --summary
```

The counts say where the scanner sees smells, not where the excess is. Sample by hand too: open ten files of each kind (component, pure module, test, stylesheet, script) and read their comments with the judgment passes. The two passes found:

- in stylesheets, comments that restate the rule or describe the look, which the scanner barely sees;
- in TypeScript, member paraphrases and copied invariants (now scanned), dense headers (seen as long sentences and colon chains), and few bad inline comments.

## 2. Triage by kind, not by file

Group the work by smell, because each smell has one treatment:

| Smell | Treatment | How |
| --- | --- | --- |
| Member paraphrase | Delete | Scripted, from a reviewed list |
| Copied invariants | Rewrite as essential bullets | By hand, test file open |
| Dense header or `@returns` | Split into sentences | By hand, fact list in mind |
| CSS restated rule, look, label | Delete | By hand, file by file |
| Filler, decoration, history | Delete the word or rewrite the sentence | By hand |
| "never" slogans | Read each; most stay | By hand |

Ask the user before a decision that changes the policy itself (how many invariants a header keeps, whether members' comments go); apply it everywhere once decided, and write it into `CLAUDE.md` and this skill.

## 3. Scripted edits, safely

A script is right for a mechanical change applied to a reviewed list: deleting the JSDoc blocks of listed members, replacing a header paragraph by a planned one. Rules learned the hard way:

- **Find comments with the TypeScript parser**, never with a pattern: `'**/*.mdx'` in a string holds a `/*`, and `//` appears in URLs.
- **Review the list before applying it.** The scanner's `member-paraphrase` has false positives; a script deletes them all.
- **A helper module has no top-level effects.** A Python helper whose top-level code ran when imported by another script replaced 83 headers with plan text. Put the entry point behind `if __name__ == '__main__'`.
- **Match blank lines explicitly.** In a multiline pattern, `^\s*` swallows the empty lines before it; use `[ \t]*`.
- **Recover from git, file by file.** When a script damages a part of a file, restore that part from `git show HEAD:<file>` and keep the other edits; never `git checkout` a file that holds other work.
- **Rewrap after a rewrite.** A rewritten paragraph is rewrapped at 120 columns with its prefix (` * `, ` *     - `, `// `), and Prettier runs after.

## 4. Rewrites by hand

For each dense paragraph: show it flattened on one line, list its facts, write the new sentences, check each fact is still there, and check each new "so that…" against the code or the test. Single-line JSDoc (`/** … */`) that grows past 120 columns becomes a block.

## 5. Checks

```sh
pnpm exec prettier --write <changed files>
pnpm exec eslint . --fix
pnpm check
```

`tooling/__tests__/docs.test.ts` fails on a header line over 120 columns, a wrapped diagram, an export without its JSDoc tags, and a process trace. A `*/` written inside a comment breaks the parse, so typecheck catches it. Run the scanner again: the counts should fall, and what remains should be findings you chose to keep.

## 6. Commits

Two commits: the comments (`docs: …`), then the skill and `CLAUDE.md` changes the pass taught (`chore(skills): …`). The body says what was cut and the rule behind it, never "as asked".
