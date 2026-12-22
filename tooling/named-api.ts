/**
 * The names a document gives of figatellultimate's API, checked against the code: the packages and entries it names,
 * the names its code imports from them, the generated modules and the CLI commands. Read by the tests of the agent
 * skills (`skills.test.ts`) and of the example's documentation (`example-docs.test.ts`): a reader, a person or an
 * agent, follows a document to the letter, so a name it gives that no longer exists sends them astray.
 *
 *     a document ──> `@figatellultimate/x/y`    ──> a package and one of its entries (`package.json` `exports`)
 *                ──> `import { a } from '…'`    ──> an export of that entry (its source file)
 *                ──> `#figatellultimate/x`      ──> a generated module
 *                ──> `figatellultimate <cmd>`   ──> a command of the CLI
 *
 * Key design decisions:
 *     - The names read from the text, not from a list kept beside it: a document rewritten is checked as written.
 *     - The CLI's commands read from its argument parser's `COMMANDS`, the list it dispatches on.
 *     - An export found in its entry's source file by TypeScript's parser, without the type checker: every form of
 *       export (a declaration, a destructuring, a list, `export *`, `export * as`) and none in a comment's example.
 *       Regular expressions took `@example` code for exports and missed destructurings; the checker costs a program.
 *
 * The other way round, `unnamedApi` lists the commands and entries a document leaves out, for a document meant to
 * cover them all (the agent skill): a command or an entry added later is then missing from it, not forgotten.
 *
 * `uncitedExports` goes the same way for the runtime API: each value an entry exports that a document never names
 * in code, so that an export added later shows up as missing from the skill instead of going undocumented.
 *
 * Limitations: a function's signature or an option's name in prose is not checked, only the names above. A name an
 * export list re-exports from another file without `type` counts as a value, even when that file declares a type.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import ts from 'typescript';

const ROOT = join(import.meta.dirname, '..');
const PACKAGES = join(ROOT, 'packages');

/** The generated modules a project may have: every project's, and `mdx` when its configuration declares `mdx`. */
const GENERATED = ['urls', 'locales', 'navigation', 'taxonomies', 'terms', 'messages', 'site', 'mdx'];

/** The CLI's commands, read from its argument parser so that a new command is known as soon as it exists. */
const COMMANDS: readonly string[] = [
  ...(
    /const COMMANDS = \[([^\]]*)\]/.exec(readFileSync(join(PACKAGES, 'cli', 'src', 'input', 'args.ts'), 'utf8'))?.[1] ??
    ''
  ).matchAll(/'([a-z-]+)'/g),
].map((match) => match[1] ?? '');

/** What an exported name is: a value a program runs (a function, a constant, a class), or a type only. */
type ExportKind = 'value' | 'type';

/** A package's entries (`.`, `./scripts`…), each with the names it exports and their kind. */
interface PackageApi {
  readonly private: boolean;
  readonly entries: ReadonlyMap<string, ReadonlyMap<string, ExportKind>>;
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** The names a binding declares: `a`, or each name of a destructuring (`const { a, b: [c] } = …`). */
function boundNames(name: ts.BindingName): readonly string[] {
  if (ts.isIdentifier(name)) return [name.text];

  return name.elements.flatMap((element) => (ts.isOmittedExpression(element) ? [] : boundNames(element.name)));
}

/** Whether a statement exports what it declares by name: `export default function f` exports `default`, not `f`. */
const isExported = (statement: ts.Statement): boolean => {
  const modifiers = ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : [];

  return (
    modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
    !modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword)
  );
};

/**
 * The names a source file exports, each with its kind: its exported declarations, its export lists, and the files it
 * re-exports whole. A name re-exported through a list takes the kind the list gives it (`type X`, `export type { X }`);
 * a name both a value and a type (`export const Sort` beside `export type Sort`) is a value, whatever their order.
 */
function exportsOf(path: string): ReadonlyMap<string, ExportKind> {
  const file = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, false);
  const exported = new Map<string, ExportKind>();

  const add = (name: string, kind: ExportKind): void => {
    exported.set(name, exported.get(name) === 'value' ? 'value' : kind);
  };

  for (const statement of file.statements) {
    if (ts.isExportDeclaration(statement)) {
      const { exportClause, isTypeOnly, moduleSpecifier } = statement;

      if (exportClause === undefined) {
        const from = moduleSpecifier !== undefined && ts.isStringLiteral(moduleSpecifier) ? moduleSpecifier.text : '';
        const base = join(dirname(path), from.replace(/\.js$/, ''));
        const target = [`${base}.ts`, `${base}.tsx`].find((candidate) => existsSync(candidate));

        if (target === undefined) throw new Error(`${path}: no source file for \`export * from '${from}'\``);

        for (const [name, kind] of exportsOf(target)) add(name, isTypeOnly ? 'type' : kind);
      } else if (ts.isNamespaceExport(exportClause)) add(exportClause.name.text, isTypeOnly ? 'type' : 'value');
      else
        for (const element of exportClause.elements)
          add(element.name.text, isTypeOnly || element.isTypeOnly ? 'type' : 'value');
    } else if (isExported(statement))
      if (ts.isVariableStatement(statement))
        for (const declaration of statement.declarationList.declarations)
          for (const name of boundNames(declaration.name)) add(name, 'value');
      else if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement))
        add(statement.name.text, 'type');
      else if (
        (ts.isFunctionDeclaration(statement) ||
          ts.isClassDeclaration(statement) ||
          ts.isEnumDeclaration(statement) ||
          ts.isModuleDeclaration(statement)) &&
        statement.name !== undefined &&
        ts.isIdentifier(statement.name)
      )
        add(statement.name.text, 'value');
  }

  return exported;
}

