/**
 * Workspace invariants, per package: the shared tsconfig, ESM only, MIT, only `dist` shipped, the `__tests__`
 * convention, and package resolution through sources. The example app, a Next app with its own tsconfig, keeps the
 * shared one's strictness, but `exactOptionalPropertyTypes`, which Next's `Link` and `Image` types do not follow.
 *
 * Package resolution: inside the workspace, packages resolve each other through their sources. Each package exports a
 * `@figatellultimate/source` condition pointing to its `src/` entry, which TypeScript (`customConditions`), vitest
 * (through Vite, `tooling/sources.ts`), ESLint's resolver and dependency-cruiser use, so nothing needs building before
 * typechecking or linting. A test whose project is loaded by a tool from `node_modules` (Content Collections) gets
 * the built package, which Turborepo builds first (`turbo.json`).
 * `publishConfig.exports` drops that condition, so a published package exposes only `dist`, which publint and attw then
 * check on the packed tarball.
 *
 * Conventions: tests live in a sibling `__tests__` folder next to the code they test, with their scenarios and
 * fixtures; shipped code never imports from one. Every `tooling/` module has a caller besides its own tests (a
 * manifest, a workflow, a skill, a guide, a configuration or another module that has one): knip cannot tell, since
 * the test files it takes as entry points make their subject look used.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, posix } from 'node:path';

import { format } from 'prettier';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  extractErrorLines,
  formatLogError,
  jobOutcome,
  stripAnsi,
} from '../../.claude/skills/ci-triage/scripts/ci-report.mts';
import { addTestTags, reportersFor } from '../allure.ts';
import { discoverPackages } from '../boundaries/roles.ts';
import { CHECK_WAVES, runCheckWaves } from '../check.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const packages = discoverPackages(ROOT);

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** A manifest's object field, `{}` when absent or not an object. */
const objectAt = (value: unknown, key: string): Readonly<Record<string, unknown>> => {
  const field = isRecord(value) ? value[key] : undefined;

  return isRecord(field) ? field : {};
};

/** Folders never entered: dependencies (symlinked workspace packages too), build output and caches, fixtures, test trees. */
const SKIPPED = new Set(['node_modules', 'dist', 'fixtures', '.tmp', '.next', '.turbo']);

/**
 * Every file under `dir` (POSIX, relative to ROOT). Skipped folders are never entered: a recursive `readdirSync`
 * would walk them, and race with tests creating and removing their disposable trees.
 */
function filesUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;

    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : filesUnder(path);

    return entry.isFile() ? [path] : [];
  });
}

/** A test or a test helper. */
const isTestCode = (path: string): boolean => /\.test(-d)?\.tsx?$/.test(path) || path.includes('/__tests__/');
const stemOf = (path: string): string => basename(path).replace(/\.m?ts$/, '');

/** What a file's code holds, read by TypeScript's parser: comments and strings are told apart, as no pattern can. */
interface Scan {
  /** Relative specifiers of the imports that run (value imports, re-exports, dynamic imports). */
  readonly imports: readonly string[];
  /** Relative specifiers of the type-only imports and re-exports, which run nothing. */
  readonly typeImports: readonly string[];
  /** Every other string the code holds, consecutive literal arguments of one call also joined by `/`. */
  readonly strings: readonly string[];
  /** Whether the module declares types alone, which a type-only import serves as fully as a module runs. */
  readonly typesOnly: boolean;
}

const scans = new Map<string, Scan>();

