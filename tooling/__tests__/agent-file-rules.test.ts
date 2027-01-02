/**
 * Deterministic repository checks for remaining enforceable rules inventoried across `CLAUDE.md`, `AGENTS.md`,
 * `REVIEW.md`, `.claude/rules/*.md`, and `.claude/skills/<name>/SKILL.md`.
 *
 *     repository manifests, workflows, sources, tests, docs ──> AST, YAML & JSON checks ──> zero violations
 *         ├──> `@figatellultimate/core` declares zero dependencies, optionalDependencies, or peerDependencies
 *         ├──> `pnpm-workspace.yaml` and root `package.json` never add `minimumReleaseAgeExclude` or unblock scripts
 *         ├──> every workspace package puts `@figatellultimate/source` first in `exports`, `types` first in non-CSS
 *         │    `publishConfig.exports`, uses `workspace:*` for internal deps, and declares standard metadata
 *         ├──> shipped `packages/<name>/src` code never imports another workspace package by relative path
 *         ├──> root `@types/node` major never exceeds the lowest supported `engines.node` major and Dependabot
 *         │    ignores `@types/node` major bumps
 *         ├──> GitHub Actions workflows forbid `pull_request_target` and `self-hosted`, declare explicit safe
 *         │    top-level `permissions:`, set `persist-credentials: false`, and pin every `image:` by `@sha256:`
 *         ├──> README files hold no literal U+2014 em dashes
 *         ├──> runnable command blocks in agent docs forbid `npx tsx`, bare `git push --force`, and `pnpm check &`
 *         └──> test titles place Allure tag labels after severity labels at the end of the title
 *
 * Key design decisions:
 *     - TypeScript compiler AST (`ts.createSourceFile`) for imports and test titles so template strings (such as
 *       scaffolder templates) and comments cannot trigger false alarms.
 *     - Every analyzer runs against synthetic violating fixtures and clean controls before scanning the repository so
 *       no check can pass vacuously.
 *     - Uses `git ls-files -z --cached --others --exclude-standard` with 64 MiB `maxBuffer` for CI/worktree parity.
 *
 * Limitations:
 *     - Covers static manifest, workflow, import, markdown, and test-title invariants; behavioral, visual, and
 *       editorial judgment rules remain prose in `.claude/rules/` and `.claude/skills/`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

import { discoverPackages } from '../boundaries/roles.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const GIT_MAX_BUFFER = 64 * 1024 * 1024;
const EM_DASH = '\u2014';
const EXPECTED_REPO_URL = 'git+https://github.com/mojo-molotov/figatellultimate.git';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const recordAt = (value: unknown, key: string): Readonly<Record<string, unknown>> => {
  const field = isRecord(value) ? value[key] : undefined;

  return isRecord(field) ? field : {};
};

const stringAt = (value: unknown, key: string): string | undefined => {
  const field = isRecord(value) ? value[key] : undefined;

  return typeof field === 'string' ? field : undefined;
};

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

/** Extracts the lowest major integer from a semver range such as `>=24`, `^22.11 || ^24`, or `24.19.5`. */
function lowestMajorOf(range: string | undefined): number | undefined {
  if (range === undefined) return undefined;

  const majors = [...range.matchAll(/(?:^|[|\s>=^~])(\d+)(?:\.\d+)*/g)]
    .map(([, major]) => Number(major))
    .filter((num) => Number.isInteger(num));

  return majors.length > 0 ? Math.min(...majors) : undefined;
}