/** A package's API, read from its manifest and its entries' source files; a stylesheet exports no name. */
function packageOf(folder: string): [string, PackageApi] {
  const manifest: unknown = JSON.parse(readFileSync(join(PACKAGES, folder, 'package.json'), 'utf8'));
  const { name, exports, private: isPrivate } = isRecord(manifest) ? manifest : {};

  const entries = Object.entries(isRecord(exports) ? exports : {}).map(([entry, target]) => {
    const source = isRecord(target) ? target['@figatellultimate/source'] : undefined;

    const exported =
      typeof source === 'string' && /\.tsx?$/.test(source)
        ? exportsOf(join(PACKAGES, folder, source))
        : new Map<string, ExportKind>();

    return [entry, exported] as const;
  });

  return [typeof name === 'string' ? name : folder, { private: isPrivate === true, entries: new Map(entries) }];
}

const packages = new Map(
  readdirSync(PACKAGES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => packageOf(entry.name)),
);

/** What a document names, and what of it does not exist. */
export interface NamedApi {
  /** How many of each it names: a precondition, so that a document naming nothing never passes for one in order. */
  readonly counts: {
    readonly packages: number;
    readonly imports: number;
    readonly modules: number;
    readonly commands: number;
  };
  /** Each name that does not exist, as `kind: name`. */
  readonly missing: readonly string[];
}

/**
 * The names a document gives of the API, and those that do not exist.
 *
 * @param text - The document's text.
 * @param modules - The generated modules it may name beyond every project's (a collection's, `*`, `<collection>`).
 * @returns The counts of what it names, and every missing package, entry, export, generated module or command.
 *
 * @example
 * namedApi(readFileSync('examples/next/public/skills/use-figatellultimate/SKILL.md', 'utf8'), ['<collection>']).missing; // []
 */
