/**
 * What changed in the public API of packages between two versions, and what would break their users.
 *
 *     before/<package>/*.d.ts ─┐
 *                              ├──> one TypeScript program ──> exports of each entry, paired by name ──> changes
 *     after/<package>/*.d.ts ──┘                                 text differs, or one no longer fits the other
 *
 * Key design decisions:
 *     - Both versions are read from their built declarations, what a user's editor reads, in one program: the compiler
 *       itself says whether the new type fits where the old one did. Rejected: comparing texts, which calls a new
 *       optional parameter a break, and API Extractor, a dependency for what the installed compiler does.
 *     - A dependency from outside resolves to one copy for both versions, or React's types would not fit themselves.
 *     - An export is unchanged when its declaration and every declaration it relies on read the same. The compiler
 *       alone would not say so: a unique symbol or a class with private members only ever fits itself.
 *     - What the compiler cannot settle is `check`, never `compatible`: `any` fits everything, two generics are
 *       compared by their constraints only, and a type that changed one way breaks those who write it or those who
 *       read it, which its declaration does not say.
 *
 * Invariants, checked by `__tests__/api-diff.test.ts`:
 *     - An unchanged API gives no change, whatever its comments and the order of its exports.
 *     - A change is compatible only when the compiler accepted it.
 *     - An entry that was not compared stops the report: it is never an entry without change.
 *
 * Limitations: a behavior that changes under the same type is not seen, nor a stylesheet's content.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve as absolute, sep } from 'node:path';

import ts from 'typescript';

/** A package's folder in each version, `undefined` where it does not exist. */
export interface ComparedPackage {
  readonly name: string;
  readonly before?: string | undefined;
  readonly after?: string | undefined;
}

/** One difference of a public API. */
export interface ApiChange {
  readonly pkg: string;
  /** The entry, as in `exports`. */
  readonly entry: string;
  /** The export, `undefined` when the whole entry was added or removed. */
  readonly name?: string | undefined;
  readonly kind: 'added' | 'removed' | 'changed';
  readonly verdict: 'breaking' | 'check' | 'compatible';
  readonly reason: string;
  /** The declarations that changed under an export whose own signature did not. */
  readonly via?: readonly string[] | undefined;
  readonly before?: string | undefined;
  readonly after?: string | undefined;
}

type Side = 'before' | 'after';
type Finding = Pick<ApiChange, 'verdict' | 'reason' | 'via'>;

const OPTIONS: ts.CompilerOptions = {
  jsx: ts.JsxEmit.ReactJSX,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  noEmit: true,
  skipLibCheck: true,
  strict: true,
  target: ts.ScriptTarget.ESNext,
  types: [],
};

/** A type written whole, whatever its length. */
const FORMAT: ts.TypeFormatFlags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
  ts.TypeFormatFlags.AllowUniqueESSymbolType;

/**
 * A path as the compiler writes those it compares: absolute, with slashes. It keeps the name an import resolves to as
 * it was given, so one written the Windows way would belong to no package, and its changes would go unseen.
 */
const named = (path: string): string => absolute(path).replaceAll(sep, '/');

function fieldOf(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;
}

/** The entries of a manifest, each with its declarations when it has some. */
function entriesOf(dir: string | undefined): Map<string, string | undefined> {
  const manifest: unknown = dir === undefined ? {} : JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const exports = fieldOf(manifest, 'exports');
  const entries = new Map<string, string | undefined>();

  if (dir === undefined || typeof exports !== 'object' || exports === null) return entries;

  for (const entry of Object.keys(exports)) {
    const types = fieldOf(fieldOf(exports, entry), 'types');
    const file = typeof types === 'string' ? named(join(dir, types)) : undefined;

    if (entry !== './package.json') entries.set(entry, file !== undefined && existsSync(file) ? file : undefined);
  }

  return entries;
}

/** Resolves a package under comparison within its own version, and anything else from the newer one's folder. */
function hostOf(packages: readonly ComparedPackage[]): ts.CompilerHost {
  const host = ts.createCompilerHost(OPTIONS);

  const resolve = (specifier: string, from: string): ts.ResolvedModuleFull | undefined => {
    const owner = packages.find(({ before }) => before !== undefined && from.startsWith(`${before}/`));
    const side: Side = owner === undefined ? 'after' : 'before';
    const target = packages.find(({ name }) => specifier === name || specifier.startsWith(`${name}/`));
    const file = target && entriesOf(target[side]).get(`.${specifier.slice(target.name.length)}`);

    if (file !== undefined)
      return { resolvedFileName: file, extension: ts.Extension.Dts, isExternalLibraryImport: false };

    const base =
      owner?.before === undefined || owner.after === undefined || specifier.startsWith('.')
        ? from
        : `${owner.after}/index.d.ts`;

    return ts.resolveModuleName(specifier, base, OPTIONS, host).resolvedModule;
  };

  return {
    ...host,
    resolveModuleNameLiterals: (literals, from) =>
      literals.map(({ text }) => ({ resolvedModule: resolve(text, from) })),
  };
}

