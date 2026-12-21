/**
 * Generates deterministic Markdown API reference pages from public package exports and their JSDoc comments
 * (`pnpm api:reference`), so API documentation cannot drift from the TypeScript source.
 *
 *     packages/<pkg>/package.json ──> exports ──> source files (re-exports followed) ──> JSDoc ──> Markdown
 *
 * Key design decisions:
 *     - Reads `package.json` `exports` directly and follows `export * from` re-exports without executing code.
 *     - Zero external dependencies: runs directly under Node.js 24+ in milliseconds.
 *     - Pure extraction/formatting helpers are exported separately from the CLI for deterministic unit tests.
 *
 * Invariants, checked by `tooling/__tests__/api-reference.test.ts`:
 *     - Exports are sorted alphabetically inside each entry section.
 *     - JSDoc summaries and `@example` snippets are preserved verbatim without leaking comment delimiters.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** One documented public export extracted from a TypeScript source file. */
export interface ExportedSymbolDoc {
  readonly name: string;
  readonly kind: 'function' | 'const' | 'interface' | 'type' | 'class';
  readonly summary: string;
  readonly example?: string | undefined;
}

/** Extracted API documentation for one package entry point (e.g. `.` or `./routes`). */
export interface EntryApiDoc {
  readonly entry: string;
  readonly symbols: readonly ExportedSymbolDoc[];
}

/** Extracted API documentation for one workspace package. */
export interface PackageApiDoc {
  readonly name: string;
  readonly entries: readonly EntryApiDoc[];
}

const DEFAULT_PACKAGES_DIR = resolve(import.meta.dirname, '../packages');

const EXPORT_DECL = /export\s+(?:async\s+)?(function|const|interface|type|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;

const RE_EXPORT_STAR = /export\s+(?:type\s+)?\*\s+from\s+'([^']+)'/g;
const RE_EXPORT_NAMED = /export\s+(?:type\s+)?\{([^}]+)\}\s+from\s+'([^']+)'/g;

function leadingJsDocOf(source: string, index: number): string | undefined {
  const before = source.slice(0, index).trimEnd();

  if (!before.endsWith('*/')) return undefined;

  const start = before.lastIndexOf('/**');

  if (start === -1) return undefined;

  const inner = before.slice(start + 3, -2);

  // Guard against matching an earlier block comment separated by code or another comment.
  if (inner.includes('*/')) return undefined;

  return inner;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanJsDoc(raw: string | undefined): { readonly summary: string; readonly example?: string | undefined } {
  if (raw === undefined) return { summary: '' };

  const lines = raw.split(/\r?\n/).map((line) => line.replace(/^\s*\*\s?/, ''));
  const summaryLines: string[] = [];
  const exampleLines: string[] = [];
  let inExample = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('@example')) {
      inExample = true;
      continue;
    }

    if (trimmed.startsWith('@')) {
      inExample = false;
      continue;
    }

    if (inExample) {
      exampleLines.push(line);
    } else if (trimmed !== '' || summaryLines.length > 0) {
      summaryLines.push(trimmed);
    }
  }

  while (summaryLines.length > 0 && summaryLines[summaryLines.length - 1] === '') {
    summaryLines.pop();
  }

  while (exampleLines.length > 0 && exampleLines[exampleLines.length - 1]?.trim() === '') {
    exampleLines.pop();
  }

  const summary = summaryLines.join(' ').replaceAll(/\s+/g, ' ').trim();
  const example = exampleLines.join('\n').trim();

  return example === '' ? { summary } : { summary, example };
}

function isSymbolKind(value: string): value is ExportedSymbolDoc['kind'] {
  return value === 'function' || value === 'const' || value === 'interface' || value === 'type' || value === 'class';
}

/**
 * Extracts documented exported declarations from a single TypeScript source string.
 *
 * @param source - TypeScript module source code.
 * @returns Frozen, alphabetically sorted list of exported symbol docs.
 *
 * @example
 * const docs = extractSymbolsFromSource('/** Adds two numbers. *\/\nexport function add(a: number, b: number): number { return a + b; }');
 */
