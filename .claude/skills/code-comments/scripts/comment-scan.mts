#!/usr/bin/env node
// Flags, in the comments of TypeScript, JavaScript and CSS files, the faults of references/smells.md that a machine
// can find: colon chains, "X, never Y" slogans, stacked negations, telegraphic openings ("Its end: …"), decorative
// adjectives, filler words, em dashes, history and process traces, ids, long sentences, invariants run together with
// semicolons, and members' JSDoc that only repeat the member's name and type.
//
//   node comment-scan.mts <file-or-folder>... [--summary] [--strict] [--full]
//
// Only comment prose is read: `@example` blocks, ASCII diagrams, indented code, lint and compiler directives, inline
// code and URLs are skipped. TypeScript and JavaScript are parsed with the project's own `typescript` when it has one,
// so that a `/*` or a `//` inside a string is no comment; CSS, and a project without it, fall back to a pattern.
// A finding is a question for the writer, not a verdict: "never" is right where a reader would assume the opposite, a
// colon is right before a list. The exit code is 0 unless `--strict` is given and something is found.

import console from 'node:console';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, relative } from 'node:path';
import process from 'node:process';

import type TypeScript from 'typescript';

/** The project's TypeScript, or `undefined` when it has none. */
const ts = ((): typeof TypeScript | undefined => {
  try {
    return createRequire(join(process.cwd(), 'package.json'))('typescript');
  } catch {
    return undefined;
  }
})();

const args = process.argv.slice(2);
const flag = (name: string): boolean => args.includes(`--${name}`);
const targets = args.filter((arg) => !arg.startsWith('--'));

if (targets.length === 0) {
  console.error('Usage: node comment-scan.mts <file-or-folder>... [--summary] [--strict] [--full]');
  process.exit(2);
}

const EXTENSIONS = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.css']);
const SKIPPED = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.next',
  '.figatellultimate',
  '.content-collections',
  '.git',
  '.tmp',
]);

/** A whole word or phrase, case ignored. */
const words = (list: readonly string[]): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

interface Rule {
  readonly name: string;
  readonly hint: string;
}

interface Finding {
  readonly file: string;
  readonly line: number;
  readonly rule: Rule;
  readonly sentence: string;
}

/** A line of a comment's prose, with its number in the file. */
interface ProseLine {
  readonly line: number;
  readonly text: string;
}

const RULES: readonly (Rule & { readonly test: (sentence: string) => boolean })[] = [
  {
    name: 'colon-chain',
    hint: 'two colons or more in one sentence: split it, one fact per sentence',
    test: (sentence) => (sentence.match(/:(?=\s)/g) ?? []).length >= 2,
  },
  {
    name: 'never-slogan',
    hint: '"X, never Y" defines by negation: state what it does, and the failure it avoids if any',
    test: (sentence) => /,\s+(?:never|not)\s+(?!only\b|just\b)/i.test(sentence),
  },
  {
    name: 'stacked-negation',
    hint: 'three negations or more in one sentence: say it positively',
    test: (sentence) =>
      (sentence.match(words(['never', 'no', 'not', 'nothing', 'none', 'without', 'neither', 'nor'])) ?? []).length >= 3,
  },
  {
    name: 'telegraphic',
    hint: 'a verbless possessive label before a colon ("Its end: …"): write a sentence with a subject and a verb',
    test: (sentence) => /^(?:its|their)\s+[\p{L}'’-]+(?:\s+[\p{L}'’-]+){0,2}:\s/iu.test(sentence),
  },
  {
    name: 'decoration',
    hint: 'a decorative adjective: replace it by the value or the behavior it stands for',
    test: (sentence) =>
      words([
        'frosted',
        'luminous',
        'glowing',
        'bouncy',
        'buttery',
        'silky',
        'crisp',
        'sleek',
        'gorgeous',
        'stunning',
        'beautiful(?:ly)?',
        'elegant(?:ly)?',
        'graceful(?:ly)?',
        'clean(?:ly)?',
        'smooth(?:ly)?',
        'nice(?:ly)?',
        'comfortable',
        'breathing room',
        'premium',
        'polished',
        'vibrant',
        'delightful',
        'magical',
        'seamless(?:ly)?',
        'robust',
        'powerful',
      ]).test(sentence),
  },
  {
    name: 'filler',
    hint: 'a filler word: delete it and reread',
    test: (sentence) =>
      words([
        'actually',
        'simply',
        'basically',
        'essentially',
        'obviously',
        'of course',
        'really',
        'note that',
        'please',
        'it is worth noting',
      ]).test(sentence),
  },
  {
    name: 'em-dash',
    hint: 'an em dash: use a period, a comma or parentheses',
    test: (sentence) => /\u2014/.test(sentence),
  },
  {
    name: 'history',
    hint: 'a trace of the past or of the conversation: describe what the code does now',
    test: (sentence) =>
      words([
        'previously',
        'anymore',
        'formerly',
        'now (?:uses|is|does|returns)',
        'as (?:asked|requested|chosen|decided)(?: by| with)? the user',
        'per the user',
        'we decided',
      ]).test(sentence),
  },
  {
    name: 'id',
    hint: 'an id (bug, step, decision, ticket): name the behavior or the test file instead',
    test: (sentence) => /\b(?:bug|issue|step|decision|spec|ticket|phase)\s*#?\d+\b|(?<![\w&])#\d{2,}\b/i.test(sentence),
  },
  {
    name: 'copied-invariants',
    hint: 'invariants run together: keep those a change could break silently, one bullet each, under the test file',
    test: (sentence) => /^Invariants?\b/.test(sentence) && (sentence.match(/;/g) ?? []).length >= 2,
  },
  {
    name: 'long-sentence',
    hint: 'over 40 words: split it',
    test: (sentence) => sentence.split(/\s+/).length > 40,
  },
];

