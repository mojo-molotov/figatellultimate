/**
 * Deterministic repository checks for mistake classes that recurred two or more times in git history and code reviews.
 *
 *     tracked/new source files ──> TypeScript AST & text scans ──> zero violations across the repository
 *         ├──> git path-listing calls (`ls-files`, `ls-tree --name-only`, `log --name-only`, `diff --name-only`)
 *         │    always pass `-z`, and `git diff --name-only`/`--name-status` also passes `--no-renames`
 *         ├──> repo-wide `git ls-files` and unbounded `git log` calls declare an explicit `maxBuffer`
 *         ├──> `git interpret-trailers` and `%(trailers...)` formats pass `-c`, `trailer.separators=:#`
 *         ├──> private file writes (`{ mode: 0o600 }`) follow with `chmodSync(..., 0o600)` in the same block
 *         ├──> Node `--import` preload flags never pass a raw relative or OS-joined filesystem path (use `file:` URLs)
 *         ├──> `tooling/` and `.claude/skills/` scripts hold no literal U+2014 em dash
 *         └──> `.changeset/*.md` and `package.json` metadata embed no issue or pull request IDs
 *
 * Key design decisions:
 *     - TypeScript compiler AST over regex wherever syntax matters (subprocess argument arrays, option objects,
 *       blocks): comments, strings inside assertions, and unrelated identifiers cannot cause false alarms.
 *     - Every analyzer is tested directly against the exact offending code shape from historical mistakes alongside a
 *       clean control so no rule can pass vacuously.
 *     - Uses `git ls-files -z --cached --others --exclude-standard` with an explicit 64 MiB `maxBuffer`, matching
 *       `workspace.test.ts` and `repo-skills.test.ts` so local ignored files never skew CI parity.
 *
 * Limitations:
 *     - Only inspects static argument arrays and local options objects; dynamic command wrappers are checked at the
 *       wrapper's call site or via their own unit tests.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const GIT_MAX_BUFFER = 64 * 1024 * 1024;
const MIN_REPO_BUFFER = 16 * 1024 * 1024;
const EM_DASH = '\u2014';

/** An issue or pull request ID (`#123`) outside hex colors (`#fff`, `#1e1e1e`) and identifiers. */
const EMBEDDED_ID = /(?:^|[\s(,[])#\d{1,5}(?![\w-])/;

/** Tracked or newly created non-ignored files, read via NUL-delimited `git ls-files`. */
function repoFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: GIT_MAX_BUFFER,
  })
    .split('\0')
    .filter((path) => path !== '' && !path.endsWith('/') && existsSync(join(ROOT, path)));
}

const isCodeFile = (path: string): boolean =>
  /^(?:packages|tooling|\.claude\/skills)\/.*\.(?:tsx?|mts|mjs)$/.test(path) &&
  !path.endsWith('.d.ts') &&
  !path.includes('/fixtures/');

const isToolingOrSkillScript = (path: string): boolean =>
  /^(?:tooling|\.claude\/skills)\/.*\.(?:tsx?|mts|mjs)$/.test(path) &&
  !path.endsWith('.d.ts') &&
  !path.includes('/fixtures/');

const lineOf = (source: ts.SourceFile, node: ts.Node): number =>
  source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;

/** Static string elements extracted from an array literal, or `undefined` when not an array literal. */
function literalElementsOf(node: ts.Expression | undefined): readonly string[] | undefined {
  if (node === undefined || !ts.isArrayLiteralExpression(node)) return undefined;

  return node.elements.flatMap((element) => (ts.isStringLiteralLike(element) ? [element.text] : []));
}

/** Collects `const name = ['...', ...]` array literals in a file so indirect git arg variables are checked too. */
function constStringArrays(source: ts.SourceFile): ReadonlyMap<string, readonly string[]> {
  const arrays = new Map<string, readonly string[]>();

  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      const items = literalElementsOf(node.initializer);

      if (items !== undefined) arrays.set(node.name.text, items);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return arrays;
}

