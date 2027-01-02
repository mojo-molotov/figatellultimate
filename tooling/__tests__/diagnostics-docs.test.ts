/**
 * Completeness and drift checks for diagnostic codes, thrown error codes, and their published documentation pages.
 *
 * Verifies:
 *     - Every content, message, CLI, and search diagnostic code is documented in `docs/guides/diagnostics.md` and
 *       anchored (`<code id="...">`) in both EN and FR `examples/next/content/pages/[en/]docs/diagnostics.mdx`.
 *     - Every thrown error code in `ERROR_CODES` is documented in `docs/guides/diagnostics.md` and anchored in both
 *       English and French `examples/next/content/pages/[en/]docs/errors.mdx`.
 *     - No orphan/stale code exists in any documentation table, and no dead error code exists in `ERROR_CODES`.
 *     - Every `throw` statement across `packages/<pkg>/src/**` (outside tests and internal control-flow sentinel
 *       `ConfigRead`) emits a registered `ErrorCode` with a documentation link.
 *     - Negative controls prove both the doc-completeness checker and the throw-site AST checker fail on regressions.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  DIAGNOSTICS_DOCS_URL,
  diagnosticDocUrl,
  ERROR_CODES,
  errorDocUrl,
  ERRORS_DOCS_URL,
  isErrorCode,
} from '../../packages/core/src/shared/errors.ts';

const ROOT = resolve(import.meta.dirname, '../..');

/** Known coded `FigatellultimateError` (or compatible) subclasses and the error code each always sets. */
const CODED_ERROR_CLASSES: Readonly<Record<string, string>> = {
  FacetedCollectionError: 'invalid-faceted-collection',
  InvalidCollectionError: 'invalid-collection',
  InvalidConfigError: 'invalid-config',
  InvalidContentSourceError: 'invalid-content-source',
  InvalidFeatureError: 'invalid-scaffold-feature',
  InvalidLocalesError: 'invalid-locales',
  InvalidPlanError: 'invalid-scaffold-plan',
  InvalidTaxonomyError: 'invalid-taxonomy',
  InvalidUrlOptionsError: 'invalid-url-options',
  MissingVersionsError: 'missing-scaffold-versions',
  UnlistedLanguageError: 'unlisted-code-language',
};

/** Helper calls that attach a registered `ErrorCode` to a thrown error. */
const CODED_HELPERS = new Set([
  'attachErrorCode',
  'createError',
  'createRangeError',
  'createTypeError',
  'withFacetsErrorCode',
]);

/** Internal non-exported control-flow sentinel caught inside its own module (never reaches callers). */
const INTERNAL_SENTINELS = new Map<string, readonly string[]>([
  ['packages/content-collections/src/index.ts', ['ConfigRead']],
]);

interface DocEntry {
  readonly code: string;
  readonly what: string;
  readonly fix: string;
  readonly anchored: boolean;
}

/** Parses Markdown table rows documenting codes (`| \`code\` | what | fix |` or `| <code id="code">code</code> | ...`). */
function parseCodeTable(markdown: string): readonly DocEntry[] {
  const entries: DocEntry[] = [];

  for (const match of markdown.matchAll(
    /^\|\s*(?:`([a-z][a-z0-9-]*)`|<code id="([a-z][a-z0-9-]*)">([a-z][a-z0-9-]*)<\/code>)\s*\|\s*((?:\\.|[^|\n])*?)\s*\|\s*((?:\\.|[^|\n])*?)\s*\|$/gm,
  )) {
    const [, plain, anchorId, anchorText, what = '', fix = ''] = match;
    const code = plain ?? anchorText ?? '';

    entries.push({
      code,
      what: what.trim(),
      fix: fix.trim(),
      anchored: anchorId !== undefined && anchorId === anchorText,
    });
  }

  return entries;
}

interface DocValidation {
  readonly missing: readonly string[];
  readonly orphan: readonly string[];
  readonly unanchored: readonly string[];
  readonly incomplete: readonly string[];
  readonly duplicates: readonly string[];
}