/** Every source file under the targets. */
function collect(path: string): string[] {
  if (statSync(path).isDirectory()) {
    return readdirSync(path)
      .filter((name) => !SKIPPED.has(name))
      .flatMap((name) => collect(join(path, name)));
  }

  return EXTENSIONS.has(extname(path)) ? [path] : [];
}

/** Whether a comment line is prose: not a diagram, indented code, a directive or an example. */
function isProse(line: string): boolean {
  return !/[─│┌┐└┘├┤┬┴┼╭╮╯╰▶◀]|──>|^\s{3,}\S|^(?:eslint-|prettier-|@ts-|#region|#endregion|c8 |v8 |istanbul )/.test(
    line,
  );
}

/** The syntax tree of a TypeScript or JavaScript source. */
function treeOf(compiler: typeof TypeScript, source: string, file: string): TypeScript.SourceFile {
  const kind = /\.[jt]sx$/.test(file) ? compiler.ScriptKind.TSX : compiler.ScriptKind.TS;

  return compiler.createSourceFile(file, source, compiler.ScriptTarget.Latest, true, kind);
}

/** A comment, or a run of `//` lines, and where it starts. */
interface Comment {
  readonly index: number;
  readonly text: string;
}

/**
 * The comments of a TypeScript or JavaScript source, from its syntax tree: each block comment, and each run of `//`
 * lines.
 */
function parsedComments(compiler: typeof TypeScript, source: string, file: string): Comment[] {
  const tree = treeOf(compiler, source, file);
  const ranges = new Map<number, TypeScript.CommentRange>();
  const visit = (node: TypeScript.Node): void => {
    for (const range of [
      ...(compiler.getLeadingCommentRanges(source, node.getFullStart()) ?? []),
      ...(compiler.getTrailingCommentRanges(source, node.getEnd()) ?? []),
    ])
      ranges.set(range.pos, range);

    compiler.forEachChild(node, visit);
  };

  visit(tree);
  const runs: { pos: number; end: number; line: boolean }[] = [];

  for (const range of [...ranges.values()].sort((a, b) => a.pos - b.pos)) {
    const last = runs.at(-1);
    const line = range.kind === compiler.SyntaxKind.SingleLineCommentTrivia;

    if (last?.line && line && /^[ \t]*\r?\n[ \t]*$/.test(source.slice(last.end, range.pos))) last.end = range.end;
    else runs.push({ pos: range.pos, end: range.end, line });
  }

  return runs.map(({ pos, end }) => ({ index: pos, text: source.slice(pos, end) }));
}

/** The comment blocks of a source, each as its prose lines with their line numbers. */
function commentsOf(source: string, file: string): ProseLine[][] {
  const blocks: ProseLine[][] = [];
  const matches =
    ts !== undefined && extname(file) !== '.css'
      ? parsedComments(ts, source, file)
      : [...source.matchAll(/\/\*[\s\S]*?\*\/|(?:^[ \t]*\/\/.*\n?)+/gm)].map(({ index, 0: text }) => ({ index, text }));

  for (const match of matches) {
    const start = source.slice(0, match.index).split('\n').length;
    const lines: ProseLine[] = [];
    let inExample = false;

    match.text.split('\n').forEach((raw, offset) => {
      const line = raw.replace(/^\s*(?:\/\*\*?|\*\/|\*(?!\/)|\/\/)\s?/, '').replace(/\*\/\s*$/, '');

      if (/^\s*@example\b/.test(line)) inExample = true;
      else if (/^\s*@\w+/.test(line)) inExample = false;

      if (!inExample && isProse(line) && line.trim() !== '') {
        lines.push({
          line: start + offset,
          text: line.replace(/^\s*@(?:param|returns?|throws)\s+(?:\{[^}]*\}\s+)?(?:\S+\s+-\s+)?/, '').trim(),
        });
      }
    });

    if (lines.length > 0) blocks.push(lines);
  }

  return blocks;
}

/**
 * The sentences of a block, each with the line it starts on; inline code and URLs are blanked out. A bullet, a line
 * ending with a colon (a heading such as "Key design decisions:") and a JSDoc tag each start a new sentence.
 */
