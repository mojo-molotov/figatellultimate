/**
 * Breaks a package's code one place at a time, runs the tests related to it, and lists the breaks no test notices.
 *
 *     sources ──> breaksOf ──> one break written ──> `vitest related` ──> file put back
 *                                                         │
 *                                       green: "UNSEEN file:line from → to"
 *
 * Coverage says that a line ran, not that a test would notice it is wrong: this does. It is run by hand on the
 * package at hand, a break taking a second or two (`test-families`, `references/upkeep.md`, says how to read it).
 *
 * Key design decisions:
 *     - **The syntax tree, not a pattern**: a `true` in a type, a comment or a text is no code.
 *     - **The file is put back whatever happens**, by a last look as the process exits rather than by a list of what
 *       can end it (a signal, a closed output, an error), and a file with changes of its own is refused: what is put
 *       back is then what git has.
 *     - **A break is code that runs**: one that does not parse fails every test, and hides the gap it was to show.
 *     - **Built again before each run where the tests read the build** (`turbo.json` says so): Content Collections
 *       loads its package from `dist`, where a break of the sources would never be seen.
 *     - **Each run is a group of processes, stopped whole**: a worker caught in an endless loop outlives its parent.
 *     - **A list to read, not a score**: many unseen breaks change nothing (a fallback the types ask for, a sort of
 *       what is sorted), so there is no threshold, and nothing of this runs in CI.
 *
 * Invariants, checked by `tooling/__tests__/break-code.test.ts`:
 *     - Every break gives other code than the one it starts from, that parses, the rest of the file as it was.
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
import * as v from 'valibot';

const Manifest = v.object({ name: v.string() });

const TurboConfig = v.object({
  tasks: v.record(v.string(), v.object({ dependsOn: v.optional(v.array(v.string())) })),
});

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

const OPERATORS: ReadonlyMap<string, string> = new Map([
  ['===', '!=='],
  ['!==', '==='],
  ['&&', '||'],
  ['||', '&&'],
  ['<', '<='],
  ['<=', '<'],
  ['>', '>='],
  ['>=', '>'],
]);

/** Written where one of them is `1`: an end taken one place off. */
const BY_ONE: ReadonlyMap<string, string> = new Map([
  ['+', '-'],
  ['-', '+'],
]);

// Maps, not objects: `toString` would be found on an object's prototype.
const METHODS: ReadonlyMap<string, string> = new Map([
  ['some', 'every'],
  ['every', 'some'],
  ['min', 'max'],
  ['max', 'min'],
]);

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
      const to = OPERATORS.get(operator) ?? (byOne ? BY_ONE.get(operator) : undefined);

      // The fallback goes, rather than another operator: `??` refuses `&&` and `||` beside it.
      if (operator === '??') add(node.operatorToken.getStart(tree), node.getEnd(), '');
      else if (to !== undefined) add(node.operatorToken.getStart(tree), node.operatorToken.getEnd(), to);
    } else if (node.kind === ts.SyntaxKind.TrueKeyword) add(node.getStart(tree), node.getEnd(), 'false');
    else if (node.kind === ts.SyntaxKind.FalseKeyword) add(node.getStart(tree), node.getEnd(), 'true');
    else if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const { name, expression } = node.expression;
      const to = METHODS.get(name.text);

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

/** On one line, whatever the code taken out. */
const nameOf = ({ file, line, from, to }: Break): string =>
  `${file}:${String(line)} ${from.replaceAll(/\s+/g, ' ')} → ${to || '(nothing)'}`;

/**
 * Whether a package's tests read what it builds, as `turbo.json` declares it.
 *
 * @param turbo - The text of `turbo.json`, comments included.
 * @param name - The package's name.
 * @returns `true` when its `test` task depends on its own `build`.
 *
 * @example
 * testsReadTheBuild('{ "tasks": { "a#test": { "dependsOn": ["build"] } } }', 'a'); // true
 */
export function testsReadTheBuild(turbo: string, name: string): boolean {
  const config: unknown = ts.parseConfigFileTextToJson('turbo.json', turbo).config;
  const { tasks } = v.parse(TurboConfig, config);

  return tasks[`${name}#test`]?.dependsOn?.includes('build') === true;
}

/** Runs a command to its end, or to a stop of every process it started. Resolves to whether it succeeded. */
function run(command: string, args: readonly string[], signal?: AbortSignal): Promise<boolean> {
  const windows = process.platform === 'win32';

  return new Promise((resolve) => {
    // On Windows, `pnpm` is a script, and a tree of processes is stopped by `taskkill`: no group there.
    const child = spawn(command, args, {
      detached: !windows,
      shell: windows && command !== process.execPath,
      stdio: 'ignore',
    });

    const stop = (): void => {
      if (child.pid === undefined) return;

      if (windows) {
        spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']);

        return;
      }

      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        // Already ended.
      }
    };

    const timer = setTimeout(stop, TIMEOUT);

    const end = (succeeded: boolean): void => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
      resolve(succeeded);
    };

    signal?.addEventListener('abort', stop, { once: true });

    if (signal?.aborted === true) stop();

    child.on('error', () => {
      end(false);
    });
    child.on('close', (code) => {
      end(code === 0);
    });
  });
}

/** Past it, a break made a loop endless: the tests noticed. */
const TIMEOUT = 90_000;

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { project: { type: 'string' }, again: { type: 'string' } },
  });

  const { project, again } = values;

  if (project === undefined || positionals.length === 0) {
    process.stderr.write(
      'Usage: node .claude/skills/test-families/scripts/break-code.mts --project <package> [--again <list>] <file>...\n',
    );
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

  // A reader that leaves early (`| head`) closes the output: the next line would end the process on the spot.
  process.stdout.on('error', () => {
    interruption.abort();
  });

  // Whatever else ends it, an error nobody catches included: no test left running, no file left broken.
  const originals = new Map(positionals.map((file) => [file, readFileSync(file, 'utf8')]));

  process.on('exit', () => {
    interruption.abort();

    for (const [file, text] of originals) if (readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
  });

  const { name } = v.parse(Manifest, JSON.parse(readFileSync(join('packages', project, 'package.json'), 'utf8')));
  const built = testsReadTheBuild(readFileSync('turbo.json', 'utf8'), name);
  const build = (signal?: AbortSignal): Promise<boolean> => run('pnpm', ['--filter', name, 'build'], signal);

  const passes = async (file: string): Promise<boolean> => {
    if (built && !(await build(interruption.signal))) return false;

    const vitest = join('node_modules', 'vitest', 'vitest.mjs');
    const options = ['--run', '--project', project, '--bail', '1', '--typecheck.enabled=false'];
    // A file no test reads is refused, and Allure's folder keeps the results of real runs alone.
    const strict = ['--passWithNoTests=false', '--reporter=dot'];

    return run(process.execPath, [vitest, 'related', file, ...options, ...strict], interruption.signal);
  };

  // Without this, tests that fail on their own would have every break noticed.
  for (const file of new Set(breaks.map((one) => one.file))) {
    if (!(await passes(file))) {
      process.stderr.write(
        interruption.signal.aborted
          ? 'Stopped before anything was broken.\n'
          : `The tests of ${file} fail before anything is broken, or it has none.\n`,
      );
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

  // What was built last holds a break.
  if (built && !(await build())) {
    process.stderr.write(`Build ${name} again: its \`dist\` still holds the last break.\n`);
    process.exitCode = 1;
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
