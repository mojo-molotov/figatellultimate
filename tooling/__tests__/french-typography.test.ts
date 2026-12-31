/**
 * French typography: the example's French text is spaced the French way, with no-break spaces, so that a colon, a
 * question mark or a closing guillemet never starts a line.
 *
 *     content/**.mdx (not under en/)  ─┬─> its body, a no-break space written `&nbsp;` ─┐
 *                                      └─> its frontmatter, the character U+00A0       ─┼─> prose ──> findings
 *     messages/fr.ts (its strings)    ───> the character U+00A0                        ─┘
 *
 * The rule (CLAUDE.md, "Language & interaction"):
 *     - a no-break space before ":", ";", "!" and "?", and inside « »;
 *     - never an ordinary space there, nor none at all before ";", "!" and "?";
 *     - in an MDX body, the no-break space written `&nbsp;`, never the character (U+00A0, nor the narrow U+202F);
 *     - a typographic apostrophe (’, U+2019) between two letters, never a straight one (').
 *
 * Key design decisions:
 *     - A no-break space of a word's width, never the narrow one: the system font draws U+202F under two pixels wide,
 *       which reads as no space at all.
 *     - `&nbsp;` in an MDX body: an invisible character cannot be told from a space in an editor, the entity can.
 *       YAML and TypeScript strings do not decode it, so the frontmatter and the messages keep the character.
 *     - In the frontmatter, the fields the site shows (`title`, `metadescription` on the cards) are spaced the French
 *       way; `metaTitle`, which only the tab and the link previews show, has plain spaces, as `@figatellultimate/site`
 *       gives the meta descriptions.
 *     - The prose only: code blocks, inline code, URLs and link targets follow their own syntax (`?page=2`, `a: b`).
 *     - A colon without any space is not reported: times, ratios and keys (`10:30`, `1:2`) are not prose.
 *     - The apostrophe between two letters only: a quote opening or closing a string (`'archive'`) is code's.
 *     - The messages' strings are read with the compiler, so that the code's own `;` is never mistaken for prose.
 *
 * One wording is checked with it, in both languages: a link that leads nowhere is « un lien mort », "a broken link",
 * and it is nobody's: « mes liens morts » says that the reader's site already has some.
 *
 * The English text (`en` folders, `messages/en.ts`) takes no such space, and is checked for its apostrophes alone: a
 * typographic one between two letters, as the French.
 *
 * Limitations: a French text outside the content and the messages (a component's literal) is not checked, and has
 * none by design.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const EXAMPLE = join(ROOT, 'examples', 'next');

/** What the rule leaves out of a text: fenced and inline code, URLs, and Markdown link targets. */
const NOT_PROSE = /```[^]*?```|`[^`\n]*`|https?:\/\/\S+|\]\([^)]*\)/g;

/** A wrong spacing: an ordinary space (or none) where a no-break one belongs, the text's no-break spaces as U+00A0. */
const WRONG = [
  { pattern: /[ \t\u202f][:;!?]/g, fix: 'a no-break space before ":", ";", "!" and "?"' },
  { pattern: /[\p{L}\p{N})\]»][;!?](?=\s|$)/gu, fix: 'a no-break space before ";", "!" and "?"' },
  { pattern: /«(?!\u00a0)|(?<!\u00a0)»/g, fix: 'a no-break space inside « »' },
  { pattern: /(?<=\p{L})'(?=\p{L})/gu, fix: 'a typographic apostrophe (’) instead of a straight one' },
] as const;

/** A no-break space written as a character in an MDX body, where `&nbsp;` belongs. */
const CHARACTER = { pattern: /[\u00a0\u202f]/g, fix: '`&nbsp;` instead of the invisible character' } as const;

/** An entity in YAML, which does not decode it: the page would show `&nbsp;` as such. */
const ENTITY = {
  pattern: /&nbsp;/g,
  fix: 'the character U+00A0 instead of `&nbsp;`, which YAML does not decode',
} as const;

/** A field only machines read (the tab's title, the link previews'): plain spaces, as the meta descriptions get. */
const MACHINE_FIELD = {
  pattern: /^metaTitle:.*[\u00a0\u202f]/gm,
  fix: 'plain spaces in `metaTitle`, which only the tab and the link previews show',
} as const;

/** The frontmatter of an MDX file, then its body. */
const FRONTMATTER = /^---\n[^]*?\n---\n/;

/**
 * The findings of some patterns in a text, each with its line and how to fix it.
 *
 * @param text - The text, as written.
 * @param prose - The same text, its non-prose blanked, of the same length line by line.
 * @param rules - The patterns to report.
 * @param lineOffset - The lines before the text, in its file.
 * @returns One finding per match, in order.
 */
function report(
  text: string,
  prose: string,
  rules: readonly { readonly pattern: RegExp; readonly fix: string }[],
  lineOffset = 0,
): string[] {
  return rules.flatMap(({ pattern, fix }) =>
    [...prose.matchAll(pattern)].map((match) => {
      const line = lineOffset + prose.slice(0, match.index).split('\n').length;
      const around = text.split('\n')[line - lineOffset - 1] ?? '';

      return `line ${String(line)}: "${around.trim().slice(0, 60)}" needs ${fix}`;
    }),
  );
}

/** A text with its code, URLs and link targets blanked, line for line. */
const proseOf = (text: string): string => text.replace(NOT_PROSE, (match) => match.replace(/[^\n]/g, ' '));

/**
 * The wrong spacings of a French string (a message, a frontmatter), where a no-break space is the character U+00A0.
 *
 * @param text - French text.
 * @returns One finding per wrong spacing, in order.
 */
function findingsOf(text: string): string[] {
  return report(text, proseOf(text), WRONG);
}

/**
 * The wrong spacings of a French MDX file: its frontmatter as a string, its body with `&nbsp;` for a no-break space.
 *
 * @param file - The file's content.
 * @returns One finding per wrong spacing, in order.
 */
function findingsOfMdx(file: string): string[] {
  const frontmatter = FRONTMATTER.exec(file)?.[0] ?? '';
  const body = file.slice(frontmatter.length);
  const offset = frontmatter.split('\n').length - 1;
  const prose = proseOf(body);

  return [
    ...report(frontmatter, proseOf(frontmatter), [ENTITY, MACHINE_FIELD]),
    ...report(frontmatter, proseOf(frontmatter).replace(/^metaTitle:.*$/gm, ''), WRONG),
    ...report(body, prose, [CHARACTER], offset),
    ...report(body, prose.replaceAll('&nbsp;', '\u00a0'), WRONG, offset),
  ];
}

/** The typographic apostrophe's rule alone, for the English text. */
const STRAIGHT_APOSTROPHE = WRONG.filter(({ fix }) => fix.includes('apostrophe'));

/**
 * The straight apostrophes of an English text, each with its line.
 *
 * @param text - Markdown or a message, English.
 * @returns One finding per straight apostrophe between two letters, in order.
 */
function apostrophesOf(text: string): string[] {
  return report(text, proseOf(text), STRAIGHT_APOSTROPHE);
}

/** The English MDX files of the example's content: every file under an `en` folder. */
function englishContent(dir: string, inside = false): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) return englishContent(path, inside || entry.name === 'en');

    return inside && entry.name.endsWith('.mdx') ? [path] : [];
  });
}

/** The French MDX files of the example's content: every file not under an `en` folder. */
function frenchContent(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) return entry.name === 'en' ? [] : frenchContent(path);

    return entry.name.endsWith('.mdx') ? [path] : [];
  });
}

/** Every string literal of a TypeScript file, joined one per line. */
function stringsOf(file: string): string {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const strings: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) strings.push(node.text);

    ts.forEachChild(node, visit);
  };

  visit(source);

  return strings.join('\n');
}

/** Every file's findings, each after the file it is in. */
const findingsIn = (files: readonly string[], read: (file: string) => string[]): string[] =>
  files.flatMap((file) => read(file).map((finding) => `${relative(ROOT, file)}, ${finding}`));

/** How a link that leads nowhere is not named, in either language. */
const DEAD_LINK = [
  { pattern: /\bliens?\s+(?:cassé|brisé|rompu)s?(?!\p{L})/giu, fix: '« lien mort »' },
  {
    pattern: /\b(?:mon|mes|votre|vos|my|your)\s+(?:liens?\s+morts?|(?:broken|dead)\s+links?)\b/giu,
    fix: 'no possessive: « des liens morts », "broken links"',
  },
] as const;

/** The wrong names of a dead link in a text of either language, in order. */
const deadLinksOf = (text: string): string[] => report(text, proseOf(text), DEAD_LINK);

describe('the French typography check', () => {
  it.each(['mes liens cassés', 'un lien brisé', 'vos liens morts', 'my broken links', 'Your dead link'])(
    'reports the wording %j @allure.label.severity:trivial @allure.label.tag:docs',
    (text) => {
      expect(deadLinksOf(text)).toHaveLength(1);
    },
  );

  it.each(['des liens morts', 'un lien mort', 'broken links', 'vos liens', 'my links'])(
    'accepts the wording %j @allure.label.severity:trivial @allure.label.tag:docs',
    (text) => {
      expect(deadLinksOf(text)).toEqual([]);
    },
  );

  it.each([
    ['Bonjour : le monde', 1],
    ['Vraiment ?', 1],
    ['Vraiment?', 1],
    ['Vraiment\u202f?', 1],
    ['« Statique. »', 2],
    ['Un point ; un autre !', 2],
    ["L'histoire d'un loader", 2],
  ])('reports %j in a string (%i) @allure.label.severity:trivial @allure.label.tag:docs', (text, count) => {
    expect(findingsOf(text)).toHaveLength(count);
  });

  it.each([
    'Bonjour\u00a0: le monde',
    'Vraiment\u00a0?',
    '«\u00a0Statique.\u00a0»',
    'Un point\u00a0; un autre\u00a0!',
    'Le code `a : b ?` et [un lien](https://example.com/?page=2) restent tels quels.',
    'À 10:30, au ratio 1:2.',
    '```ts\nconst a = b ? c : d;\n```',
    "L’histoire d’un loader, et `l'exemple` en code.",
  ])('accepts %j in a string @allure.label.severity:trivial @allure.label.tag:docs', (text) => {
    expect(findingsOf(text)).toEqual([]);
  });

  it.each([
    ['Vraiment\u00a0?', 1],
    ['Vraiment ?', 1],
    ['---\ntitle: Titre&nbsp;: sous-titre\n---\n\nTexte.', 1],
    ['---\ntitle: Titre\u00a0: sous-titre\n---\n\nVraiment\u00a0?', 1],
    ['---\nmetaTitle: Titre\u00a0: sous-titre\n---\n\nTexte.', 1],
  ])('reports %j in an MDX file (%i) @allure.label.severity:trivial @allure.label.tag:docs', (text, count) => {
    expect(findingsOfMdx(text)).toHaveLength(count);
  });

  it.each([
    'Bonjour&nbsp;: le monde, vraiment&nbsp;? «&nbsp;Statique.&nbsp;»',
    '---\ntitle: Titre\u00a0: sous-titre\n---\n\nVraiment&nbsp;?',
    '```ts\nconst a = b ? c : d;\n```',
  ])('accepts %j in an MDX file @allure.label.severity:trivial @allure.label.tag:docs', (text) => {
    expect(findingsOfMdx(text)).toEqual([]);
  });
});