/** Validates that `markdown` documents `expectedCodes` completely, without orphans or empty columns. */
function validateCodeDocs(
  markdown: string,
  expectedCodes: readonly string[],
  options: { readonly requireAnchors: boolean },
): DocValidation {
  const entries = parseCodeTable(markdown);
  const counts = new Map<string, number>();

  for (const entry of entries) counts.set(entry.code, (counts.get(entry.code) ?? 0) + 1);

  const documented = new Set(entries.map((entry) => entry.code));
  const expected = new Set(expectedCodes);

  return {
    missing: expectedCodes.filter((code) => !documented.has(code)),
    orphan: [...documented].filter((code) => !expected.has(code)),
    unanchored: options.requireAnchors ? entries.filter((entry) => !entry.anchored).map((entry) => entry.code) : [],
    incomplete: entries.filter((entry) => entry.what.length === 0 || entry.fix.length === 0).map((entry) => entry.code),
    duplicates: [...counts.entries()].filter(([, count]) => count > 1).map(([code]) => code),
  };
}

/** Collects all non-test `.ts`/`.tsx` source files under `packages/<pkg>/src`. */
function packageSourceFiles(root: string): string[] {
  const found: string[] = [];

  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '__tests__' || entry.name === 'node_modules' || entry.name === 'dist') continue;

      const full = join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') && !/\.test\.tsx?$/.test(entry.name)) {
        found.push(full);
      }
    }
  };

  for (const pkg of readdirSync(join(root, 'packages'), { withFileTypes: true })) {
    if (!pkg.isDirectory()) continue;

    const src = join(root, 'packages', pkg.name, 'src');

    try {
      walk(src);
    } catch {
      // Packages without `src/` (e.g. CSS-only) have no TypeScript throw sites.
    }
  }

  return found.sort();
}

interface ThrowAuditResult {
  readonly violations: readonly string[];
  readonly observedCodes: ReadonlySet<string>;
}