function sentencesOf(lines: readonly ProseLine[]): { line: number; sentence: string }[] {
  const sentences: { line: number; sentence: string }[] = [];
  let text = '';
  const starts: { at: number; line: number }[] = [];

  for (const { line, text: part } of lines) {
    const breaks = /^(?:[-*]\s|\d+\.\s|@\w)/.test(part);

    if (breaks) text += '\n';

    starts.push({ at: text.length, line });
    text += part
      .replace(/^[-*]\s+/, '')
      .replace(/`[^`]*`/g, 'CODE')
      .replace(/https?:\/\/\S+/g, 'URL');
    text += part.endsWith(':') ? '\n' : ' ';
  }

  for (const match of text.matchAll(/[^.!?\n]+(?:[.!?](?=\s|$)|$|(?=\n))/g)) {
    const sentence = match[0].trim();

    if (sentence === '') continue;

    const at = match.index + match[0].indexOf(sentence);
    const line = starts.filter((start) => start.at <= at).at(-1)?.line ?? lines[0]?.line ?? 1;

    sentences.push({ line, sentence });
  }

  return sentences;
}

const STOP = new Set(
  'a an the of to for in on at by with its it is be as and or from this that each per every any one when which what'.split(
    ' ',
  ),
);

/** The content words of an identifier, a type or a sentence, lowercased, plurals folded. */
function contentWords(text: string): string[] {
  return (
    text
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase()
      .match(/[a-z]+/g) ?? []
  )
    .filter((word) => !STOP.has(word))
    .map((word) => word.replace(/(?:ies|es|s)$/, ''));
}

/** Words that give what a name cannot: a code span, a number, a default, an order, a format, a moment, a unit. */
const SIGNAL =
  /`|\d|e\.g\.|\{@|\b(?:default|absent|sorted|order|first|last|newest|oldest|relative|once|when|until|unless|only|ISO|UTC|URL of|as code|migrated|now)\b/i;

const PARAPHRASE: Rule = {
  name: 'member-paraphrase',
  hint: 'says no more than the member’s name and type: delete it, or say the unit, default, format or constraint',
};

/**
 * The one-sentence JSDoc of properties (of an interface, a type literal or a class) that add at most two words to the
 * member's name and type, with no code, number, default or example: a paraphrase to delete.
 */
function memberParaphrases(source: string, file: string): Finding[] {
  if (ts === undefined || extname(file) === '.css') return [];

  const compiler = ts;
  const tree = treeOf(compiler, source, file);
  const found: Finding[] = [];
  const visit = (node: TypeScript.Node): void => {
    if (compiler.isPropertySignature(node) || compiler.isPropertyDeclaration(node)) {
      const doc = compiler.getJSDocCommentsAndTags(node).find((part) => compiler.isJSDoc(part));
      const text = doc === undefined ? '' : (compiler.getTextOfJSDocComment(doc.comment) ?? '').trim();

      if (
        doc !== undefined &&
        (doc.tags ?? []).length === 0 &&
        text !== '' &&
        !SIGNAL.test(text) &&
        text.split(/[.!?](?:\s|$)/).filter((part) => part.trim() !== '').length === 1
      ) {
        const known = new Set(contentWords(`${node.name.getText(tree)} ${node.type?.getText(tree) ?? ''}`));
        const extra = contentWords(text).filter((word) => !known.has(word));

        if (extra.length <= 2) {
          const line = tree.getLineAndCharacterOfPosition(doc.getStart(tree)).line + 1;

          found.push({ file: relative(process.cwd(), file), line, rule: PARAPHRASE, sentence: text });
        }
      }
    }

    compiler.forEachChild(node, visit);
  };

  visit(tree);

  return found;
}

const findings: Finding[] = [];

for (const file of targets.flatMap(collect)) {
  const source = readFileSync(file, 'utf8');

  findings.push(...memberParaphrases(source, file));

  for (const block of commentsOf(source, file)) {
    for (const { line, sentence } of sentencesOf(block)) {
      for (const rule of RULES) {
        if (rule.test(sentence)) findings.push({ file: relative(process.cwd(), file), line, rule, sentence });
      }
    }
  }
}

if (flag('summary')) {
  const counts = new Map<string, number>();

  for (const { rule } of findings) counts.set(rule.name, (counts.get(rule.name) ?? 0) + 1);

  for (const [name, count] of [...counts].sort((a, b) => b[1] - a[1]))
    console.log(`${String(count).padStart(5)}  ${name}`);

  console.log(
    `${String(findings.length).padStart(5)}  total, in ${String(new Set(findings.map(({ file }) => file)).size)} files`,
  );
} else {
  for (const { file, line, rule, sentence } of findings) {
    const excerpt = flag('full') || sentence.length <= 140 ? sentence : `${sentence.slice(0, 137)}...`;

    console.log(`${file}:${String(line)}  ${rule.name}  ${excerpt}\n    ${rule.hint}`);
  }
}

if (flag('strict') && findings.length > 0) process.exit(1);
