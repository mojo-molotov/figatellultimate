/**
 * Breaks a package's code one place at a time, runs the tests related to it, and lists the breaks no test notices.
 *
 *     sources ──> breaksOf ──> one break written ──> `vitest related` ──> file put back
 *                                                         │
 *                                       green: "UNSEEN file:line from → to"
 *
 * Coverage says that a line ran, not that a test would notice it is wrong: this does. It is run by hand on the
 * package at hand, a break taking a second or two (the test-upkeep skill says how to read its list).
 *
 * Key design decisions:
 *     - **The syntax tree, not a pattern**: a `true` in a type, a comment or a text is no code.
 *     - **The file is put back whatever happens**, an interruption included, and a file with changes of its own is
 *       refused: what is put back is then what git has.
 *     - **A list to read, not a score**: many unseen breaks change nothing (a fallback the types ask for, a sort of
 *       what is sorted), so there is no threshold, and nothing of this runs in CI.
 *
 * Invariants, checked by `tooling/__tests__/break-code.test.ts`:
 *     - Every break gives other code than the one it starts from, and leaves the rest of the file as it was.
 *     - A file is as it was after each break, a run that throws included.
 *
 * Limitation: killed outright (`SIGKILL`, or any stop on Windows but Ctrl+C), it leaves its last break: `git restore`.
 */

import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import ts from 'typescript';

/** One place of a file, and what is written there instead. */
export interface Break {
  readonly file: string;
  /** Its line, from 1. */
  readonly line: number;
  readonly start: number;
  readonly end: number;
  readonly from: string;
  readonly to: string;
}

const OPERATORS: Readonly<Record<string, string>> = {
  '===': '!==',
  '!==': '===',
  '&&': '||',
  '||': '&&',
  '??': '&&',
  '<': '<=',
  '<=': '<',
  '>': '>=',
  '>=': '>',
};

const METHODS: Readonly<Record<string, string>> = { some: 'every', every: 'some', min: 'max', max: 'min' };

/** Calls taken out: their object is left alone. */
const DROPPED: ReadonlySet<string> = new Set(['trim', 'toLowerCase', 'toUpperCase', 'sort', 'toSorted', 'reverse']);

/**
 * The places of a file that can be broken, in their order.
 *
 * @param file - The file's name, which says whether it holds JSX.
 * @param source - Its text.
 * @returns The breaks, one by place.
 *
 * @example
 * breaksOf('a.ts', 'const last = i === size - 1;').map(({ from, to }) => `${from} ${to}`); // ['=== !==', '- +']
 */