/** Checks that a workspace manifest object has no supply-chain release-age or script-blocking bypasses. */
function findSupplyChainBypass(file: string, parsed: unknown): string[] {
  if (!isRecord(parsed)) return [];

  const findings: string[] = [];

  const scopes: readonly (readonly [string, Readonly<Record<string, unknown>>])[] = [
    [file, parsed],
    ...(isRecord(parsed['pnpm']) ? [[`${file}#pnpm`, parsed['pnpm']] as const] : []),
  ];

  for (const [label, obj] of scopes) {
    if ('minimumReleaseAgeExclude' in obj) {
      findings.push(`${label}: forbids minimumReleaseAgeExclude`);
    }

    if ('minimumReleaseAge' in obj && (obj['minimumReleaseAge'] === 0 || obj['minimumReleaseAge'] === false)) {
      findings.push(`${label}: forbids disabling minimumReleaseAge`);
    }

    if (obj['ignoreScripts'] === false) {
      findings.push(`${label}: forbids ignoreScripts: false`);
    }

    if ('dangerouslyAllowAllBuilds' in obj && obj['dangerouslyAllowAllBuilds'] !== false) {
      findings.push(`${label}: forbids dangerouslyAllowAllBuilds`);
    }
  }

  return findings;
}

/** Checks a package manifest for export key ordering, `workspace:*` internal deps, engines, repo metadata, and scripts. */
function findManifestOrderAndMetadataFaults(
  pkgDir: string,
  manifest: unknown,
  workspaceNames: ReadonlySet<string>,
): string[] {
  if (!isRecord(manifest)) return [`${pkgDir}/package.json: manifest must be an object`];

  const findings: string[] = [];
  const file = `${pkgDir}/package.json`;
  const exportsField = recordAt(manifest, 'exports');

  for (const [subpath, target] of Object.entries(exportsField)) {
    if (!isRecord(target)) continue;

    const firstKey = Object.keys(target)[0];

    if (firstKey !== '@figatellultimate/source') {
      findings.push(
        `${file}: exports["${subpath}"] must declare "@figatellultimate/source" first (found "${String(firstKey)}")`,
      );
    }
  }

  const pubExports = recordAt(recordAt(manifest, 'publishConfig'), 'exports');

  for (const [subpath, target] of Object.entries(pubExports)) {
    if (!isRecord(target) || subpath.endsWith('.css')) continue;

    const firstKey = Object.keys(target)[0];

    if (firstKey !== 'types') {
      findings.push(
        `${file}: publishConfig.exports["${subpath}"] must declare "types" first (found "${String(firstKey)}")`,
      );
    }
  }

  for (const depField of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const) {
    for (const [dep, range] of Object.entries(recordAt(manifest, depField))) {
      if (workspaceNames.has(dep) && typeof range === 'string' && !range.startsWith('workspace:')) {
        findings.push(`${file}: ${depField}["${dep}"] must use a workspace: protocol (found "${range}")`);
      }
    }
  }

  if (stringAt(recordAt(manifest, 'engines'), 'node') === undefined) {
    findings.push(`${file}: missing engines.node`);
  }

  const repo = recordAt(manifest, 'repository');

  if (stringAt(repo, 'url') !== EXPECTED_REPO_URL || stringAt(repo, 'directory') !== pkgDir) {
    findings.push(`${file}: repository must declare url "${EXPECTED_REPO_URL}" and directory "${pkgDir}"`);
  }

  const scripts = recordAt(manifest, 'scripts');
  const isPrivate = manifest['private'] === true;

  const requiredScripts = isPrivate
    ? ['build', 'typecheck', 'typecheck:coverage', 'test']
    : ['build', 'typecheck', 'typecheck:coverage', 'test', 'lint:package'];

  for (const name of requiredScripts) {
    if (stringAt(scripts, name) === undefined) {
      findings.push(`${file}: missing required script "${name}"`);
    }
  }

  return findings;
}

