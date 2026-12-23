/**
 * Generates deterministic Markdown API reference pages from public package exports and their JSDoc comments
 * (`pnpm api:reference`), so API documentation cannot drift from the TypeScript source.
 *
 *     packages/<pkg>/package.json ──> exports ──> source files ──> TypeScript's checker ──> names, JSDoc ──> Markdown
 *
 * Key design decisions:
 *     - The exports are the checker's, as for whoever imports the package: a list, a destructuring, a name from another
 *       package. Regular expressions left out thirty of them, and took the exports written in an `@example` for ours.
 *     - The sources are read (the `@figatellultimate/source` condition), so nothing has to be built first.
 *     - A package nobody knows is an error that proposes the closest name, never an empty reference.
 *
 * Invariants, checked by `tooling/__tests__/api-reference.test.ts`:
 *     - Every form of export is listed, by the name it is imported under, and nothing an example shows.
 *     - Exports are sorted alphabetically inside each entry section.
 *     - JSDoc summaries and `@example` snippets are preserved verbatim without leaking comment delimiters.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import ts from 'typescript';

import { suggest } from '../packages/core/src/shared/suggest.ts';

/** One documented public export. */
export interface ExportedSymbolDoc {
  readonly name: string;
  readonly kind: 'function' | 'const' | 'interface' | 'type' | 'class' | 'enum' | 'namespace';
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

const SOURCE = '@figatellultimate/source';

/** What a symbol is, by the first of these it has: a class is a type too, a function may carry a namespace. */
const KINDS: readonly (readonly [ts.SymbolFlags, ExportedSymbolDoc['kind']])[] = [
  [ts.SymbolFlags.Function, 'function'],
  [ts.SymbolFlags.Class, 'class'],
  [ts.SymbolFlags.Enum, 'enum'],
  [ts.SymbolFlags.Variable, 'const'],
  [ts.SymbolFlags.Interface, 'interface'],
  [ts.SymbolFlags.TypeAlias, 'type'],
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The source file of each entry of a package that is a module: its stylesheets and data files are not. */
function entrySourcesOf(folder: string, exports: unknown): readonly (readonly [string, string])[] {
  return Object.entries(isRecord(exports) ? exports : {}).flatMap(([entry, target]) => {
    const source = isRecord(target) ? target[SOURCE] : undefined;

    return typeof source === 'string' && /\.tsx?$/.test(source) ? [[entry, join(folder, source)] as const] : [];
  });
}

/** The comment above a destructuring (`export const { a, b } = …`), which the checker gives to none of its names. */
function destructuredSummaryOf(symbol: ts.Symbol): string {
  const [declaration] = symbol.declarations ?? [];

  if (declaration === undefined || !ts.isBindingElement(declaration)) return '';

  const [doc] = ts.getJSDocCommentsAndTags(ts.walkUpBindingElementsAndPatterns(declaration)).filter(ts.isJSDoc);

  return ts.getTextOfJSDocComment(doc?.comment) ?? '';
}

function symbolDocOf(checker: ts.TypeChecker, exported: ts.Symbol): ExportedSymbolDoc {
  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  const own = ts.displayPartsToString(symbol.getDocumentationComment(checker)) || destructuredSummaryOf(symbol);
  const summary = own.replaceAll(/\s+/g, ' ').trim();
  const tag = symbol.getJsDocTags(checker).find(({ name }) => name === 'example');
  const example = ts.displayPartsToString(tag?.text).trim();

  return Object.freeze({
    name: exported.name,
    kind: KINDS.find(([flag]) => symbol.flags & flag)?.[1] ?? 'namespace',
    summary,
    ...(example === '' ? {} : { example }),
  });
}

/**
 * Extracts API documentation for all public workspace packages (or a single named package).
 *
 * @param packagesDir - Path to the `packages/` directory.
 * @param filterPackage - Optional exact package name to generate (e.g. `@figatellultimate/core`).
 * @returns Frozen array of package API docs sorted by package name.
 * @throws {Error} For a package that is not in the folder, with the closest names.
 *
 * @example
 * const docs = extractWorkspaceApiDocs('packages', '@figatellultimate/core');
 */
export function extractWorkspaceApiDocs(
  packagesDir = DEFAULT_PACKAGES_DIR,
  filterPackage?: string,
): readonly PackageApiDoc[] {
  const published = readdirSync(packagesDir).flatMap((folder) => {
    const manifestPath = join(packagesDir, folder, 'package.json');
    const manifest: unknown = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : undefined;

    if (!isRecord(manifest) || manifest['private'] === true || typeof manifest['name'] !== 'string') return [];

    return [{ name: manifest['name'], sources: entrySourcesOf(join(packagesDir, folder), manifest['exports']) }];
  });

  const packages = published.filter(({ name }) => filterPackage === undefined || name === filterPackage);

  if (filterPackage !== undefined && packages.length === 0) {
    const closest = suggest(
      filterPackage,
      published.map(({ name }) => name),
    );

    throw new Error(
      `No published package "${filterPackage}".${closest.length === 0 ? '' : ` Did you mean ${closest.join(' or ')}?`}`,
    );
  }

  const program = ts.createProgram({
    rootNames: packages.flatMap(({ sources }) => sources.map(([, file]) => file)),
    options: {
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      customConditions: [SOURCE],
      jsx: ts.JsxEmit.ReactJSX,
      noEmit: true,
      skipLibCheck: true,
    },
  });

  const checker = program.getTypeChecker();

  const symbolsOf = (file: string): readonly ExportedSymbolDoc[] => {
    const source = program.getSourceFile(file);
    const module = source === undefined ? undefined : checker.getSymbolAtLocation(source);

    return (module === undefined ? [] : checker.getExportsOfModule(module))
      .map((exported) => symbolDocOf(checker, exported))
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  return Object.freeze(
    packages
      .map(({ name, sources }) =>
        Object.freeze({
          name,
          entries: Object.freeze(
            sources
              .map(([entry, file]) => Object.freeze({ entry, symbols: Object.freeze(symbolsOf(file)) }))
              .sort((a, b) => a.entry.localeCompare(b.entry)),
          ),
        }),
      )
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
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
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