export function extractSymbolsFromSource(source: string): readonly ExportedSymbolDoc[] {
  const byName = new Map<string, ExportedSymbolDoc>();

  EXPORT_DECL.lastIndex = 0;

  for (const match of source.matchAll(EXPORT_DECL)) {
    const jsdoc = leadingJsDocOf(source, match.index);
    const kind = match[1] ?? '';
    const name = match[2] ?? '';

    if (name === '' || !isSymbolKind(kind)) continue;

    const { summary, example } = cleanJsDoc(jsdoc);

    byName.set(
      name,
      Object.freeze({
        name,
        kind,
        summary,
        ...(example === undefined ? {} : { example }),
      }),
    );
  }

  return Object.freeze([...byName.values()].sort((a, b) => a.name.localeCompare(b.name)));
}

function resolveModule(fromFile: string, specifier: string): string | undefined {
  if (!specifier.startsWith('.')) return undefined;

  const base = join(dirname(fromFile), specifier.replace(/\.js$/, ''));

  return [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find((candidate) => existsSync(candidate));
}

function parseNamedExports(specifiers: string): readonly { readonly local: string; readonly exported: string }[] {
  const names: { readonly local: string; readonly exported: string }[] = [];

  for (const raw of specifiers.split(',')) {
    const cleaned = raw
      .replace(/^\s*type\s+/, '')
      .replaceAll(/\s+/g, ' ')
      .trim();

    if (cleaned === '') continue;

    const parts = cleaned.split(/\s+as\s+/);
    const local = parts[0]?.trim() ?? '';
    const exported = (parts[1] ?? parts[0])?.trim() ?? '';

    if (local !== '' && exported !== '') names.push({ local, exported });
  }

  return names;
}

function collectFromFile(
  filePath: string,
  visited: Set<string>,
  out: Map<string, ExportedSymbolDoc>,
  allowlist?: ReadonlySet<string>,
): void {
  const visitKey = allowlist === undefined ? filePath : `${filePath}#${[...allowlist].sort().join(',')}`;

  if (visited.has(visitKey) || !existsSync(filePath)) return;

  visited.add(visitKey);
  const source = readFileSync(filePath, 'utf8');

  for (const symbol of extractSymbolsFromSource(source)) {
    if (allowlist !== undefined && !allowlist.has(symbol.name)) continue;

    if (!out.has(symbol.name)) out.set(symbol.name, symbol);
  }

  RE_EXPORT_STAR.lastIndex = 0;

  for (const match of source.matchAll(RE_EXPORT_STAR)) {
    const specifier = match[1];

    if (specifier === undefined) continue;

    const next = resolveModule(filePath, specifier);

    if (next !== undefined) collectFromFile(next, visited, out, allowlist);
  }

  RE_EXPORT_NAMED.lastIndex = 0;

  for (const match of source.matchAll(RE_EXPORT_NAMED)) {
    const list = match[1];
    const specifier = match[2];

    if (list === undefined || specifier === undefined) continue;

    const next = resolveModule(filePath, specifier);

    if (next === undefined) continue;

    const pairs = parseNamedExports(list).filter((pair) => allowlist === undefined || allowlist.has(pair.exported));

    if (pairs.length === 0) continue;

    const locals = new Set(pairs.map((pair) => pair.local));
    const collected = new Map<string, ExportedSymbolDoc>();

    collectFromFile(next, visited, collected, locals);

    for (const pair of pairs) {
      const symbol = collected.get(pair.local);

      if (symbol === undefined || out.has(pair.exported)) continue;

      out.set(
        pair.exported,
        pair.exported === symbol.name ? symbol : Object.freeze({ ...symbol, name: pair.exported }),
      );
    }
  }
}

function resolveEntrySource(pkgDir: string, entryTarget: unknown): string | undefined {
  let rawPath: string | undefined;

  if (typeof entryTarget === 'string') {
    rawPath = entryTarget;
  } else if (isRecord(entryTarget)) {
    if (typeof entryTarget['import'] === 'string') rawPath = entryTarget['import'];
    else if (typeof entryTarget['default'] === 'string') rawPath = entryTarget['default'];
    else if (typeof entryTarget['types'] === 'string') rawPath = entryTarget['types'];
  }

  if (rawPath === undefined || (!rawPath.endsWith('.js') && !rawPath.endsWith('.d.ts') && !rawPath.endsWith('.ts'))) {
    return undefined;
  }

  const candidate = rawPath
    .replace(/^\.\/dist\//, './src/')
    .replace(/\.d\.ts$/, '')
    .replace(/\.js$/, '');

  const resolved = [join(pkgDir, `${candidate}.ts`), join(pkgDir, `${candidate}.tsx`)].find((file) => existsSync(file));

  return resolved;
}

/**
 * Extracts API documentation for all public workspace packages (or a single named package).
 *
 * @param packagesDir - Path to the `packages/` directory.
 * @param filterPackage - Optional exact package name to generate (e.g. `@figatellultimate/core`).
 * @returns Frozen array of package API docs sorted by package name.
 *
 * @example
 * const docs = extractWorkspaceApiDocs('packages', '@figatellultimate/core');
 */
export function extractWorkspaceApiDocs(
  packagesDir = DEFAULT_PACKAGES_DIR,
  filterPackage?: string,
): readonly PackageApiDoc[] {
  const packages: PackageApiDoc[] = [];

  for (const dirEntry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (!dirEntry.isDirectory()) continue;

    const pkgDir = join(packagesDir, dirEntry.name);
    const manifestPath = join(pkgDir, 'package.json');

    if (!existsSync(manifestPath)) continue;

    const manifest: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));

    if (!isRecord(manifest) || manifest['private'] === true) continue;

    const pkgName = manifest['name'];

    if (typeof pkgName !== 'string') continue;

    if (filterPackage !== undefined && pkgName !== filterPackage) continue;

    const exportsMap = isRecord(manifest['exports']) ? manifest['exports'] : {};
    const entries: EntryApiDoc[] = [];

    for (const [entryKey, entryTarget] of Object.entries(exportsMap).sort(([a], [b]) => a.localeCompare(b))) {
      if (entryKey === './package.json' || entryKey.endsWith('.css')) continue;

      const sourceFile = resolveEntrySource(pkgDir, entryTarget);

      if (sourceFile === undefined) continue;

      const out = new Map<string, ExportedSymbolDoc>();

      collectFromFile(sourceFile, new Set<string>(), out);
      entries.push(
        Object.freeze({
          entry: entryKey,
          symbols: Object.freeze([...out.values()].sort((a, b) => a.name.localeCompare(b.name))),
        }),
      );
    }

    packages.push(Object.freeze({ name: pkgName, entries: Object.freeze(entries) }));
  }

  return Object.freeze(packages.sort((a, b) => a.name.localeCompare(b.name)));
}