/** Compares the exports of two versions within one program. */
class Comparison {
  readonly #checker: ts.TypeChecker;
  readonly #printer = ts.createPrinter({ removeComments: true });
  readonly #program: ts.Program;
  /** The declarations under comparison, dependencies left out. */
  readonly #files: ReadonlySet<string>;

  constructor(program: ts.Program, packages: readonly ComparedPackage[]) {
    const folders = packages.flatMap(({ before, after }) => [before, after]).filter((dir) => dir !== undefined);

    this.#program = program;
    this.#files = new Set(
      program
        .getSourceFiles()
        .map(({ fileName }) => fileName)
        .filter((file) => folders.some((dir) => file.startsWith(`${dir}/dist/`))),
    );
    this.#checker = program.getTypeChecker();
  }

  exportsOf(file: string): Map<string, ts.Symbol> {
    const source = this.#program.getSourceFile(file);

    if (source === undefined || !this.#files.has(source.fileName))
      throw new Error(`${file}: not compared, as it is not a declaration under its package's \`dist/\``);

    const module = this.#checker.getSymbolAtLocation(source);

    return new Map(
      (module === undefined ? [] : this.#checker.getExportsOfModule(module)).map((symbol) => [
        symbol.name,
        symbol.flags & ts.SymbolFlags.Alias ? this.#checker.getAliasedSymbol(symbol) : symbol,
      ]),
    );
  }

  /** The text of a declaration, without comments nor what the bundler adds: `export`, `declare`, numbered homonyms. */
  #print(node: ts.Node): string {
    return this.#printer
      .printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())
      .replace(/\$\d+\b/g, '')
      .replace(/^(?:export |declare )+/gm, '');
  }

  /** Every declaration of the packages an export relies on, itself included, by name. */
  #reliedOn(symbol: ts.Symbol): Map<string, string> {
    const seen = new Set<ts.Symbol>();
    const texts = new Map<string, string[]>();

    const visit = (found: ts.Symbol | undefined): void => {
      const target = found && found.flags & ts.SymbolFlags.Alias ? this.#checker.getAliasedSymbol(found) : found;

      if (target === undefined || seen.has(target)) return;

      seen.add(target);

      for (const node of target.declarations ?? []) {
        if (!this.#files.has(node.getSourceFile().fileName) || ts.isSourceFile(node)) continue;

        const name = target.name.replace(/\$\d+$/, '');

        // A member is told by the declaration that holds it.
        if (ts.isSourceFile(ts.isVariableDeclaration(node) ? node.parent.parent.parent : node.parent))
          texts.set(name, [...(texts.get(name) ?? []), this.#print(node)]);

        const walk = (child: ts.Node): void => {
          if (ts.isIdentifier(child)) visit(this.#checker.getSymbolAtLocation(child));

          ts.forEachChild(child, walk);
        };

        walk(node);
      }
    };

    visit(symbol);

    return new Map([...texts].map(([name, list]) => [name, list.sort().join('\n')]));
  }

  /** The export as a reader knows it: a value's type, a type's declaration. */
  textOf(symbol: ts.Symbol): string {
    const text =
      symbol.flags & ts.SymbolFlags.Value
        ? this.#checker.typeToString(this.#checker.getTypeOfSymbol(symbol), undefined, FORMAT)
        : (symbol.declarations ?? []).map((node) => this.#print(node)).join('\n');

    return text.replace(/\$\d+\b/g, '');
  }

  #fits(from: ts.Type, to: ts.Type): boolean {
    return this.#checker.isTypeAssignableTo(from, to);
  }

  #isGeneric(symbol: ts.Symbol, type: ts.Type): boolean {
    const declared = (symbol.declarations ?? []).some(
      (node) => 'typeParameters' in node && node.typeParameters !== undefined,
    );

    return declared || type.getCallSignatures().some((signature) => (signature.typeParameters ?? []).length > 0);
  }

  #valueFinding(before: ts.Symbol, after: ts.Symbol): Finding {
    const [old, next] = [this.#checker.getTypeOfSymbol(before), this.#checker.getTypeOfSymbol(after)];

    if ((old.flags | next.flags) & ts.TypeFlags.Any)
      return { verdict: 'check', reason: 'typed any: nothing can be compared' };

    const fits = this.#fits(next, old);

    if (this.#isGeneric(before, old) || this.#isGeneric(after, next))
      return {
        verdict: 'check',
        reason: fits ? 'generic: only its constraints were compared' : 'generic, and no longer fits',
      };

    return fits
      ? { verdict: 'compatible', reason: 'still fits where it was used' }
      : { verdict: 'breaking', reason: 'no longer fits where it was used' };
  }

  #typeFinding(before: ts.Symbol, after: ts.Symbol): Finding {
    const [old, next] = [this.#checker.getDeclaredTypeOfSymbol(before), this.#checker.getDeclaredTypeOfSymbol(after)];

    const lost = old.isUnion()
      ? []
      : old.getProperties().filter(({ name }) => !name.startsWith('__@') && next.getProperty(name) === undefined);

    if (lost.length > 0 && !next.isUnion())
      return { verdict: 'breaking', reason: `lost ${lost.map(({ name }) => name).join(', ')}` };

    if (this.#isGeneric(before, old) || this.#isGeneric(after, next))
      return { verdict: 'check', reason: 'generic: cannot be compared' };

    const [read, written] = [this.#fits(next, old), this.#fits(old, next)];

    if (read && written) return { verdict: 'compatible', reason: 'both versions fit each other' };

    if (read) return { verdict: 'check', reason: 'code that writes one may break' };

    return written
      ? { verdict: 'check', reason: 'code that reads one may break' }
      : { verdict: 'breaking', reason: 'neither version fits the other' };
  }

  findingOf(before: ts.Symbol, after: ts.Symbol): Finding | undefined {
    const had = (flag: ts.SymbolFlags): boolean => (before.flags & flag) !== 0;
    const has = (flag: ts.SymbolFlags): boolean => (after.flags & flag) !== 0;

    if (had(ts.SymbolFlags.Value) && !has(ts.SymbolFlags.Value))
      return { verdict: 'breaking', reason: 'was a value, is only a type' };

    if (had(ts.SymbolFlags.Type) && !has(ts.SymbolFlags.Type))
      return { verdict: 'breaking', reason: 'was a type, is only a value' };

    const [old, next] = [this.#reliedOn(before), this.#reliedOn(after)];

    const moved = [...new Set([...old.keys(), ...next.keys()])]
      .filter((name) => old.get(name) !== next.get(name))
      .sort();

    if (moved.length === 0) return undefined;

    const finding = had(ts.SymbolFlags.Value) ? this.#valueFinding(before, after) : this.#typeFinding(before, after);
    const nominal = [...old.values()].some((text) => /\bunique symbol\b|#private|\bprivate /.test(text));

    if (this.textOf(before) === this.textOf(after)) {
      const verdict = finding.verdict === 'compatible' ? 'compatible' : 'check';

      return { verdict, reason: 'same signature, what it relies on changed', via: moved };
    }

    return finding.verdict === 'breaking' && nominal && !finding.reason.startsWith('lost')
      ? { verdict: 'check', reason: 'relies on a type that only fits itself' }
      : finding;
  }
}

/**
 * Every difference between the public APIs of two versions.
 *
 * @param given - The packages, each with its folder in both versions.
 * @returns The changes, breaking ones first, then by package, entry and name.
 * @throws {Error} When an entry's declarations were not compared: that is never told as "no change".
 *
 * @example
 * compareApis([{ name: '@figatellultimate/core', before: '.tmp/npm/core', after: 'packages/core' }]);
 */
export function compareApis(given: readonly ComparedPackage[]): readonly ApiChange[] {
  const packages = given.map(({ name, before, after }) => ({
    name,
    before: before === undefined ? undefined : named(before),
    after: after === undefined ? undefined : named(after),
  }));

  const known = packages.map((pkg) => ({ ...pkg, old: entriesOf(pkg.before), next: entriesOf(pkg.after) }));

  const roots = known
    .flatMap(({ old, next }) => [...old.values(), ...next.values()])
    .filter((file) => file !== undefined);

  const comparison = new Comparison(ts.createProgram(roots, OPTIONS, hostOf(packages)), packages);
  const changes: ApiChange[] = [];

  for (const { name: pkg, old, next } of known) {
    for (const entry of new Set([...old.keys(), ...next.keys()])) {
      if (!old.has(entry)) changes.push({ pkg, entry, kind: 'added', verdict: 'compatible', reason: 'new entry' });

      if (!next.has(entry)) changes.push({ pkg, entry, kind: 'removed', verdict: 'breaking', reason: 'entry removed' });

      const [oldFile, nextFile] = [old.get(entry), next.get(entry)];

      if (oldFile === undefined || nextFile === undefined) continue;

      const [before, after] = [comparison.exportsOf(oldFile), comparison.exportsOf(nextFile)];

      for (const name of new Set([...before.keys(), ...after.keys()])) {
        const [was, is] = [before.get(name), after.get(name)];

        if (was === undefined && is !== undefined)
          changes.push({
            pkg,
            entry,
            name,
            kind: 'added',
            verdict: 'compatible',
            reason: 'new',
            after: comparison.textOf(is),
          });

        if (was !== undefined && is === undefined)
          changes.push({
            pkg,
            entry,
            name,
            kind: 'removed',
            verdict: 'breaking',
            reason: 'removed',
            before: comparison.textOf(was),
          });

        const finding = was && is && comparison.findingOf(was, is);

        if (finding)
          changes.push({
            pkg,
            entry,
            name,
            kind: 'changed',
            ...finding,
            before: comparison.textOf(was),
            after: comparison.textOf(is),
          });
      }
    }
  }

  const rank = { breaking: 0, check: 1, compatible: 2 } as const;
  const key = ({ pkg, entry, name = '' }: ApiChange): string => `${pkg}\0${entry}\0${name}`;

  return changes.sort((a, b) => rank[a.verdict] - rank[b.verdict] || (key(a) < key(b) ? -1 : 1));
}