/** Audits every `throw` statement in `sourceText` to verify all user-facing throws carry a registered `ErrorCode`. */
function auditSourceThrows(filePath: string, sourceText: string): ThrowAuditResult {
  const source = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  const violations: string[] = [];
  const observedCodes = new Set<string>();
  const allowedSentinels = new Set(INTERNAL_SENTINELS.get(filePath) ?? []);

  // Collect module-level string constants (e.g. `const CODE = 'invalid-message-key'`).
  const stringConstants = new Map<string, string>();

  const collectConstants = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined &&
      ts.isStringLiteral(node.initializer)
    ) {
      stringConstants.set(node.name.text, node.initializer.text);
    }

    ts.forEachChild(node, collectConstants);
  };

  collectConstants(source);

  const lineOf = (node: ts.Node): number => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;

  const checkCodeArg = (arg: ts.Expression | undefined, node: ts.Node): void => {
    const value =
      arg !== undefined && ts.isStringLiteral(arg)
        ? arg.text
        : arg !== undefined && ts.isIdentifier(arg)
          ? stringConstants.get(arg.text)
          : undefined;

    if (value === undefined) {
      violations.push(`${filePath}:${String(lineOf(node))} throw helper does not pass a static error code literal.`);

      return;
    }

    if (!isErrorCode(value)) {
      violations.push(`${filePath}:${String(lineOf(node))} uses unregistered error code "${value}".`);

      return;
    }

    observedCodes.add(value);
  };

  const visit = (node: ts.Node): void => {
    // Also detect generated code strings containing coded throw templates (e.g. `stale-generated-code`).
    if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      for (const match of node.getText(source).matchAll(/code:\s*'([a-z][a-z0-9-]*)'/g)) {
        const code = match[1];

        if (code !== undefined && isErrorCode(code)) observedCodes.add(code);
      }
    }

    if (ts.isThrowStatement(node)) {
      const expr = node.expression;

      if (ts.isIdentifier(expr)) {
        // Either re-throwing a caught error or throwing a local `error` annotated via `Object.defineProperties(error, { code: ... })`.
        const block = node.parent;
        const blockText = block.getText(source);

        if (blockText.includes('Object.defineProperties') && blockText.includes('docsUrl')) {
          const codeMatch = /code:\s*\{\s*value:\s*([A-Z0-9_]+|'([a-z][a-z0-9-]*)')/.exec(blockText);

          const literal =
            codeMatch?.[2] ?? (codeMatch?.[1] !== undefined ? stringConstants.get(codeMatch[1]) : undefined);

          if (literal !== undefined && isErrorCode(literal)) {
            observedCodes.add(literal);
          } else {
            violations.push(`${filePath}:${String(lineOf(node))} inline coded error uses unregistered code.`);
          }
        }
      } else if (
        ts.isCallExpression(expr) &&
        ts.isIdentifier(expr.expression) &&
        CODED_HELPERS.has(expr.expression.text)
      ) {
        const fn = expr.expression.text;

        const codeArg =
          fn === 'attachErrorCode' || fn === 'withFacetsErrorCode' ? expr.arguments[1] : expr.arguments[0];

        checkCodeArg(codeArg, node);
      } else if (ts.isNewExpression(expr) && ts.isIdentifier(expr.expression)) {
        const className = expr.expression.text;
        const mappedCode = CODED_ERROR_CLASSES[className];

        if (mappedCode !== undefined) {
          observedCodes.add(mappedCode);
        } else if (className === 'FigatellultimateError') {
          checkCodeArg(expr.arguments?.[0], node);
        } else if (!allowedSentinels.has(className)) {
          violations.push(`${filePath}:${String(lineOf(node))} throws uncoded \`new ${className}(...)\`.`);
        }
      } else {
        violations.push(`${filePath}:${String(lineOf(node))} throws an uncoded expression: ${expr.getText(source)}.`);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return { violations, observedCodes };
}

/** Collects every diagnostic code emitted by the CLI (`report.ts`, `main.ts`, `search.ts`). */
function collectCliDiagnosticCodes(): readonly string[] {
  const reportSource = readFileSync(resolve(ROOT, 'packages/cli/src/output/report.ts'), 'utf8');
  const mainSource = readFileSync(resolve(ROOT, 'packages/cli/src/main.ts'), 'utf8');

  const reportCodes = [...reportSource.matchAll(/case '([a-z-]+)':/g)].map((match) => match[1] ?? '');

  const searchAdviceBlock = /const SEARCH_ADVICE[\s\S]*?= \{([\s\S]*?)\};/.exec(mainSource)?.[1] ?? '';
  const searchCodes = [...searchAdviceBlock.matchAll(/'([a-z-]+)':/g)].map((match) => match[1] ?? '');

  const cliProblemCodes = [...mainSource.matchAll(/ui\.problem\(\{\s*code:\s*'([a-z-]+)'/g)].map(
    (match) => match[1] ?? '',
  );

  return [...new Set([...reportCodes, ...searchCodes, ...cliProblemCodes])].sort();
}

describe('diagnostic and error code documentation', () => {
  const cliDiagnosticCodes = collectCliDiagnosticCodes();
  const errorCodeSet = new Set<string>(ERROR_CODES);
  const diagnosticPageCodes = cliDiagnosticCodes.filter((code) => !errorCodeSet.has(code));
  const allCodes = [...new Set([...cliDiagnosticCodes, ...ERROR_CODES])].sort();

  it('documents every diagnostic and error code in docs/guides/diagnostics.md without orphans', () => {
    const doc = readFileSync(resolve(ROOT, 'docs/guides/diagnostics.md'), 'utf8');

    expect(cliDiagnosticCodes.length).toBeGreaterThan(85);
    expect(ERROR_CODES.length).toBeGreaterThan(30);

    expect(validateCodeDocs(doc, allCodes, { requireAnchors: false })).toEqual({
      missing: [],
      orphan: [],
      unanchored: [],
      incomplete: [],
      duplicates: [],
    });
  });

  it.each(['examples/next/content/pages/en/docs/diagnostics.mdx', 'examples/next/content/pages/docs/diagnostics.mdx'])(
    'anchors every CLI, content, message, and search diagnostic code in %s',
    (relPath) => {
      const doc = readFileSync(resolve(ROOT, relPath), 'utf8');

      expect(validateCodeDocs(doc, diagnosticPageCodes, { requireAnchors: true })).toEqual({
        missing: [],
        orphan: [],
        unanchored: [],
        incomplete: [],
        duplicates: [],
      });
    },
  );

  it.each(['examples/next/content/pages/en/docs/errors.mdx', 'examples/next/content/pages/docs/errors.mdx'])(
    'anchors every thrown error code in %s',
    (relPath) => {
      const doc = readFileSync(resolve(ROOT, relPath), 'utf8');

      expect(validateCodeDocs(doc, ERROR_CODES, { requireAnchors: true })).toEqual({
        missing: [],
        orphan: [],
        unanchored: [],
        incomplete: [],
        duplicates: [],
      });
    },
  );

  it('maps every code to its published documentation anchor', () => {
    for (const code of diagnosticPageCodes) {
      expect(diagnosticDocUrl(code)).toBe(`${DIAGNOSTICS_DOCS_URL}#${code}`);
    }

    for (const code of ERROR_CODES) {
      expect(errorDocUrl(code)).toBe(`${ERRORS_DOCS_URL}#${code}`);
      expect(diagnosticDocUrl(code)).toBe(`${ERRORS_DOCS_URL}#${code}`);
    }
  });

  it('verifies every throw site across packages/*/src/** emits a registered ErrorCode and no ErrorCode is unused', () => {
    const files = packageSourceFiles(ROOT);
    const violations: string[] = [];
    const observed = new Set<string>();

    expect(files.length).toBeGreaterThan(50);

    for (const absPath of files) {
      const relPath = relative(ROOT, absPath).split('\\').join('/');
      const result = auditSourceThrows(relPath, readFileSync(absPath, 'utf8'));

      violations.push(...result.violations);

      for (const code of result.observedCodes) observed.add(code);
    }

    const unusedCodes = ERROR_CODES.filter((code) => !observed.has(code));

    expect(violations).toEqual([]);
    expect(unusedCodes).toEqual([]);
  });

  it('negative controls: fails on undocumented, unanchored, orphan, or uncoded errors and passes when restored', () => {
    const brokenDoc = [
      '| Code | What happened | How to fix |',
      '| --- | --- | --- |',
      '| `invalid-name` | Bad name. | |',
      '| <code id="stale-orphan">stale-orphan</code> | Gone. | Remove it. |',
    ].join('\n');

    expect(validateCodeDocs(brokenDoc, ['invalid-name', 'dead-link'], { requireAnchors: true })).toEqual({
      missing: ['dead-link'],
      orphan: ['stale-orphan'],
      unanchored: ['invalid-name'],
      incomplete: ['invalid-name'],
      duplicates: [],
    });

    const fixedDoc = [
      '| Code | What happened | How to fix |',
      '| --- | --- | --- |',
      '| <code id="invalid-name">invalid-name</code> | Bad name. | Rename it. |',
      '| <code id="dead-link">dead-link</code> | Missing page. | Update the link. |',
    ].join('\n');

    expect(validateCodeDocs(fixedDoc, ['invalid-name', 'dead-link'], { requireAnchors: true })).toEqual({
      missing: [],
      orphan: [],
      unanchored: [],
      incomplete: [],
      duplicates: [],
    });

    const uncodedSource = `
      export function bad() {
        throw new Error('plain uncoded failure');
      }
      export function unknownCode() {
        throw createError('not-a-real-code', 'bad');
      }
    `;

    expect(auditSourceThrows('packages/example/src/bad.ts', uncodedSource).violations).toEqual([
      'packages/example/src/bad.ts:3 throws uncoded `new Error(...)`.',
      'packages/example/src/bad.ts:6 uses unregistered error code "not-a-real-code".',
    ]);

    const codedSource = `
      export function good() {
        throw createError('invalid-config', 'Missing locales.');
      }
    `;

    expect(auditSourceThrows('packages/example/src/good.ts', codedSource).violations).toEqual([]);
  });
});