/** Evaluates a simple numeric expression (`64 * 1024 * 1024`, `2 ** 26`, `67108864`) or returns `undefined`. */
function numericValueOf(node: ts.Expression | undefined): number | undefined {
  if (node === undefined) return undefined;

  if (ts.isParenthesizedExpression(node)) return numericValueOf(node.expression);

  if (ts.isNumericLiteral(node)) return Number(node.text.replaceAll('_', ''));

  if (ts.isBinaryExpression(node)) {
    const left = numericValueOf(node.left);
    const right = numericValueOf(node.right);

    if (left === undefined || right === undefined) return undefined;

    if (node.operatorToken.kind === ts.SyntaxKind.AsteriskToken) return left * right;

    if (node.operatorToken.kind === ts.SyntaxKind.AsteriskAsteriskToken) return left ** right;
  }

  return undefined;
}

/** Collects numeric constants in a file so `maxBuffer: MAX_OUTPUT` resolves to its declared size. */
function constNumbers(source: ts.SourceFile): ReadonlyMap<string, number> {
  const numbers = new Map<string, number>();

  const visit = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined) {
      const value = numericValueOf(node.initializer);

      if (value !== undefined) numbers.set(node.name.text, value);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return numbers;
}

/** Collects option object literals (`const options = { ... }`) that define `maxBuffer`. */
function optionsWithMaxBuffer(source: ts.SourceFile, numbers: ReadonlyMap<string, number>): ReadonlySet<string> {
  const safe = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined &&
      ts.isObjectLiteralExpression(node.initializer) &&
      hasGenerousMaxBuffer(node.initializer, numbers, safe)
    ) {
      safe.add(node.name.text);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return safe;
}

function hasGenerousMaxBuffer(
  expr: ts.Expression | undefined,
  numbers: ReadonlyMap<string, number>,
  safeObjects: ReadonlySet<string>,
): boolean {
  if (expr === undefined) return false;

  if (ts.isIdentifier(expr)) return safeObjects.has(expr.text);

  if (!ts.isObjectLiteralExpression(expr)) return false;

  for (const prop of expr.properties) {
    if (ts.isSpreadAssignment(prop) && hasGenerousMaxBuffer(prop.expression, numbers, safeObjects)) return true;

    if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name) || prop.name.text !== 'maxBuffer') continue;

    const value = ts.isIdentifier(prop.initializer)
      ? numbers.get(prop.initializer.text)
      : numericValueOf(prop.initializer);

    if (value !== undefined && value >= MIN_REPO_BUFFER) return true;
  }

  return false;
}

/** Extracts git subcommand arguments from `execFileSync('git', ...)`, `spawnSync('git', ...)`, `run('git', ...)`, or `git(...)`. */
function gitArgsOf(
  call: ts.CallExpression,
  arrays: ReadonlyMap<string, readonly string[]>,
): { readonly args: readonly string[]; readonly options?: ts.Expression; readonly directProcess: boolean } | undefined {
  const callee = ts.isIdentifier(call.expression)
    ? call.expression.text
    : ts.isPropertyAccessExpression(call.expression)
      ? call.expression.name.text
      : undefined;

  if (callee === undefined) return undefined;

  if (['execFileSync', 'spawnSync', 'execFile', 'spawn', 'run'].includes(callee)) {
    const [cmd, second, third] = call.arguments;

    if (cmd === undefined || !ts.isStringLiteralLike(cmd) || cmd.text !== 'git') return undefined;

    const directProcess = callee === 'execFileSync' || callee === 'spawnSync';

    if (second !== undefined) {
      const fromLiteral = literalElementsOf(second);

      if (fromLiteral !== undefined) {
        return { args: fromLiteral, ...(third === undefined ? {} : { options: third }), directProcess };
      }

      if (ts.isIdentifier(second)) {
        const fromConst = arrays.get(second.text);

        if (fromConst !== undefined) {
          return { args: fromConst, ...(third === undefined ? {} : { options: third }), directProcess };
        }
      }

      // Variadic wrappers like `run('git', 'worktree', 'list', ...)`
      const variadic = call.arguments.slice(1).flatMap((arg) => (ts.isStringLiteralLike(arg) ? [arg.text] : []));

      if (variadic.length > 0) return { args: variadic, directProcess };
    }

    return undefined;
  }

  if (callee === 'git') {
    const [first, second] = call.arguments;

    // `git(['diff', ...])` or `git(repo, ['diff', ...])`
    for (const candidate of [first, second]) {
      const fromLiteral = literalElementsOf(candidate);

      if (fromLiteral !== undefined) return { args: fromLiteral, directProcess: false };

      if (candidate !== undefined && ts.isIdentifier(candidate)) {
        const fromConst = arrays.get(candidate.text);

        if (fromConst !== undefined) return { args: fromConst, directProcess: false };
      }
    }

    // Variadic `git('log', '-z', ...)` or `git(dir, 'ls-files', '-z', ...)`
    const variadic = call.arguments.flatMap((arg) => (ts.isStringLiteralLike(arg) ? [arg.text] : []));

    if (variadic.length > 0) return { args: variadic, directProcess: false };
  }

  return undefined;
}