export function namedApi(text: string, modules: readonly string[] = []): NamedApi {
  const named = [...text.matchAll(/@figatellultimate\/([a-z0-9-]+)((?:\/[a-z0-9.-]+)+)?/g)];

  const imports = [
    ...text.matchAll(
      /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*(['"])(@figatellultimate\/[a-z0-9-]+)((?:\/[a-z0-9.-]+)*)\2/g,
    ),
  ];

  const generated = [...text.matchAll(/#figatellultimate\/([*<>a-zA-Z-]+)/g)].map(([, module]) => module ?? '');
  const commands = [...text.matchAll(/`figatellultimate ([a-z][a-z-]*)/g)].map(([, command]) => command ?? '');

  const missing = [
    // A package by its name alone (it exists), or one of its entries (`@figatellultimate/next16/build`).
    ...named.flatMap(([, name, entry]) => {
      const found = packages.get(`@figatellultimate/${name ?? ''}`);

      return found === undefined || (entry !== undefined && !found.entries.has(`.${entry}`))
        ? [`package: @figatellultimate/${name ?? ''}${entry ?? ''}`]
        : [];
    }),
    ...imports.flatMap(([, list, , name, entry]) =>
      (list ?? '')
        .split(',')
        .map((item) =>
          item
            .replace(/^\s*type\s+/, '')
            .replace(/\s+as\s+\S+\s*$/, '')
            .trim(),
        )
        .filter(
          (item) =>
            item !== '' &&
            packages
              .get(name ?? '')
              ?.entries.get(`.${entry ?? ''}`)
              ?.has(item) !== true,
        )
        .map((item) => `export: ${name ?? ''}${entry ?? ''} ${item}`),
    ),
    ...generated.filter((module) => ![...GENERATED, ...modules].includes(module)).map((module) => `module: ${module}`),
    ...commands.filter((command) => !COMMANDS.includes(command)).map((command) => `command: ${command}`),
  ];

  return {
    counts: { packages: named.length, imports: imports.length, modules: generated.length, commands: commands.length },
    missing: [...new Set(missing)],
  };
}

/**
 * The API a document leaves out: each command of the CLI it never names as `` `figatellultimate <command>` ``, and each
 * entry of a package it never names in full (`@figatellultimate/next16/kit/mdx`). Stylesheet entries are left aside:
 * a theme ships one per layout and palette, named by their files.
 *
 * @param text - The document's text.
 * @param internal - Packages a document needs not name, such as those only the CLI imports.
 * @returns Each command and entry the document leaves out, as `kind: name`.
 *
 * @example
 * unnamedApi('`figatellultimate build`', ['@figatellultimate/codegen']); // ['command: check', …, 'entry: …']
 */
export function unnamedApi(text: string, internal: readonly string[] = []): readonly string[] {
  const names = (pattern: RegExp): ReadonlySet<string> =>
    // A name closing a sentence keeps its period out.
    new Set([...text.matchAll(pattern)].map(([, name]) => (name ?? '').replace(/\.+$/, '')));

  const commands = names(/`figatellultimate ([a-z][a-z-]*)/g);
  const entries = names(/((?:@figatellultimate\/)?[a-z0-9-]+(?:\/[a-z0-9.-]+)*)/g);

  return [
    ...COMMANDS.filter((command) => !commands.has(command)).map((command) => `command: ${command}`),
    ...[...packages]
      .filter(([name, api]) => !api.private && !internal.includes(name))
      .flatMap(([name, api]) =>
        [...api.entries.keys()]
          .filter((entry) => entry !== './package.json' && !entry.endsWith('.css'))
          .map((entry) => `${name}${entry.slice(1)}`),
      )
      .filter((entry) => !entries.has(entry))
      .map((entry) => `entry: ${entry}`),
  ];
}

/** The fences whose lines are code a site writes; an untagged fence or a `text`, `sh` or `yaml` one is not. */
const SCRIPT_FENCES: ReadonlySet<string> = new Set(['ts', 'tsx', 'js', 'jsx', 'mts', 'mjs']);

/**
 * The identifiers of some code, read by TypeScript's parser: not the words of its comments, strings, templates or JSX
 * text, which a bare scanner would misread after a template's substitution.
 */
function identifiersOf(code: string): ReadonlySet<string> {
  const identifiers = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) identifiers.add(node.text);

    ts.forEachChild(node, visit);
  };

  visit(ts.createSourceFile('piece.tsx', code, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX));

  return identifiers;
}

/** A path in a code span (`@figatellultimate/use-intl/format`, `docs/**`): characters on both sides of a slash. */
const PATH = /[@\w.-]+\/[\w./[\]*-]+/g;

/**
 * The runtime API a document never names: each value (a function, a component, a constant) exported by an entry of
 * a published package whose name the document never writes as an identifier of its code (a code span, a script's
 * fenced block): the same word in prose, a comment, a string or a terminal's output ("format", "ok") names nothing. Types are left aside: a reader meets them through the values that take or
 * return them. A name two entries export is named for both by one mention.
 *
 * @param text - The document's text.
 * @param internal - Packages a document needs not name, such as those only the CLI imports.
 * @returns Each value the document leaves out, as `<entry> <name>`.
 *
 * @example
 * uncitedExports('`toNextRedirects`', ['@figatellultimate/codegen']); // ['@figatellultimate/core validateRedirects', …]
 */
export function uncitedExports(text: string, internal: readonly string[] = []): readonly string[] {
  const code: string[] = [];
  let fence: { readonly script: boolean; readonly lines: string[] } | undefined;

  // Line by line, as Markdown reads fences: a script fence is one piece of code, another fence (a terminal's output,
  // YAML) is none, and elsewhere each code span is one, without its paths, which name no export.
  for (const line of text.split('\n')) {
    const opening = /^\s*```(\w*)/.exec(line);

    if (opening !== null && fence === undefined) fence = { script: SCRIPT_FENCES.has(opening[1] ?? ''), lines: [] };
    else if (opening !== null && fence !== undefined) {
      if (fence.script) code.push(fence.lines.join('\n'));

      fence = undefined;
    } else if (fence === undefined)
      code.push(...[...line.matchAll(/`([^`]+)`/g)].map((match) => (match[1] ?? '').replaceAll(PATH, ' ')));
    else fence.lines.push(line);
  }

  // Each piece scanned on its own: a span such as `docs/**` must not open a comment that swallows the next ones.
  const words = new Set(code.flatMap((piece) => [...identifiersOf(piece)]));

  return [...packages]
    .filter(([name, api]) => !api.private && !internal.includes(name))
    .flatMap(([name, api]) =>
      [...api.entries].flatMap(([entry, exported]) =>
        [...exported]
          .filter(([value, kind]) => kind === 'value' && !words.has(value))
          .map(([value]) => `${name}${entry.slice(1)} ${value}`),
      ),
    );
}