/** Finds relative import/export specifiers in a package source file that escape the package root directory. */
function findCrossPackageRelativeImports(pkgDir: string, file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const pkgRoot = resolve(ROOT, pkgDir);
  const fileDir = dirname(resolve(ROOT, file));
  const findings: string[] = [];

  const checkSpecifier = (node: ts.StringLiteral): void => {
    const spec = node.text;

    if (!spec.startsWith('./') && !spec.startsWith('../')) return;

    const target = resolve(fileDir, spec);

    if (target !== pkgRoot && !target.startsWith(`${pkgRoot}/`) && !target.startsWith(`${pkgRoot}\\`)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;

      findings.push(
        `${file}:${String(line)}: relative import "${spec}" escapes ${pkgDir}; import workspace packages by package name`,
      );
    }
  };

  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      checkSpecifier(node.moduleSpecifier);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [first] = node.arguments;

      if (first !== undefined && ts.isStringLiteral(first)) checkSpecifier(first);
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

/** Checks GitHub Actions workflow/action YAML text for security invariants beyond `github-actions.test.ts`. */
function findWorkflowSecurityViolations(file: string, text: string, isWorkflow: boolean): string[] {
  const findings: string[] = [];
  const parsed: unknown = parseYaml(text);

  if (isWorkflow && isRecord(parsed)) {
    const triggers = parsed['on'];

    const hasPullRequestTarget =
      triggers === 'pull_request_target' ||
      (Array.isArray(triggers) && triggers.includes('pull_request_target')) ||
      (isRecord(triggers) && 'pull_request_target' in triggers);

    if (hasPullRequestTarget) {
      findings.push(`${file}: forbids pull_request_target trigger`);
    }

    const topPermissions = parsed['permissions'];

    if (topPermissions === undefined) {
      findings.push(`${file}: must declare explicit top-level permissions:`);
    } else if (typeof topPermissions === 'string') {
      if (topPermissions !== 'read-all') {
        findings.push(`${file}: top-level permissions "${topPermissions}" must be read-only or scoped mapping`);
      }
    } else if (isRecord(topPermissions)) {
      for (const [scope, level] of Object.entries(topPermissions)) {
        if (level === 'write' && scope !== 'pages' && scope !== 'id-token') {
          findings.push(`${file}: top-level permissions must not grant "${scope}: write" (scope to the single job)`);
        }
      }
    }

    const jobs = recordAt(parsed, 'jobs');

    for (const [jobName, job] of Object.entries(jobs)) {
      if (!isRecord(job)) continue;

      const runsOn = job['runs-on'];

      const usesSelfHosted =
        (typeof runsOn === 'string' && runsOn.includes('self-hosted')) ||
        (Array.isArray(runsOn) && runsOn.some((label) => typeof label === 'string' && label.includes('self-hosted')));

      if (usesSelfHosted) {
        findings.push(`${file}: job "${jobName}" forbids self-hosted runners`);
      }

      const container = job['container'];

      const containerImage =
        typeof container === 'string' && !container.trim().startsWith('${{')
          ? container
          : isRecord(container)
            ? stringAt(container, 'image')
            : undefined;

      if (containerImage !== undefined && !/@sha256:[0-9a-f]{64}$/.test(containerImage)) {
        findings.push(`${file}: job "${jobName}" container image "${containerImage}" must be pinned by @sha256 digest`);
      }

      const matrix = recordAt(recordAt(job, 'strategy'), 'matrix');
      const matrixIncludes = Array.isArray(matrix['include']) ? matrix['include'] : [];

      for (const entry of matrixIncludes) {
        const entryContainer = isRecord(entry) ? entry['container'] : undefined;

        const entryImage =
          typeof entryContainer === 'string'
            ? entryContainer
            : isRecord(entryContainer)
              ? stringAt(entryContainer, 'image')
              : undefined;

        if (entryImage !== undefined && !/@sha256:[0-9a-f]{64}$/.test(entryImage)) {
          findings.push(
            `${file}: job "${jobName}" matrix container image "${entryImage}" must be pinned by @sha256 digest`,
          );
        }
      }

      const services = recordAt(job, 'services');

      for (const [serviceName, service] of Object.entries(services)) {
        const svcImage = isRecord(service) ? stringAt(service, 'image') : undefined;

        if (svcImage !== undefined && !/@sha256:[0-9a-f]{64}$/.test(svcImage)) {
          findings.push(
            `${file}: job "${jobName}" service "${serviceName}" image "${svcImage}" must be pinned by @sha256 digest`,
          );
        }
      }

      const steps = Array.isArray(job['steps']) ? job['steps'] : [];

      for (const [index, step] of steps.entries()) {
        if (!isRecord(step)) continue;

        const uses = stringAt(step, 'uses');

        if (uses !== undefined && uses.startsWith('actions/checkout@')) {
          const withMap = recordAt(step, 'with');

          if (withMap['persist-credentials'] !== false) {
            findings.push(
              `${file}: job "${jobName}" step ${String(index + 1)} checkout must set persist-credentials: false`,
            );
          }
        }
      }
    }
  } else if (!isWorkflow && isRecord(parsed)) {
    const runs = recordAt(parsed, 'runs');
    const steps = Array.isArray(runs['steps']) ? runs['steps'] : [];

    for (const [index, step] of steps.entries()) {
      if (!isRecord(step)) continue;

      const uses = stringAt(step, 'uses');

      if (uses !== undefined && uses.startsWith('actions/checkout@')) {
        const withMap = recordAt(step, 'with');

        if (withMap['persist-credentials'] !== false) {
          findings.push(`${file}: action step ${String(index + 1)} checkout must set persist-credentials: false`);
        }
      }
    }
  }

  return findings;
}

/** Finds forbidden runnable commands inside fenced code blocks of agent instruction files. */
function findForbiddenAgentCommands(file: string, text: string): string[] {
  const findings: string[] = [];
  const lines = text.split(/\r?\n/);
  let inFence = false;
  let fenceLang = '';

  for (const [index, line] of lines.entries()) {
    const fence = /^\s*```(\S*)/.exec(line);

    if (fence !== null) {
      if (inFence) {
        inFence = false;
        fenceLang = '';
      } else {
        inFence = true;
        fenceLang = (fence[1] ?? '').toLowerCase();
      }

      continue;
    }

    if (!inFence) continue;

    if (fenceLang !== '' && !['sh', 'bash', 'zsh', 'shell', 'console'].includes(fenceLang)) continue;

    const trimmed = line.trim();

    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const codeOnly = trimmed.replace(/\s+#.*$/, '');
    const at = `${file}:${String(index + 1)}`;

    if (/\bnpx\s+tsx\b/.test(codeOnly)) {
      findings.push(`${at}: run node directly on .ts/.mts files instead of "npx tsx"`);
    }

    if (
      /\bgit\s+push\b/.test(codeOnly) &&
      /(?:^|\s)(?:--force(?!-with-lease|-if-includes)|-f)(?:\s|$)/.test(codeOnly)
    ) {
      findings.push(`${at}: never recommend bare "git push --force"; use "--force-with-lease" on own branches`);
    }

    if (/\bpnpm\s+check\b[^|;&]*&\s*$/.test(codeOnly)) {
      findings.push(`${at}: never run "pnpm check" with a trailing shell "&"`);
    }
  }

  return findings;
}

/** Finds test titles whose `@allure.label.*` annotations appear out of order or before non-annotation text. */
function findAllureTitleOrderFaults(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const findings: string[] = [];
  const TEST_CALLS = new Set(['it', 'test']);

  const rootCallee = (expr: ts.Expression): string | undefined => {
    if (ts.isIdentifier(expr)) return expr.text;

    if (ts.isPropertyAccessExpression(expr)) return rootCallee(expr.expression);

    if (ts.isCallExpression(expr)) return rootCallee(expr.expression);

    return undefined;
  };

  const inspectTitle = (titleNode: ts.Expression): void => {
    if (!ts.isStringLiteralLike(titleNode)) return;

    const title = titleNode.text;

    if (!title.includes('@allure.label.')) return;

    const line = source.getLineAndCharacterOfPosition(titleNode.getStart(source)).line + 1;

    if (/@allure\.label\.tag:\S+.*@allure\.label\.severity:/.test(title)) {
      findings.push(`${file}:${String(line)}: place @allure.label.tag:* after @allure.label.severity:*`);
    }

    if (/@allure\.label\.[^\s]+\s+(?!@allure\.label\.)/.test(title)) {
      findings.push(`${file}:${String(line)}: place @allure.label.* annotations at the end of the test title`);
    }
  };

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const root = rootCallee(node.expression);

      if (root !== undefined && TEST_CALLS.has(root) && node.arguments[0] !== undefined) {
        inspectTitle(node.arguments[0]);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return findings;
}

const tracked = repoFiles();
const packages = discoverPackages(ROOT);
const workspaceNames = new Set(packages.map((pkg) => pkg.name));

describe('encoded agent-file rules', () => {
  it('keeps @figatellultimate/core dependency-free and prevents pnpm release-age or script-blocking bypasses @allure.label.tag:security', () => {
    // Synthetic negative & clean controls.
    expect(findSupplyChainBypass('pnpm-workspace.yaml', { minimumReleaseAgeExclude: ['foo'] })).toHaveLength(1);
    expect(findSupplyChainBypass('pnpm-workspace.yaml', { minimumReleaseAge: 0 })).toHaveLength(1);
    expect(findSupplyChainBypass('package.json', { pnpm: { ignoreScripts: false } })).toHaveLength(1);
    expect(findSupplyChainBypass('pnpm-workspace.yaml', { allowBuilds: { 'isolated-vm': true } })).toEqual([]);

    const coreManifest: unknown = JSON.parse(readFileSync(join(ROOT, 'packages', 'core', 'package.json'), 'utf8'));

    expect(Object.keys(recordAt(coreManifest, 'dependencies'))).toEqual([]);
    expect(Object.keys(recordAt(coreManifest, 'optionalDependencies'))).toEqual([]);
    expect(Object.keys(recordAt(coreManifest, 'peerDependencies'))).toEqual([]);

    const workspaceYaml: unknown = parseYaml(readFileSync(join(ROOT, 'pnpm-workspace.yaml'), 'utf8'));
    const rootManifest: unknown = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

    expect([
      ...findSupplyChainBypass('pnpm-workspace.yaml', workspaceYaml),
      ...findSupplyChainBypass('package.json', rootManifest),
    ]).toEqual([]);
  });

  it('enforces export condition ordering, workspace:* internal deps, and standard package manifest metadata', () => {
    const names = new Set(['@figatellultimate/core']);

    const badManifest = {
      exports: { '.': { types: './dist/index.d.ts', '@figatellultimate/source': './src/index.ts' } },
      publishConfig: { exports: { '.': { import: './dist/index.js', types: './dist/index.d.ts' } } },
      dependencies: { '@figatellultimate/core': '^0.1.0' },
      scripts: { build: 'tsdown' },
    };

    const goodManifest = {
      exports: { '.': { '@figatellultimate/source': './src/index.ts', types: './dist/index.d.ts' } },
      publishConfig: { exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' } } },
      dependencies: { '@figatellultimate/core': 'workspace:*' },
      engines: { node: '>=24' },
      repository: { type: 'git', url: EXPECTED_REPO_URL, directory: 'packages/sample' },
      scripts: {
        build: 'tsdown',
        typecheck: 'tsc --noEmit',
        'typecheck:coverage': 'type-coverage --at-least 99',
        test: 'vitest run',
        'lint:package': 'publint',
      },
    };

    expect(findManifestOrderAndMetadataFaults('packages/sample', badManifest, names).length).toBeGreaterThanOrEqual(6);
    expect(findManifestOrderAndMetadataFaults('packages/sample', goodManifest, names)).toEqual([]);

    expect(packages.length).toBeGreaterThan(10);

    const violations = packages.flatMap((pkg) => {
      const manifest: unknown = JSON.parse(readFileSync(join(ROOT, pkg.dir, 'package.json'), 'utf8'));

      return findManifestOrderAndMetadataFaults(pkg.dir, manifest, workspaceNames);
    });

    expect(violations).toEqual([]);
  });

  it('forbids relative imports in shipped package sources that escape their own package directory', () => {
    const bad = "import { ok } from '../../core/src/shared/result.js';\n";
    const badDynamic = "const mod = await import('../../../tooling/timeouts.ts');\n";

    const clean =
      "import { ok } from '@figatellultimate/core';\nconst template = \"import x from '../../../lib/x'\";\n";

    expect(findCrossPackageRelativeImports('packages/cli', 'packages/cli/src/main.ts', bad)).toHaveLength(1);
    expect(findCrossPackageRelativeImports('packages/cli', 'packages/cli/src/main.ts', badDynamic)).toHaveLength(1);
    expect(findCrossPackageRelativeImports('packages/cli', 'packages/cli/src/main.ts', clean)).toEqual([]);

    const shippedSources = tracked.filter(
      (path) =>
        /^packages\/[^/]+\/src\/.+\.tsx?$/.test(path) &&
        !path.endsWith('.d.ts') &&
        !path.includes('/__tests__/') &&
        !path.includes('/fixtures/'),
    );

    expect(shippedSources.length).toBeGreaterThan(100);

    const violations = shippedSources.flatMap((file) => {
      const pkgDir = posix.join('packages', file.split('/')[1] ?? '');

      return findCrossPackageRelativeImports(pkgDir, file, readFileSync(join(ROOT, file), 'utf8'));
    });

    expect(violations).toEqual([]);
  });

  it('keeps @types/node aligned with the lowest supported engines.node major and ignored for major bumps by Dependabot', () => {
    expect(lowestMajorOf('>=24')).toBe(24);
    expect(lowestMajorOf('^22.11 || ^24 || >=26')).toBe(22);
    expect(lowestMajorOf('24.19.5')).toBe(24);

    const rootManifest: unknown = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    const typesNodeRange = stringAt(recordAt(rootManifest, 'devDependencies'), '@types/node');
    const typesNodeMajor = lowestMajorOf(typesNodeRange);

    expect(typesNodeMajor).toBeDefined();

    const engineMajors = [
      lowestMajorOf(stringAt(recordAt(rootManifest, 'engines'), 'node')),
      ...packages.map((pkg) => {
        const manifest: unknown = JSON.parse(readFileSync(join(ROOT, pkg.dir, 'package.json'), 'utf8'));

        return lowestMajorOf(stringAt(recordAt(manifest, 'engines'), 'node'));
      }),
    ].filter((major): major is number => major !== undefined);

    expect(engineMajors.length).toBeGreaterThan(10);

    const lowestEngineMajor = Math.min(...engineMajors);

    expect(typesNodeMajor).toBeLessThanOrEqual(lowestEngineMajor);

    const dependabot: unknown = parseYaml(readFileSync(join(ROOT, '.github', 'dependabot.yml'), 'utf8'));

    const updates: readonly unknown[] =
      isRecord(dependabot) && Array.isArray(dependabot['updates']) ? dependabot['updates'] : [];

    const rootNpm: unknown = updates.find(
      (entry) => isRecord(entry) && entry['package-ecosystem'] === 'npm' && entry['directory'] === '/',
    );

    const ignores: readonly unknown[] = isRecord(rootNpm) && Array.isArray(rootNpm['ignore']) ? rootNpm['ignore'] : [];

    const ignoresTypesNodeMajor = ignores.some(
      (rule) =>
        isRecord(rule) &&
        rule['dependency-name'] === '@types/node' &&
        Array.isArray(rule['update-types']) &&
        rule['update-types'].includes('version-update:semver-major'),
    );

    expect(ignoresTypesNodeMajor).toBe(true);
  });

  it('enforces workflow security gates: no pull_request_target, no self-hosted runners, explicit safe permissions, persist-credentials: false, and @sha256 images @allure.label.tag:security', () => {
    const badWorkflow = [
      'on: pull_request_target',
      'permissions:',
      '  contents: write',
      'jobs:',
      '  build:',
      '    runs-on: self-hosted',
      '    container:',
      '      image: node:24-alpine',
      '    steps:',
      '      - uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd',
    ].join('\n');

    const goodWorkflow = [
      'on: push',
      'permissions:',
      '  contents: read',
      'jobs:',
      '  build:',
      '    runs-on: ubuntu-latest',
      '    container:',
      `      image: node:24-alpine@sha256:${'a'.repeat(64)}`,
      '    steps:',
      '      - uses: actions/checkout@de0fac2e4500dabe0009e67214ff5f5447ce83dd',
      '        with:',
      '          persist-credentials: false',
    ].join('\n');

    expect(findWorkflowSecurityViolations('bad.yml', badWorkflow, true)).toHaveLength(5);
    expect(findWorkflowSecurityViolations('good.yml', goodWorkflow, true)).toEqual([]);

    const workflowFiles = readdirSync(join(ROOT, '.github', 'workflows'))
      .filter((name) => name.endsWith('.yml'))
      .map((name) => `.github/workflows/${name}`);

    const actionFiles = readdirSync(join(ROOT, '.github', 'actions'), { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.ya?ml$/.test(name))
      .map((name) => `.github/actions/${name.replaceAll('\\', '/')}`);

    expect(workflowFiles.length).toBeGreaterThan(10);

    const violations = [
      ...workflowFiles.flatMap((file) =>
        findWorkflowSecurityViolations(file, readFileSync(join(ROOT, file), 'utf8'), true),
      ),
      ...actionFiles.flatMap((file) =>
        findWorkflowSecurityViolations(file, readFileSync(join(ROOT, file), 'utf8'), false),
      ),
    ];

    expect(violations).toEqual([]);
  });

  it('forbids literal U+2014 em dashes across root, example, and package READMEs @allure.label.tag:docs', () => {
    const readmes = tracked.filter((path) =>
      /^(?:README\.md|examples\/next\/README\.md|packages\/[^/]+\/README\.md)$/.test(path),
    );

    expect(readmes.length).toBeGreaterThan(15);

    const violations = readmes.flatMap((file) =>
      readFileSync(join(ROOT, file), 'utf8')
        .split(/\r?\n/)
        .flatMap((line, index) => (line.includes(EM_DASH) ? [`${file}:${String(index + 1)}`] : [])),
    );

    expect(violations).toEqual([]);
  });

  it('forbids unsafe command patterns (npx tsx, bare git push --force, pnpm check &) in agent docs @allure.label.tag:docs', () => {
    const badDoc = [
      '```sh',
      'npx tsx tooling/issue-readiness.ts',
      'git push --force origin feature/foo',
      'pnpm check &',
      '```',
    ].join('\n');

    const goodDoc = [
      '```sh',
      'node tooling/issue-readiness.ts',
      'git push --force-with-lease origin feature/foo',
      'pnpm check',
      '```',
    ].join('\n');

    expect(findForbiddenAgentCommands('sample.md', badDoc)).toHaveLength(3);
    expect(findForbiddenAgentCommands('sample.md', goodDoc)).toEqual([]);

    const agentDocs = tracked.filter((path) =>
      /^(?:(?:CLAUDE|AGENTS|REVIEW)\.md|\.claude\/(?:rules|skills)\/.+\.md)$/.test(path),
    );

    expect(agentDocs.length).toBeGreaterThan(35);

    const violations = agentDocs.flatMap((file) =>
      findForbiddenAgentCommands(file, readFileSync(join(ROOT, file), 'utf8')).map((finding) => ({ file, finding })),
    );

    // Only the malware history-rebuild guide documents a maintainer force-push after lifting branch protection.
    expect(violations.map(({ file }) => file)).toEqual(['.claude/skills/agent-code-review/references/recovery.md']);
  });

  it('places Allure tag labels after severity labels at the end of test titles @allure.label.tag:docs', () => {
    const badOrder = "it('checks x @allure.label.tag:security @allure.label.severity:critical', () => {});";
    const badTrailing = "it('checks @allure.label.tag:docs something else', () => {});";
    const clean = "it('checks x @allure.label.severity:critical @allure.label.tag:security', () => {});";

    expect(findAllureTitleOrderFaults('sample.test.ts', badOrder)).toHaveLength(1);
    expect(findAllureTitleOrderFaults('sample.test.ts', badTrailing)).toHaveLength(1);
    expect(findAllureTitleOrderFaults('sample.test.ts', clean)).toEqual([]);

    const testFiles = tracked.filter((path) => /^(?:packages|tooling)\/.*\.test(?:-d)?\.tsx?$/.test(path));

    expect(testFiles.length).toBeGreaterThan(200);

    const violations = testFiles.flatMap((file) =>
      findAllureTitleOrderFaults(file, readFileSync(join(ROOT, file), 'utf8')),
    );

    expect(violations).toEqual([]);
  });
});