describe("the example's French text", () => {
  it('names dead links properly, and nobody’s, in both languages @allure.label.tag:docs', () => {
    const content = join(EXAMPLE, 'content');
    const messages = ['fr.ts', 'en.ts'].map((name) => join(EXAMPLE, 'messages', name));

    expect([
      ...findingsIn([...frenchContent(content), ...englishContent(content)], (file) =>
        deadLinksOf(readFileSync(file, 'utf8')),
      ),
      ...findingsIn(messages, (file) => deadLinksOf(stringsOf(file))),
    ]).toEqual([]);
  });

  const files = [...frenchContent(join(EXAMPLE, 'content')), join(EXAMPLE, 'messages', 'fr.ts')];

  it('covers the content and the messages @allure.label.severity:trivial @allure.label.tag:docs', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('is spaced the French way, in every file @allure.label.severity:trivial @allure.label.tag:docs', () => {
    const findings = findingsIn(files, (file) =>
      file.endsWith('.ts') ? findingsOf(stringsOf(file)) : findingsOfMdx(readFileSync(file, 'utf8')),
    );

    expect(findings).toEqual([]);
  });
});

describe("the example's English text", () => {
  const files = [...englishContent(join(EXAMPLE, 'content')), join(EXAMPLE, 'messages', 'en.ts')];

  it('covers the content and the messages @allure.label.severity:trivial @allure.label.tag:docs', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('writes its apostrophes typographically, in every file @allure.label.severity:trivial @allure.label.tag:docs', () => {
    const findings = findingsIn(files, (file) =>
      apostrophesOf(file.endsWith('.ts') ? stringsOf(file) : readFileSync(file, 'utf8')),
    );

    expect(findings).toEqual([]);
  });
});