export function breaksOf(file: string, source: string): readonly Break[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const found: Break[] = [];

  const add = (start: number, end: number, to: string): void => {
    const line = tree.getLineAndCharacterOfPosition(start).line + 1;

    found.push({ file, line, start, end, from: source.slice(start, end), to });
  };

  const visit = (node: ts.Node): void => {
    // Types run nothing.
    if (ts.isTypeNode(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;

    if (ts.isBinaryExpression(node)) {
      const operator = node.operatorToken.getText(tree);
      const byOne = ts.isNumericLiteral(node.right) && node.right.text === '1';
      const to = OPERATORS[operator] ?? (byOne ? { '+': '-', '-': '+' }[operator] : undefined);

      if (to !== undefined) add(node.operatorToken.getStart(tree), node.operatorToken.getEnd(), to);
    } else if (node.kind === ts.SyntaxKind.TrueKeyword) add(node.getStart(tree), node.getEnd(), 'false');
    else if (node.kind === ts.SyntaxKind.FalseKeyword) add(node.getStart(tree), node.getEnd(), 'true');
    else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const { name, expression } = node.expression;
      const to = METHODS[name.text];

      if (to !== undefined) add(name.getStart(tree), name.getEnd(), to);
      else if (DROPPED.has(name.text)) add(expression.getEnd(), node.getEnd(), '');
    }

    ts.forEachChild(node, visit);
  };

  visit(tree);

  return found.sort((a, b) => a.start - b.start);
}

/** What `unseenBreaks` reads, writes and runs. */
export interface BreakIo {
  readonly read: (file: string) => string;
  readonly write: (file: string, text: string) => void;
  /** Whether the tests related to a file pass. */
  readonly passes: (file: string) => Promise<boolean>;
  /** Whether to stop before the next break. */
  readonly stopped?: () => boolean;
}

/**
 * Writes each break in turn, runs the tests on it, and puts the file back.
 *
 * @param breaks - The breaks to try.
 * @param io - How to read, write and test.
 * @returns Each break the tests let pass, as soon as it is known.
 *
 * @example
 * for await (const unseen of unseenBreaks(breaks, io)) console.log(unseen.file, unseen.line);
 */
export async function* unseenBreaks(breaks: readonly Break[], io: BreakIo): AsyncGenerator<Break> {
  for (const one of breaks) {
    if (io.stopped?.() === true) return;

    const text = io.read(one.file);
    let unseen: boolean;

    try {
      io.write(one.file, `${text.slice(0, one.start)}${one.to}${text.slice(one.end)}`);
      unseen = await io.passes(one.file);
    } finally {
      io.write(one.file, text);
    }

    // Stopped in the middle, the tests failed for no reason of theirs, or never ran.
    if (unseen && io.stopped?.() !== true) yield one;
  }
}

const nameOf = ({ file, line, from, to }: Break): string => `${file}:${String(line)} ${from} → ${to || '(nothing)'}`;

/** Past it, a break made a loop endless: the tests noticed. */
const TIMEOUT = 90_000;

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { project: { type: 'string' }, again: { type: 'string' } },
  });

  const { project, again } = values;

  if (project === undefined || positionals.length === 0) {
    process.stderr.write('Usage: node tooling/break-code.ts --project <package> [--again <list>] <file>...\n');
    process.exitCode = 1;

    return;
  }

  const status = spawnSync('git', ['status', '--porcelain', '--', ...positionals], { encoding: 'utf8' });

  if (status.status !== 0 || status.stdout !== '') {
    process.stderr.write(`Commit these files first, each is broken then put back:\n${status.stdout}${status.stderr}`);
    process.exitCode = 1;

    return;
  }

  const listed = again === undefined ? undefined : readFileSync(again, 'utf8');
  const all = positionals.flatMap((file) => breaksOf(file, readFileSync(file, 'utf8')));
  const breaks = all.filter((one) => listed?.includes(`UNSEEN ${nameOf(one)}`) ?? true);

  if (breaks.length === 0) {
    process.stderr.write('Nothing to break in these files.\n');
    process.exitCode = 1;

    return;
  }

  const interruption = new AbortController();

  // Not Ctrl+C alone: `timeout` and a closed terminal stop it too, and would leave the file broken.
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const)
    process.on(signal, () => {
      interruption.abort();
    });

  const passes = (file: string): Promise<boolean> =>
    new Promise((resolve) => {
      const vitest = join('node_modules', 'vitest', 'vitest.mjs');
      const options = ['--run', '--project', project, '--bail', '1', '--typecheck.enabled=false'];

      const run = spawn(process.execPath, [vitest, 'related', file, ...options], {
        signal: interruption.signal,
        stdio: 'ignore',
        timeout: TIMEOUT,
      });

      run.on('error', () => {
        resolve(false);
      });
      run.on('close', (code) => {
        resolve(code === 0);
      });
    });

  // Without this, tests that fail on their own would have every break noticed.
  for (const file of new Set(breaks.map((one) => one.file))) {
    if (!(await passes(file))) {
      process.stderr.write(`The tests of ${file} fail before anything is broken, or it has none.\n`);
      process.exitCode = 1;

      return;
    }
  }

  let unseen = 0;

  const io: BreakIo = {
    read: (file) => readFileSync(file, 'utf8'),
    write: (file, text) => {
      writeFileSync(file, text);
    },
    passes,
    stopped: () => interruption.signal.aborted,
  };

  for await (const one of unseenBreaks(breaks, io)) {
    unseen += 1;
    process.stdout.write(`UNSEEN ${nameOf(one)}\n`);
  }

  // A list cut short is no list to rely on.
  if (interruption.signal.aborted) process.exitCode = 1;

  process.stdout.write(
    `${String(unseen)} unseen of ${String(breaks.length)}${interruption.signal.aborted ? ', stopped before the end' : ''}\n`,
  );
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