/**
 * Formats extracted package API documentation as Markdown.
 *
 * @param packages - Package API docs produced by `extractWorkspaceApiDocs`.
 * @returns Deterministic Markdown reference document.
 *
 * @example
 * process.stdout.write(formatApiReferenceMarkdown(docs));
 */
export function formatApiReferenceMarkdown(packages: readonly PackageApiDoc[]): string {
  const lines: string[] = ['# API reference', ''];

  for (const pkg of packages) {
    lines.push(`## \`${pkg.name}\``, '');

    for (const entry of pkg.entries) {
      const importPath = entry.entry === '.' ? pkg.name : `${pkg.name}/${entry.entry.replace(/^\.\//, '')}`;

      lines.push(`### Entry \`${importPath}\``, '');

      if (entry.symbols.length === 0) {
        lines.push('_No exported TypeScript declarations found._', '');
        continue;
      }

      lines.push('| Export | Kind | Description |', '| --- | --- | --- |');

      for (const symbol of entry.symbols) {
        const desc = symbol.summary === '' ? '—' : symbol.summary.replaceAll('|', '\\|');

        lines.push(`| \`${symbol.name}\` | \`${symbol.kind}\` | ${desc} |`);
      }

      lines.push('');

      for (const symbol of entry.symbols) {
        if (symbol.example === undefined) continue;

        lines.push(`#### Example: \`${symbol.name}\``, '', '```ts', symbol.example, '```', '');
      }
    }
  }

  return lines.join('\n');
}

function main(): void {
  const { values } = parseArgs({
    options: {
      package: { type: 'string' },
      output: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  const docs = extractWorkspaceApiDocs(DEFAULT_PACKAGES_DIR, values.package);

  const rendered = values.format === 'json' ? `${JSON.stringify(docs, null, 2)}\n` : formatApiReferenceMarkdown(docs);

  if (values.output !== undefined) {
    mkdirSync(dirname(values.output), { recursive: true });
    writeFileSync(values.output, rendered, 'utf8');
  } else {
    process.stdout.write(rendered);
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