/** Finds git path-listing invocations missing `-z`, or `git diff --name-only`/`--name-status` missing `--no-renames`. */
function findUnsafeGitPathCalls(file: string, text?: string): string[] {
  const source = sourceFor(file, text);
  const arrays = constStringArrays(source);
  const findings: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const info = gitArgsOf(node, arrays);

      if (info !== undefined) {
        const { args } = info;
        const hasZ = args.includes('-z');
        const hasNameOutput = args.includes('--name-only') || args.includes('--name-status');

        if (args.includes('diff') && hasNameOutput) {
          if (!hasZ) {
            findings.push(
              `${file}:${String(lineOf(source, node))}: git diff --name-only/--name-status must pass '-z' and split on '\\0' without trimming`,
            );
          }

          if (!args.includes('--no-renames')) {
            findings.push(
              `${file}:${String(lineOf(source, node))}: git diff --name-only/--name-status must pass '--no-renames' so moved files report both old and new paths`,
            );
          }
        }

        if (args.includes('ls-files') && !args.includes('--error-unmatch') && !hasZ) {
          findings.push(
            `${file}:${String(lineOf(source, node))}: git ls-files must pass '-z' and split on '\\0' without trimming`,
          );
        }

        if (args.includes('ls-tree') && hasNameOutput && !hasZ) {
          findings.push(
            `${file}:${String(lineOf(source, node))}: git ls-tree --name-only must pass '-z' and split on '\\0' without trimming`,
          );
        }

        if (args.includes('log') && hasNameOutput && !hasZ) {
          findings.push(
            `${file}:${String(lineOf(source, node))}: git log --name-only/--name-status must pass '-z' and split on '\\0' without trimming`,
          );
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Finds direct `execFileSync`/`spawnSync` repo-wide `git ls-files` or unbounded `git log` calls without `maxBuffer`. */
function findMissingGitMaxBuffer(file: string, text?: string): string[] {
  const source = sourceFor(file, text);
  const arrays = constStringArrays(source);
  const numbers = constNumbers(source);
  const safeObjects = optionsWithMaxBuffer(source, numbers);
  const findings: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const info = gitArgsOf(node, arrays);

      if (info !== undefined && info.directProcess) {
        const { args, options } = info;
        const isRepoLsFiles = args.includes('ls-files') && !args.includes('--error-unmatch');
        const isSingleCommitLog = args.includes('-1') || args.includes('-n') || args.includes('--max-count=1');
        const isUnboundedLog = args.includes('log') && !isSingleCommitLog;

        if ((isRepoLsFiles || isUnboundedLog) && !hasGenerousMaxBuffer(options, numbers, safeObjects)) {
          findings.push(
            `${file}:${String(lineOf(source, node))}: repo-wide git call must pass an explicit maxBuffer >= 16 MiB (e.g., 64 * 1024 * 1024)`,
          );
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Finds git trailer parsing calls (`interpret-trailers` or `%(trailers...)`) missing `-c`, `trailer.separators=:#`. */
function findUnsafeGitTrailerCalls(file: string, text?: string): string[] {
  const source = sourceFor(file, text);
  const arrays = constStringArrays(source);
  const findings: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const info = gitArgsOf(node, arrays);

      if (info !== undefined) {
        const { args } = info;
        const parsesTrailers = args.includes('interpret-trailers') || args.some((arg) => arg.includes('%(trailers'));

        if (parsesTrailers) {
          const hasSeparators = args.some((arg, index) => arg === '-c' && args[index + 1] === 'trailer.separators=:#');

          if (!hasSeparators) {
            findings.push(
              `${file}:${String(lineOf(source, node))}: git trailer parsing must pass '-c', 'trailer.separators=:#' so Refs/Closes footers do not hide credit trailers`,
            );
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Whether an expression is the octal literal `0o600` (384). */
const isMode0600 = (node: ts.Expression | undefined): boolean =>
  node !== undefined && ts.isNumericLiteral(node) && Number(node.text.replaceAll('_', '')) === 0o600;

const exprPrinter = ts.createPrinter({ removeComments: true });

/** Normalizes a TypeScript expression so sibling calls can compare target path expressions. */
function normalizedExpressionText(expr: ts.Expression, source: ts.SourceFile): string {
  let unwrapped = expr;

  while (ts.isParenthesizedExpression(unwrapped)) unwrapped = unwrapped.expression;

  return exprPrinter.printNode(ts.EmitHint.Expression, unwrapped, source);
}

/** Returns the sibling statement list owning a direct statement of a block, switch clause, or file. */
function owningStatements(node: ts.Node): ts.NodeArray<ts.Statement> | undefined {
  if (ts.isBlock(node) || ts.isSourceFile(node) || ts.isCaseOrDefaultClause(node)) return node.statements;

  return undefined;
}

/** Finds `writeFileSync`/`appendFileSync(..., { mode: 0o600 })` without a matching subsequent `chmodSync(path, 0o600)` sibling. */
function findMode0600WithoutChmod(file: string, text?: string): string[] {
  const source = sourceFor(file, text);
  const findings: string[] = [];

  const hasFollowingSiblingChmod = (call: ts.CallExpression): boolean => {
    const pathArg = call.arguments[0];

    if (pathArg === undefined) return false;

    const stmt = call.parent;

    if (!ts.isExpressionStatement(stmt)) return false;

    const statements = owningStatements(stmt.parent);

    if (statements === undefined) return false;

    const writeIndex = statements.indexOf(stmt);

    if (writeIndex === -1) return false;

    const expectedPath = normalizedExpressionText(pathArg, source);

    for (let index = writeIndex + 1; index < statements.length; index += 1) {
      const sibling = statements[index];

      if (
        sibling !== undefined &&
        ts.isExpressionStatement(sibling) &&
        ts.isCallExpression(sibling.expression) &&
        ts.isIdentifier(sibling.expression.expression) &&
        sibling.expression.expression.text === 'chmodSync' &&
        sibling.expression.arguments[0] !== undefined &&
        isMode0600(sibling.expression.arguments[1]) &&
        normalizedExpressionText(sibling.expression.arguments[0], source) === expectedPath
      ) {
        return true;
      }
    }

    return false;
  };

  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      (node.expression.text === 'writeFileSync' || node.expression.text === 'appendFileSync')
    ) {
      const options = node.arguments[2];

      if (options !== undefined && ts.isObjectLiteralExpression(options)) {
        const setsPrivateMode = options.properties.some(
          (prop) =>
            ts.isPropertyAssignment(prop) &&
            ts.isIdentifier(prop.name) &&
            prop.name.text === 'mode' &&
            isMode0600(prop.initializer),
        );

        if (setsPrivateMode && !hasFollowingSiblingChmod(node)) {
          findings.push(
            `${file}:${String(lineOf(source, node))}: ${node.expression.text} with { mode: 0o600 } must be followed by chmodSync(path, 0o600) in the same block`,
          );
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Finds Node `--import` flags passed a raw relative path literal or `join`/`resolve` path instead of a `file:` URL. */
function findRawNodeImportFlag(file: string, text?: string): string[] {
  const source = sourceFor(file, text);
  const findings: string[] = [];

  const isRawPathExpr = (expr: ts.Expression): boolean => {
    if (ts.isStringLiteralLike(expr)) {
      return expr.text.startsWith('./') || expr.text.startsWith('../') || expr.text.startsWith('/');
    }

    if (ts.isCallExpression(expr) && ts.isIdentifier(expr.expression)) {
      return expr.expression.text === 'join' || expr.expression.text === 'resolve';
    }

    return false;
  };

  const visit = (node: ts.Node): void => {
    if (ts.isArrayLiteralExpression(node)) {
      for (const [index, element] of node.elements.entries()) {
        if (!ts.isStringLiteralLike(element) || element.text !== '--import') continue;

        const target = node.elements[index + 1];

        if (target !== undefined && isRawPathExpr(target)) {
          findings.push(
            `${file}:${String(lineOf(source, target))}: Node '--import' target must be a file: URL (use pathToFileURL(...).href or new URL(..., import.meta.url).href)`,
          );
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Finds literal U+2014 em dashes in tooling or skill scripts. */
function findEmDashesInCode(file: string, text: string): string[] {
  return text
    .split(/\r?\n/)
    .flatMap((line, index) =>
      line.includes(EM_DASH)
        ? [
            `${file}:${String(index + 1)}: literal U+2014 em dash; use a comma, colon, parentheses, or '\\u2014' inside a regex/test`,
          ]
        : [],
    );
}

/** Finds embedded issue or pull request IDs (`#123`) in changeset prose or package manifest metadata. */
function findEmbeddedIdsInText(file: string, text: string): string[] {
  return text.split(/\r?\n/).flatMap((line, index) => {
    const withoutCodeAndUrls = line.replaceAll(/`[^`]*`/g, '').replaceAll(/https?:\/\/\S+/g, '');

    return EMBEDDED_ID.test(withoutCodeAndUrls)
      ? [`${file}:${String(index + 1)}: embedded issue/PR ID; describe the change directly without ticket numbers`]
      : [];
  });
}

const tracked = repoFiles();
const codeFiles = tracked.filter(isCodeFile);
const scriptFiles = tracked.filter(isToolingOrSkillScript);

const parsedSources = new Map<string, ts.SourceFile>();

function sourceFor(file: string, text?: string): ts.SourceFile {
  if (text !== undefined) return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);

  const cached = parsedSources.get(file);

  if (cached !== undefined) return cached;

  const parsed = ts.createSourceFile(file, readFileSync(join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true);

  parsedSources.set(file, parsed);

  return parsed;
}

describe('repeated mistake class guards', () => {
  it('enforces -z on git path listings and --no-renames on git diff --name-only across the repo', () => {
    // Real past mistakes: `git diff --name-only -z` without `--no-renames`, and `git diff --name-only` without `-z`.
    const missingNoRenames = "spawnSync('git', ['diff', '--name-only', '-z', `${base}...${head}`]);";
    const missingBoth = "deps.run('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR']);";
    const missingZLsTree = "execFileSync('git', ['ls-tree', '--name-only', base, '--', surface]);";
    const clean = "spawnSync('git', ['diff', '--name-only', '--no-renames', '-z', `${base}...${head}`]);";

    expect(findUnsafeGitPathCalls('sample.ts', missingNoRenames)).toHaveLength(1);
    expect(findUnsafeGitPathCalls('sample.ts', missingBoth)).toHaveLength(2);
    expect(findUnsafeGitPathCalls('sample.ts', missingZLsTree)).toHaveLength(1);
    expect(findUnsafeGitPathCalls('sample.ts', clean)).toEqual([]);

    expect(codeFiles.length).toBeGreaterThan(100);

    const violations = codeFiles.flatMap((file) => findUnsafeGitPathCalls(file));

    expect(violations).toEqual([]);
  });

  it('requires explicit maxBuffer on repo-wide git ls-files and unbounded git log calls', () => {
    // Real past mistake: `git ls-files` and `git log` hitting Node's 1 MiB default buffer.
    const missingLsFiles =
      "execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' });";

    const missingLog = "execFileSync('git', ['log', '--format=%H'], { cwd: ROOT, encoding: 'utf8' });";
    const boundedLog = "execFileSync('git', ['log', '-1', '--format=%cI'], { cwd: ROOT, encoding: 'utf8' });";

    const clean =
      "execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });";

    expect(findMissingGitMaxBuffer('sample.ts', missingLsFiles)).toHaveLength(1);
    expect(findMissingGitMaxBuffer('sample.ts', missingLog)).toHaveLength(1);
    expect(findMissingGitMaxBuffer('sample.ts', boundedLog)).toEqual([]);
    expect(findMissingGitMaxBuffer('sample.ts', clean)).toEqual([]);

    const violations = codeFiles.flatMap((file) => findMissingGitMaxBuffer(file));

    expect(violations).toEqual([]);
  });

  it('requires -c trailer.separators=:# on every git trailer parsing invocation', () => {
    // Real past mistakes: `interpret-trailers` and `%(trailers:only,unfold)` dropping credit trailers after `Refs`.
    const missingInterpret = "execFileSync('git', ['interpret-trailers', '--parse'], { input: message });";
    const missingFormat = "git('log', '--format=%(trailers:only,unfold)', 'HEAD');";
    const cleanInterpret = "execFileSync('git', ['-c', 'trailer.separators=:#', 'interpret-trailers', '--parse']);";
    const cleanFormat = "git('-c', 'trailer.separators=:#', 'log', '--format=%(trailers:only,unfold)', 'HEAD');";

    expect(findUnsafeGitTrailerCalls('sample.ts', missingInterpret)).toHaveLength(1);
    expect(findUnsafeGitTrailerCalls('sample.ts', missingFormat)).toHaveLength(1);
    expect(findUnsafeGitTrailerCalls('sample.ts', cleanInterpret)).toEqual([]);
    expect(findUnsafeGitTrailerCalls('sample.ts', cleanFormat)).toEqual([]);

    const violations = codeFiles.flatMap((file) => findUnsafeGitTrailerCalls(file));

    expect(violations).toEqual([]);
  });

  it('requires chmodSync(..., 0o600) beside every private file write using { mode: 0o600 }', () => {
    // Real past mistakes: `writeFileSync`/`appendFileSync` with `{ mode: 0o600 }` leaving existing file modes loose.
    const missingOnWrite = 'function save(f: string) { writeFileSync(f, "secret", { mode: 0o600 }); }';
    const missingOnAppend = 'function note(f: string) { appendFileSync(f, "line", { mode: 0o600 }); }';

    const twoWritesOneChmod =
      'function saveBoth(a: string, b: string) { writeFileSync(a, "1", { mode: 0o600 }); writeFileSync(b, "2", { mode: 0o600 }); chmodSync(b, 0o600); }';

    const outOfOrder = 'function save(f: string) { chmodSync(f, 0o600); writeFileSync(f, "secret", { mode: 0o600 }); }';

    const nestedBranch =
      'function save(f: string, ok: boolean) { writeFileSync(f, "secret", { mode: 0o600 }); if (ok) { chmodSync(f, 0o600); } }';

    const clean = 'function save(f: string) { writeFileSync(f, "secret", { mode: 0o600 }); chmodSync(f, 0o600); }';
    const cleanTopLevel = 'writeFileSync(target, "secret", { mode: 0o600 }); chmodSync(target, 0o600);';

    expect(findMode0600WithoutChmod('sample.ts', missingOnWrite)).toHaveLength(1);
    expect(findMode0600WithoutChmod('sample.ts', missingOnAppend)).toHaveLength(1);
    expect(findMode0600WithoutChmod('sample.ts', twoWritesOneChmod)).toHaveLength(1);
    expect(findMode0600WithoutChmod('sample.ts', outOfOrder)).toHaveLength(1);
    expect(findMode0600WithoutChmod('sample.ts', nestedBranch)).toHaveLength(1);
    expect(findMode0600WithoutChmod('sample.ts', clean)).toEqual([]);
    expect(findMode0600WithoutChmod('sample.ts', cleanTopLevel)).toEqual([]);

    const violations = codeFiles.flatMap((file) => findMode0600WithoutChmod(file));

    expect(violations).toEqual([]);
  });

  it('requires file: URLs for Node --import preload flags so Windows ESM resolution succeeds', () => {
    // Real past mistake: `['--import', './edge.mjs', ...]` failing on Windows with ERR_UNSUPPORTED_ESM_URL_SCHEME.
    const rawRelative = "execFileSync(process.execPath, ['--import', './edge.mjs', script]);";
    const rawJoined = "execFileSync(process.execPath, ['--import', join(dir, 'preload.mjs'), script]);";
    const cleanUrl = "execFileSync(process.execPath, ['--import', pathToFileURL(preload).href, script]);";

    expect(findRawNodeImportFlag('sample.ts', rawRelative)).toHaveLength(1);
    expect(findRawNodeImportFlag('sample.ts', rawJoined)).toHaveLength(1);
    expect(findRawNodeImportFlag('sample.ts', cleanUrl)).toEqual([]);

    const violations = codeFiles.flatMap((file) => findRawNodeImportFlag(file));

    expect(violations).toEqual([]);
  });

  it('forbids literal U+2014 em dashes in tooling and skill scripts @allure.label.tag:docs', () => {
    // Real past mistake: `api-reference.ts` emitting a literal U+2014 placeholder after earlier em-dash cleanup.
    const badSnippet = `const desc = summary === '' ? '${EM_DASH}' : summary;`;
    const cleanSnippet = "const desc = summary === '' ? '-' : summary;";

    expect(findEmDashesInCode('tooling/api-reference.ts', badSnippet)).toHaveLength(1);
    expect(findEmDashesInCode('tooling/api-reference.ts', cleanSnippet)).toEqual([]);

    expect(scriptFiles.length).toBeGreaterThan(50);

    const violations = scriptFiles.flatMap((file) => findEmDashesInCode(file, readFileSync(join(ROOT, file), 'utf8')));

    expect(violations).toEqual([]);
  });

  it('forbids embedded issue or pull request IDs in changesets and package manifests @allure.label.tag:docs', () => {
    // Real past mistake: ticket IDs left in repository artifacts instead of describing the behavior directly.
    expect(findEmbeddedIdsInText('.changeset/sample.md', 'Fixes bug from #222 in loader.')).toHaveLength(1);
    expect(findEmbeddedIdsInText('.changeset/sample.md', 'Hex color #1e1e1e and `#123` code stay allowed.')).toEqual(
      [],
    );

    const changesets = tracked.filter(
      (path) => /^\.changeset\/[^/]+\.md$/.test(path) && path !== '.changeset/README.md',
    );

    const manifests = tracked.filter((path) =>
      /^(?:package\.json|(?:packages|examples)\/[^/]+\/package\.json)$/.test(path),
    );

    expect(manifests.length).toBeGreaterThan(10);

    const changesetViolations = changesets.flatMap((file) =>
      findEmbeddedIdsInText(file, readFileSync(join(ROOT, file), 'utf8')),
    );

    const manifestViolations = manifests.flatMap((file) => {
      const parsed: unknown = JSON.parse(readFileSync(join(ROOT, file), 'utf8'));

      if (typeof parsed !== 'object' || parsed === null) return [];

      const description = 'description' in parsed && typeof parsed.description === 'string' ? parsed.description : '';

      const keywords =
        'keywords' in parsed && Array.isArray(parsed.keywords)
          ? parsed.keywords.filter((item): item is string => typeof item === 'string').join(' ')
          : '';

      return findEmbeddedIdsInText(file, `${description}\n${keywords}`);
    });

    expect([...changesetViolations, ...manifestViolations]).toEqual([]);
  });
});