function scan(file: string): Scan {
  const known = scans.get(file);

  if (known !== undefined) return known;

  const source = ts.createSourceFile(file, readFileSync(join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true);
  const imports: string[] = [];
  const typeImports: string[] = [];
  const strings: string[] = [];
  const specifiers = new Set<ts.Node>();

  const isTypeOnlyImport = (node: ts.ImportDeclaration): boolean => {
    const clause = node.importClause;

    if (clause === undefined) return false;

    if (clause.phaseModifier === ts.SyntaxKind.TypeKeyword) return true;

    const bindings = clause.namedBindings;

    return (
      clause.name === undefined &&
      bindings !== undefined &&
      ts.isNamedImports(bindings) &&
      bindings.elements.length > 0 &&
      bindings.elements.every((element) => element.isTypeOnly)
    );
  };

  const visit = (node: ts.Node): void => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined) {
      const specifier = node.moduleSpecifier;

      if (ts.isStringLiteral(specifier)) {
        specifiers.add(specifier);
        const typeOnly = ts.isImportDeclaration(node) ? isTypeOnlyImport(node) : node.isTypeOnly;

        (typeOnly ? typeImports : imports).push(specifier.text);
      }
    } else if (ts.isCallExpression(node)) {
      const [first] = node.arguments;

      if (node.expression.kind === ts.SyntaxKind.ImportKeyword && first !== undefined && ts.isStringLiteral(first)) {
        specifiers.add(first);
        imports.push(first.text);
      }

      const literals = node.arguments.filter((argument) => ts.isStringLiteralLike(argument));

      if (literals.length > 1) strings.push(literals.map((literal) => literal.text).join('/'));
    } else if (ts.isStringLiteralLike(node) && !specifiers.has(node)) {
      strings.push(node.text);
    } else if (ts.isTemplateExpression(node)) {
      strings.push([node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(''));
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  const typesOnly = source.statements.every(
    (statement) =>
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isImportDeclaration(statement) ||
      (ts.isExportDeclaration(statement) && statement.isTypeOnly),
  );

  const result = { imports, typeImports, strings, typesOnly };

  scans.set(file, result);

  return result;
}

/**
 * Repository modules a relative import of `file` points to, among `modules`. A type-only import runs nothing, but
 * toward a module of types alone.
 */
function importsOf(file: string, modules: ReadonlySet<string>): string[] {
  const { imports, typeImports } = scan(file);

  const targets = (specifiers: readonly string[]): string[] =>
    specifiers
      .filter((specifier) => specifier.startsWith('./') || specifier.startsWith('../'))
      .map((specifier) => posix.normalize(posix.join(posix.dirname(file), specifier)))
      .flatMap((path) => [path, `${path}.ts`, `${path}.mts`, path.replace(/\.js$/, '.ts')])
      .filter((path) => modules.has(path));

  return [...targets(imports), ...targets(typeImports).filter((module) => scan(module).typesOnly)];
}

/** Modules whose own test is the check they serve: it runs them on the repository itself. */
const CHECKED_BY_OWN_TEST = new Set(['tooling/slots.ts']);

/**
 * The `tooling/` paths a file runs. Prose does not count, only what executes: a manifest's scripts, the non-comment
 * lines of a workflow or a git hook, a `node tooling/…` command in a skill, a guide of `docs/` or `CLAUDE.md`, and a
 * string (`'tooling/x.ts'`, `join(ROOT, 'tooling', 'x.ts')`) in the code of a script outside `tooling/`, TypeScript or
 * JavaScript. `knip.config.ts` does not count: listing an entry is not calling it.
 */
function callsIn(path: string, isCode: boolean): string[] {
  const PATH = String.raw`tooling\/[\w./-]+?\.m?ts\b`;
  const isManifest = /(^|\/)package\.json$/.test(path);
  const isWorkflow = /^\.github\/.*\.ya?ml$/.test(path) || /^\.husky\/[^/_]+$/.test(path);
  const isGuide = /^(?:\.claude\/(?:skills|rules)|docs)\/.*\.md$/.test(path) || path === 'CLAUDE.md';
  const isScript = isCode && !path.startsWith('tooling/') && !isTestCode(path) && path !== 'knip.config.ts';

  if (!isManifest && !isWorkflow && !isGuide && !isScript) return [];

  if (isScript) {
    return scan(path).strings.flatMap((text) => [...text.matchAll(new RegExp(PATH, 'g'))].map((match) => match[0]));
  }

  const lines = readFileSync(join(ROOT, path), 'utf8')
    .split(/\r?\n/)
    // A workflow's comments and its trigger filters (`paths:` entries, a bare path in a list) run nothing.
    .map((line) => (isWorkflow ? line.replace(/(^|\s)#.*$/, '') : line))
    .filter((line) => !(isWorkflow && new RegExp(String.raw`^\s*-\s*['"]?${PATH}['"]?\s*$`).test(line)));

  const pattern = isGuide ? new RegExp(String.raw`\bnode\s+(?:\.\.\/)*(${PATH})`, 'g') : new RegExp(`(${PATH})`, 'g');

  return lines.flatMap((line) => [...line.matchAll(pattern)].map((match) => match[1] ?? ''));
}

/**
 * The `tooling/` modules nothing runs: not named by a manifest, a workflow, a git hook, a skill or `CLAUDE.md`, not
 * imported or named by code outside `tooling/` (configurations, the example's scripts), and not reached from one that
 * is. Other modules' tests count: a module that checks the documentation or the site serves through them. A module's
 * own tests and helpers (named after it) do not: they prove it works, not that it serves. The files are those git
 * sees (tracked, or new and not ignored), so a local copy of the repository, such as a worktree, changes nothing.
 */
function uncalledToolingModules(): string[] {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter((path) => path !== '' && !path.endsWith('/') && existsSync(join(ROOT, path)));

  const code = files.filter((path) => /\.(m?ts|tsx|[mc]?js)$/.test(path) && !path.endsWith('.d.ts'));
  const modules = new Set(code.filter((path) => /^tooling\/.*\.m?ts$/.test(path) && !isTestCode(path)));
  const named = new Set(files.flatMap((path) => callsIn(path, code.includes(path))));

  // A test or helper is a module's own when it sits in the module's sibling `__tests__` and is named after it, the
  // longest stem winning: `a-b.test.ts` belongs to `a-b.ts`, not `a.ts`.
  const ownerOf = (test: string): string | undefined =>
    [...modules]
      .filter(
        (module) =>
          posix.dirname(test) === `${posix.dirname(module)}/__tests__` &&
          [`${stemOf(module)}.`, `${stemOf(module)}-`].some((prefix) => basename(test).startsWith(prefix)),
      )
      .sort((a, b) => stemOf(b).length - stemOf(a).length)[0];

  const ownTest = (module: string, test: string): boolean => ownerOf(test) === module;

  const reached = new Set<string>();

  const queue = [
    ...[...modules].filter((module) => named.has(module) || CHECKED_BY_OWN_TEST.has(module)),
    ...code
      .filter((path) => !modules.has(path))
      .flatMap((path) => importsOf(path, modules).filter((module) => !(isTestCode(path) && ownTest(module, path)))),
  ];

  for (let module = queue.pop(); module !== undefined; module = queue.pop()) {
    if (reached.has(module)) continue;

    reached.add(module);
    queue.push(...importsOf(module, modules));
  }

  return [...modules].filter((module) => !reached.has(module)).sort();
}

/**
 * `tooling/` scripts run by a single skill and nothing else (no manifest, workflow, hook, rule, doc, or shared tooling
 * import). Such scripts belong in `.claude/skills/<skill>/scripts/` rather than `tooling/`.
 */
function singleSkillToolingModules(): {
  readonly singleSkill: string[];
  readonly shared: ReadonlySet<string>;
  readonly skillsByModule: ReadonlyMap<string, ReadonlySet<string>>;
} {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter((path) => path !== '' && !path.endsWith('/') && existsSync(join(ROOT, path)));

  const code = files.filter((path) => /\.(m?ts|tsx|[mc]?js)$/.test(path) && !path.endsWith('.d.ts'));
  const modules = new Set(code.filter((path) => /^tooling\/.*\.m?ts$/.test(path) && !isTestCode(path)));

  const ownerOf = (test: string): string | undefined =>
    [...modules]
      .filter(
        (module) =>
          posix.dirname(test) === `${posix.dirname(module)}/__tests__` &&
          [`${stemOf(module)}.`, `${stemOf(module)}-`].some((prefix) => basename(test).startsWith(prefix)),
      )
      .sort((a, b) => stemOf(b).length - stemOf(a).length)[0];

  const skillOf = (path: string): string | undefined => /^\.claude\/skills\/([^/]+)\//.exec(path)?.[1];
  const skillsByModule = new Map<string, Set<string>>();
  const shared = new Set<string>(CHECKED_BY_OWN_TEST);

  for (const file of files) {
    const skill = skillOf(file);
    const isCode = code.includes(file);

    for (const target of callsIn(file, isCode)) {
      if (!modules.has(target)) continue;

      if (skill === undefined) shared.add(target);
      else {
        const set = skillsByModule.get(target) ?? new Set<string>();

        set.add(skill);
        skillsByModule.set(target, set);
      }
    }

    if (!isCode) continue;

    const owner = isTestCode(file) ? ownerOf(file) : undefined;

    for (const target of importsOf(file, modules)) {
      if (target === file || target === owner) continue;

      if (skill === undefined) shared.add(target);
      else {
        const set = skillsByModule.get(target) ?? new Set<string>();

        set.add(skill);
        skillsByModule.set(target, set);
      }
    }
  }

  const singleSkill = [...modules]
    .filter((module) => !shared.has(module) && skillsByModule.get(module)?.size === 1)
    .sort();

  return { singleSkill, shared, skillsByModule };
}

describe('workspace invariants', () => {
  it('runs every tooling module from somewhere other than its own tests', () => {
    const uncalled = uncalledToolingModules();

    // Precondition: the scan sees the modules a workflow, a manifest and a configuration run.
    expect(uncalled).not.toContain('tooling/gitflow.ts');
    expect(uncalled).not.toContain('tooling/console.setup.ts');
    expect(uncalled).toEqual([]);
  });

  it('keeps single-skill scripts inside their skill scripts/ folder rather than tooling/', () => {
    const { singleSkill, shared, skillsByModule } = singleSkillToolingModules();

    // Precondition: the scan discovers both shared tooling modules and skill references.
    expect(shared.has('tooling/gitflow.ts')).toBe(true);
    expect(skillsByModule.size).toBeGreaterThan(0);
    expect(singleSkill).toEqual([]);
  });

  it('keeps every test file in a sibling `__tests__` folder, and its temporary files out of the sources', () => {
    const tests = [...filesUnder('packages'), ...filesUnder('tooling')].filter((path) =>
      /\.test(-d)?\.tsx?$/.test(path),
    );

    // Precondition: the scan finds test files at all, so an empty scan cannot pass.
    expect(tests.length).toBeGreaterThan(0);
    expect(tests.filter((path) => !path.includes('/__tests__/'))).toEqual([]);

    const temporaryIn = (path: string, source: string) =>
      [...source.matchAll(/import\.meta\.dirname,((?: '\.\.',)*) '\.tmp'/g)].map(([, up = '']) => ({
        path,
        folder: posix.join(posix.dirname(path), '../'.repeat(up.split(',').length - 1)),
      }));

    const temporary = tests.flatMap((path) => temporaryIn(path, readFileSync(join(ROOT, path), 'utf8')));

    // Precondition: a folder beside the test itself is seen too.
    expect(temporaryIn('packages/a/src/__tests__/a.test.ts', "join(import.meta.dirname, '.tmp')")).toEqual([
      { path: 'packages/a/src/__tests__/a.test.ts', folder: 'packages/a/src/__tests__' },
    ]);

    // The tests that read every source would meet these files, and fail when one is removed under them.
    expect(temporary.length).toBeGreaterThan(10);
    expect(temporary.filter(({ folder }) => /\/src\b/.test(folder))).toEqual([]);
  });

  it("keeps the shared tsconfig's strictness in the example app, but exact optional property types", () => {
    const read = (path: string): Readonly<Record<string, unknown>> =>
      objectAt(ts.parseConfigFileTextToJson(path, readFileSync(join(ROOT, path), 'utf8')).config, 'compilerOptions');

    const base = read('tsconfig.base.json');
    const example = read('examples/next/tsconfig.json');

    const strictness = [
      'strict',
      'noImplicitOverride',
      'noUncheckedIndexedAccess',
      'noPropertyAccessFromIndexSignature',
      'verbatimModuleSyntax',
      'isolatedModules',
    ];

    // Precondition: the base holds each of them.
    expect(strictness.map((option) => base[option])).toEqual(strictness.map(() => true));
    expect(Object.fromEntries(strictness.map((option) => [option, example[option]]))).toEqual(
      Object.fromEntries(strictness.map((option) => [option, true])),
    );
  });

  it('gives every package the same Allure area in a package run and a workspace run', () => {
    expect(packages.length).toBeGreaterThan(0);

    for (const { name, dir } of packages) {
      const local: { name: string; value: string }[] = [];
      const workspace: { name: string; value: string }[] = [];
      const file = ['src', '__tests__', 'sample.test.ts'];

      addTestTags({ titlePath: [name, ...file], labels: local });
      addTestTags({ titlePath: ['figatellultimate-monorepo', ...dir.split('/'), ...file], labels: workspace });

      expect(local, name).toHaveLength(1);
      expect(local[0]?.name, name).toBe('tag');
      expect(local[0]?.value, name).toBeTruthy();
      expect(local[0]?.value, name).not.toBe('tooling');
      expect(workspace, dir).toEqual(local);
    }
  });

  it('keeps explicit tags, severity and runner labels when adding Allure areas and type tests', () => {
    const labels = [
      { name: 'os', value: 'linux' },
      { name: 'node', value: '26' },
      { name: 'severity', value: 'critical' },
      { name: 'tag', value: 'security' },
    ];

    const original = structuredClone(labels);
    const result = { titlePath: ['@figatellultimate/core', 'src', '__tests__', 'sample.test-d.ts'], labels };

    addTestTags(result);
    addTestTags(result);
    expect(labels).toEqual([...original, { name: 'tag', value: 'content' }, { name: 'tag', value: 'types' }]);
  });

  it('enables allure-vitest/reporter only in CI or when ALLURE=1 is set', () => {
    expect(reportersFor({})).toEqual(['default']);
    expect(reportersFor({ ALLURE: '0' })).toEqual(['default']);
    expect(reportersFor({ CI: 'true', ALLURE: '0' })).toEqual(['default']);
    expect(reportersFor({ CI: '' })).toEqual(['default']);
    expect(reportersFor({ CI: '0' })).toEqual(['default']);
    expect(reportersFor({ CI: 'false' })).toEqual(['default']);
    expect(reportersFor({ CI: 'true' })).toHaveLength(2);
    expect(reportersFor({ ALLURE: '1' })).toHaveLength(2);
  });

  it('runs check waves concurrently within a wave and stops on the first failing wave', async () => {
    const names = CHECK_WAVES.flatMap((wave) => wave.map((step) => step.name));

    expect(names).toEqual([
      'format:check',
      'depcruise',
      'knip',
      'typecheck',
      'typecheck:coverage',
      'build',
      'example:typecheck',
      'lint:packages',
      'test',
      'test:cli',
      'lint',
    ]);

    const ran: string[] = [];
    let releaseA: (() => void) | undefined;

    const waitForB = new Promise<void>((resolve) => {
      releaseA = resolve;
    });

    // Step `a` cannot finish until step `b` starts, so a sequential runner would deadlock instead of passing.
    const failed = await runCheckWaves(
      [
        [
          { name: 'a', args: [] },
          { name: 'b', args: [] },
        ],
        [{ name: 'c', args: [] }],
      ],
      async (step) => {
        ran.push(step.name);

        if (step.name === 'a') await waitForB;

        if (step.name === 'b') releaseA?.();

        return { name: step.name, exitCode: 1, output: `${step.name} failed` };
      },
    );

    expect(failed.ok).toBe(false);
    expect(ran).toEqual(['a', 'b']);
    expect(failed.outcomes.map((outcome) => ({ name: outcome.name, exitCode: outcome.exitCode }))).toEqual([
      { name: 'a', exitCode: 1 },
      { name: 'b', exitCode: 1 },
    ]);

    const passed = await runCheckWaves([[{ name: 'a', args: [] }], [{ name: 'b', args: [] }]], (step) =>
      Promise.resolve({ name: step.name, exitCode: 0, output: '' }),
    );

    expect(passed.ok).toBe(true);
    expect(passed.outcomes).toHaveLength(2);
  });

  it('reports the step stopped by the job time limit even when GitHub also reports cancellation', () => {
    const job = { databaseId: 1, name: 'Example app', conclusion: 'cancelled' };

    const steps = [
      { name: 'Set up job', conclusion: 'success' },
      { name: 'Exercise navigation in Chromium', conclusion: 'cancelled' },
      { name: 'Upload', conclusion: 'skipped' },
    ];

    const notes = ['The job has exceeded the maximum execution time of 1h0m0s', 'The operation was canceled.'];

    expect(jobOutcome({ ...job, steps }, notes)).toEqual({ infra: false, step: 'Exercise navigation in Chromium' });

    const cleanup = [
      { name: 'Build', conclusion: 'failure' },
      { name: 'Upload logs', conclusion: 'cancelled' },
    ];

    expect(jobOutcome({ ...job, steps: cleanup }, notes)).toEqual({ infra: false, step: 'Upload logs' });
    expect(jobOutcome(job, ['The job was not acquired by Runner'])).toEqual({ infra: true });
    expect(jobOutcome({ ...job, conclusion: 'timed_out', steps }, [])).toEqual({
      infra: false,
      step: 'Exercise navigation in Chromium',
    });
  });

  it('strips CSI and OSC escape sequences and preserves stderr details in ci-report.mts', () => {
    const esc = String.fromCodePoint(27);
    const bel = String.fromCodePoint(7);
    const raw = `2026-12-25T05:00:00Z ${esc}]8;;https://example.com${bel}${esc}[31mFAIL${esc}[0m tooling/a.test.ts`;

    expect(stripAnsi(`${esc}]0;title${bel}${esc}[2K${esc}[31mError: boom${esc}[0m`)).toBe('Error: boom');
    expect(extractErrorLines(raw, 5)).toEqual(['FAIL tooling/a.test.ts']);
    expect(formatLogError({ stderr: 'HTTP 410: log expired\nsecond line' })).toBe(
      '(log unavailable: HTTP 410: log expired)',
    );
    expect(readFileSync(join(ROOT, '.claude', 'skills', 'ci-triage', 'scripts', 'ci-report.mts'), 'utf8')).toContain(
      "'--allow-escape-sequences'",
    );
  });

  it('forbids pnpm.overrides, pins allowBuilds to the reviewed allowlist, and keeps tooling/skill scripts typed', async () => {
    const manifest = readJson('package.json');

    expect(objectAt(manifest, 'pnpm')['overrides']).toBeUndefined();

    const workspaceYaml = await format(readFileSync(join(ROOT, 'pnpm-workspace.yaml'), 'utf8'), { parser: 'yaml' });

    expect(workspaceYaml).not.toMatch(/^['"]?(?:overrides|onlyBuiltDependencies|dangerouslyAllowAllBuilds)['"]?:/m);

    const allowBuildsLines: string[] = [];
    let inAllowBuilds = false;

    for (const rawLine of workspaceYaml.split('\n')) {
      if (rawLine === 'allowBuilds:') {
        inAllowBuilds = true;
        continue;
      }

      if (!inAllowBuilds) continue;

      if (/^[A-Za-z0-9_-]/.test(rawLine)) break;

      const stripped = rawLine.replace(/\s+#.*$/, '');

      if (stripped.trim() === '') continue;

      allowBuildsLines.push(stripped);
    }

    expect(allowBuildsLines.length).toBeGreaterThan(0);

    const allowedBuilders = allowBuildsLines.flatMap((line) => {
      const match = /^ {2}['"]?([^'":]+)['"]?:\s*(\S+)\s*$/.exec(line);

      if (match === null) return [line.trim()];

      const [, name = '', value = ''] = match;

      return value.toLowerCase() === 'false' ? [] : [name];
    });

    expect(allowedBuilders).toEqual(['isolated-vm']);

    const tracked = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    })
      .split('\0')
      .filter((path) => path !== '' && existsSync(join(ROOT, path)));

    const untypedScripts = tracked
      .filter((path) => (path.startsWith('tooling/') || path.startsWith('.claude/skills/')) && /\.[cm]?js$/i.test(path))
      .sort();

    expect(untypedScripts).toEqual(['tooling/__tests__/fixtures/offline.mjs']);
  });

  describe.each(packages)('$name', (pkg) => {
    it('extends the shared strict tsconfig', () => {
      expect(readJson(`${pkg.dir}/tsconfig.json`)).toMatchObject({ extends: '../../tsconfig.base.json' });
    });

    it('resolves through its sources in the workspace, and only through dist once published', () => {
      const manifest = readJson(`${pkg.dir}/package.json`);
      const exports = Object.entries(objectAt(manifest, 'exports'));

      const conditional = exports.filter(
        (entry): entry is [string, Record<string, unknown>] => typeof entry[1] === 'object',
      );

      // Precondition: at least one conditional entry (the main one, or a stylesheet for a styles-only package such as
      // the themes), so the checks below cannot pass vacuously.
      expect(conditional.length).toBeGreaterThan(0);

      for (const [subpath, conditions] of conditional) {
        // A stylesheet export (`./styles.css`) points to its CSS source; every other one to TypeScript.
        expect(conditions['@figatellultimate/source']).toMatch(
          subpath.endsWith('.css') ? /^\.\/src\/.+\.css$/ : /^\.\/src\/.+\.ts$/,
        );
      }

      // The published exports are the workspace ones, each without the source condition.
      const published = Object.fromEntries(
        exports.map(([subpath, target]) => [
          subpath,
          typeof target === 'object' && target !== null
            ? Object.fromEntries(
                Object.entries(target).filter(([condition]) => condition !== '@figatellultimate/source'),
              )
            : target,
        ]),
      );

      expect(objectAt(manifest, 'publishConfig')['exports']).toEqual(published);
    });

    it('is ESM-only, MIT, side-effect free and ships only dist', () => {
      const manifest = readJson(`${pkg.dir}/package.json`);
      // A stylesheet is a side effect by nature: a package exporting one declares exactly its CSS.
      const styles = Object.keys(objectAt(manifest, 'exports')).some((subpath) => subpath.endsWith('.css'));

      expect(objectAt(manifest, 'scripts')['typecheck:coverage']).toBe('type-coverage --at-least 99');

      expect(manifest).toMatchObject({
        type: 'module',
        license: 'MIT',
        sideEffects: styles ? ['*.css'] : false,
        files: ['dist'],
        ...(isRecord(manifest) && manifest['private'] === true ? {} : { publishConfig: { access: 'public' } }),
      });
    });
  });
});
