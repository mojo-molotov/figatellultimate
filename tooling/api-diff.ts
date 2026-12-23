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
 *     - The compiler accepts more than users do: a function with a parameter less, an object without an option, a
 *       method that takes less, a property made read-only, a lost index signature, an `any` anywhere. Both types are
 *       therefore also walked side by side, and what is lost, narrowed or unreadable on the way is told. Rejected: a
 *       rule per case, as each one hid the next.
 *
 * Invariants, checked by `__tests__/api-diff.test.ts`:
 *     - An unchanged API gives no change, whatever its comments and the order of its exports.
 *     - A break in a declaration that no entry exports is told by the exports that rely on it.
 *     - A change is compatible only when the compiler accepted it and the walk found nothing lost nor unreadable.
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

/** What a user would notice of a change, and where: `(options).size`. */
interface Note {
  readonly kind: 'lost' | 'narrowed' | 'unknown';
  readonly text: string;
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

const RANK = { breaking: 0, check: 1, compatible: 2 } as const;

/** How far a type is followed: one that builds a new type of itself at each step has no end. */
const MAX_DEPTH = 12;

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

/** A text without the numbers the bundler gives to homonyms (`Box$1`), what is written between quotes kept. */
const unnumbered = (text: string): string =>
  text.replace(
    /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)|\$\d+\b/g,
    (_, quoted: string | undefined) => quoted ?? '',
  );

/** Whether a type is given arguments: `Promise<A>`, `A[]`, a tuple. */
const isReference = (type: ts.Type): type is ts.TypeReference =>
  type.flags === ts.TypeFlags.Object && 'target' in type && 'typeArguments' in type;

/** Where a declaration is written: a file, a namespace's block, or the declaration it is a member of. */
const holderOf = (node: ts.Node): ts.Node => (ts.isVariableDeclaration(node) ? node.parent.parent.parent : node.parent);

/** The name of a declaration with the namespaces that hold it (`ns.Box`); none for a member, told by its holder. */
function nameOf(node: ts.Node, name: string): string | undefined {
  const holder = holderOf(node);

  if (ts.isSourceFile(holder)) return unnumbered(name);

  if (!ts.isModuleBlock(holder)) return undefined;

  const outer = nameOf(holder.parent, holder.parent.name.text);

  return outer === undefined ? undefined : `${outer}.${unnumbered(name)}`;
}

/** Whether a property cannot be written: by its own modifier, that of the type mapping it, or a setter it lacks. */
function isReadonly(property: ts.Symbol, holder: ts.Type): boolean {
  const mapped = (holder.getSymbol()?.declarations ?? []).find((node) => ts.isMappedTypeNode(node));

  if (mapped?.readonlyToken !== undefined) return mapped.readonlyToken.kind !== ts.SyntaxKind.MinusToken;

  const nodes = property.declarations ?? [];

  return (
    nodes.some(
      (node) =>
        (ts.isPropertySignature(node) || ts.isPropertyDeclaration(node)) &&
        (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Readonly) !== 0,
    ) ||
    (nodes.some((node) => ts.isGetAccessorDeclaration(node)) &&
      !nodes.some((node) => ts.isSetAccessorDeclaration(node)))
  );
}

/** How many arguments a call must give: up to the last parameter that is not optional. */
const requiredOf = ({ parameters }: ts.Signature): number =>
  parameters.reduce((count, { valueDeclaration: node }, index) => {
    const isOptional =
      node !== undefined &&
      ts.isParameter(node) &&
      (node.questionToken !== undefined || node.initializer !== undefined || node.dotDotDotToken !== undefined);

    return isOptional ? count : index + 1;
  }, 0);

const isRest = ({ valueDeclaration: node }: ts.Symbol): boolean =>
  node !== undefined && ts.isParameter(node) && node.dotDotDotToken !== undefined;

/** Whether users see a member: neither private, nor named by the compiler (`#private`, a symbol). */
const isPublic = ({ name, declarations = [] }: ts.Symbol): boolean =>
  !/^__[@#]/.test(name) &&
  !declarations.some((node) => ts.isClassElement(node) && ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Private);

const told = (notes: readonly Note[], kind: Note['kind']): string =>
  [...new Set(notes.filter((note) => note.kind === kind).map(({ text }) => text))].join(', ');

function fieldOf(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;
}

/** The entries of a manifest, each with its declarations when it has some; throws when one it declares is absent. */
function entriesOf(dir: string | undefined): Map<string, string | undefined> {
  const manifest: unknown = dir === undefined ? {} : JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const exports = fieldOf(manifest, 'exports');
  const entries = new Map<string, string | undefined>();

  if (dir === undefined || typeof exports !== 'object' || exports === null) return entries;

  for (const entry of Object.keys(exports)) {
    const types = fieldOf(fieldOf(exports, entry), 'types');
    const file = typeof types === 'string' ? named(join(dir, types)) : undefined;

    if (entry === './package.json') continue;

    if (file !== undefined && !existsSync(file)) throw new Error(`${file}: does not exist, so nothing was compared`);

    entries.set(entry, file);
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

    const found = new Map<string, ts.Symbol>();

    // What a namespace holds is an export too, `ns.name`: a module's own name says nothing of a change inside.
    const add = (holder: ts.Symbol, prefix: string, holders: readonly ts.Symbol[]): void => {
      for (const symbol of this.#checker.getExportsOfModule(holder)) {
        const target = symbol.flags & ts.SymbolFlags.Alias ? this.#checker.getAliasedSymbol(symbol) : symbol;
        const nodes = target.declarations ?? [];
        const isOurs = nodes.some((node) => this.#files.has(node.getSourceFile().fileName));
        const isModule = nodes.some((node) => ts.isSourceFile(node));

        if (!isOurs || !isModule) found.set(`${prefix}${symbol.name}`, target);

        if (isOurs && target.flags & ts.SymbolFlags.Module && !holders.includes(target))
          add(target, `${prefix}${symbol.name}.`, [...holders, target]);
      }
    };

    if (module !== undefined) add(module, '', [module]);

    return found;
  }

  /** The text of a declaration, without comments nor what the bundler adds: `export`, `declare`, numbered homonyms. */
  #print(node: ts.Node): string {
    return unnumbered(this.#printer.printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())).replace(
      /^(?:export |declare )+/gm,
      '',
    );
  }

  /** Every declaration of the packages an export relies on, itself included, by name, and the imports not found. */
  #reliedOn(symbol: ts.Symbol): { readonly texts: ReadonlyMap<string, string>; readonly unread: ReadonlySet<string> } {
    const unread = new Set<string>();
    const seen = new Set<ts.Symbol>();
    const texts = new Map<string, string[]>();

    const visit = (found: ts.Symbol | undefined): void => {
      const target = found && found.flags & ts.SymbolFlags.Alias ? this.#checker.getAliasedSymbol(found) : found;

      if (target === undefined || seen.has(target)) return;

      seen.add(target);

      if (target !== found && target.declarations === undefined && found !== undefined) unread.add(found.name);

      for (const node of target.declarations ?? []) {
        if (!this.#files.has(node.getSourceFile().fileName) || ts.isSourceFile(node)) continue;

        const name = nameOf(node, target.name);

        if (name !== undefined) texts.set(name, [...(texts.get(name) ?? []), this.#print(node)]);

        const walk = (child: ts.Node): void => {
          if (ts.isIdentifier(child)) visit(this.#checker.getSymbolAtLocation(child));

          ts.forEachChild(child, walk);
        };

        walk(node);
      }
    };

    visit(symbol);

    return { texts: new Map([...texts].map(([name, list]) => [name, list.sort().join('\n')])), unread };
  }

  /** The export as a reader knows it: a value's type, a type's declaration. */
  textOf(symbol: ts.Symbol): string {
    const text =
      symbol.flags & ts.SymbolFlags.Value
        ? this.#checker.typeToString(this.#checker.getTypeOfSymbol(symbol), undefined, FORMAT)
        : (symbol.declarations ?? []).map((node) => this.#print(node)).join('\n');

    return unnumbered(text);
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

  /** Whether a type is a tuple, or an interface or a class of a dependency: one copy serves both versions. */
  #isOutside(type: ts.Type): boolean {
    const symbol = type.getSymbol();

    if (this.#checker.isTupleType(type)) return true;

    return (
      symbol !== undefined &&
      (symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.Class)) !== 0 &&
      !(symbol.declarations ?? []).some((node) => this.#files.has(node.getSourceFile().fileName))
    );
  }

  /**
   * What the compiler lets pass although a user would notice: it accepts a function with fewer parameters, an object
   * without an optional property, a method that takes less, and `any` anywhere.
   */
  #notesOn(before: ts.Type, after: ts.Type): readonly Note[] {
    const notes: Note[] = [];
    // By direction too: a type both taken and given back is not judged the same way in both places.
    const [given, taken] = [new Map<ts.Type, Set<ts.Type>>(), new Map<ts.Type, Set<ts.Type>>()];
    const isAny = (type: ts.Type): boolean => (type.flags & ts.TypeFlags.Any) !== 0;

    /** `given`: the user receives it; otherwise the user writes it, as a callback's own parameters are received. */
    const compare = (old: ts.Type, next: ts.Type, path: string, isGiven: boolean, depth: number): void => {
      const seen = isGiven ? given : taken;

      if (old === next || seen.get(old)?.has(next)) return;

      seen.set(old, (seen.get(old) ?? new Set()).add(next));

      if (isAny(old) !== isAny(next)) notes.push({ kind: 'unknown', text: `${path || 'it'} is any` });

      if (isAny(old) || isAny(next)) return;

      if (depth > MAX_DEPTH) {
        notes.push({ kind: 'unknown', text: `${path} is too deep` });

        return;
      }

      // Literals, `null` and `undefined` are the compiler's to judge: it hides nothing about them.
      const objectsOf = (type: ts.Type): ts.Type[] =>
        (type.isUnion() ? type.types : [type]).filter(
          ({ flags }) => (flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) !== 0,
        );

      const [olds, nexts] = [objectsOf(old), objectsOf(next)];
      const [only, same] = [olds[0], nexts[0]];

      if (olds.length === 1 && nexts.length === 1 && only && same) {
        compareObjects(only, same, path, isGiven, depth);

        return;
      }

      const left = nexts.map((type) => ({ type, text: this.#written(type) }));
      let unpaired = 0;

      for (const type of olds) {
        const at = left.findIndex(({ text }) => text === this.#written(type));
        const [pair] = at === -1 ? [] : left.splice(at, 1);

        if (pair === undefined) unpaired += 1;
        else compareObjects(type, pair.type, path, isGiven, depth);
      }

      if (unpaired > 0 && left.length > 0)
        notes.push({ kind: 'unknown', text: `${path || 'it'} is a union whose members changed` });
    };

    const compareObjects = (old: ts.Type, next: ts.Type, path: string, isGiven: boolean, depth: number): void => {
      if (old === next) return;

      // Only what a dependency's type is given can differ (`Promise<A>`, `A[]`); two different ones, the compiler says.
      if (this.#isOutside(old) || this.#isOutside(next)) {
        if (old.getSymbol() !== next.getSymbol() || !isReference(old) || !isReference(next)) return;

        const has = this.#checker.getTypeArguments(next);

        for (const [index, argument] of this.#checker.getTypeArguments(old).entries())
          compare(argument, has[index] ?? argument, path, isGiven, depth + 1);

        return;
      }

      for (const property of old.getProperties().filter(isPublic)) {
        const found = next.getProperty(property.name);
        const name = path === '' ? property.name : `${path}.${property.name}`;

        if (found === undefined) {
          notes.push({ kind: 'lost', text: name });
          continue;
        }

        if (property.name === 'prototype') continue;

        if (isGiven && !isReadonly(property, old) && isReadonly(found, next))
          notes.push({ kind: 'unknown', text: `${name} can no longer be written` });

        compare(
          this.#checker.getTypeOfSymbol(property),
          this.#checker.getTypeOfSymbol(found),
          name,
          isGiven,
          depth + 1,
        );
      }

      // `{ [key: string]: T }`: the compiler lets a type without it stand in for one that has it.
      for (const { keyType, type } of this.#checker.getIndexInfosOfType(old)) {
        const key = this.#written(keyType);
        const found = this.#checker.getIndexInfosOfType(next).find((info) => this.#written(info.keyType) === key);
        const name = `${path}[${key}]`;

        if (found === undefined) notes.push({ kind: 'lost', text: name });
        else compare(type, found.type, name, isGiven, depth + 1);
      }

      for (const [had, has, isConstructor] of [
        [old.getCallSignatures(), next.getCallSignatures(), false],
        [old.getConstructSignatures(), next.getConstructSignatures(), true],
      ] as const) {
        if (had.length !== has.length) {
          notes.push({ kind: 'unknown', text: `${path || 'it'} has other signatures` });
          continue;
        }

        for (const [index, signature] of had.entries()) {
          const other = has[index];

          if (other !== undefined) compareSignatures(signature, other, path, isGiven, isConstructor, depth);
        }
      }
    };

    const compareSignatures = (
      old: ts.Signature,
      next: ts.Signature,
      path: string,
      isGiven: boolean,
      isConstructor: boolean,
      depth: number,
    ): void => {
      const takesMore = next.parameters.some(isRest);
      const [had, has] = [requiredOf(old), requiredOf(next)];

      if (isGiven && has > had)
        notes.push({
          kind: 'narrowed',
          text: `${path}(${next.parameters[has - 1]?.name ?? ''}), which must now be given`,
        });

      for (const [index, parameter] of old.parameters.entries()) {
        const found = next.parameters[index];
        const name = `${path}(${parameter.name})`;

        if (found === undefined) {
          if (!takesMore) notes.push({ kind: 'lost', text: name });

          continue;
        }

        if (isRest(parameter) !== isRest(found)) continue;

        const [had, has] = [this.#checker.getTypeOfSymbol(parameter), this.#checker.getTypeOfSymbol(found)];

        if (isGiven ? !this.#fits(had, has) : !this.#fits(has, had)) notes.push({ kind: 'narrowed', text: name });

        compare(had, has, name, !isGiven, depth + 1);
      }

      // What a constructor gives is the class, compared as a type.
      if (!isConstructor) compare(old.getReturnType(), next.getReturnType(), `${path}()`, isGiven, depth + 1);
    };

    compare(before, after, '', true, 0);

    return notes;
  }

  #written(type: ts.Type): string {
    return unnumbered(this.#checker.typeToString(type, undefined, FORMAT));
  }

  #valueFinding(before: ts.Symbol, after: ts.Symbol): Finding {
    const [old, next] = [this.#checker.getTypeOfSymbol(before), this.#checker.getTypeOfSymbol(after)];

    if ((old.flags | next.flags) & ts.TypeFlags.Any)
      return { verdict: 'check', reason: 'typed any: nothing can be compared' };

    const notes = this.#notesOn(old, next);
    const fits = this.#fits(next, old);

    if (notes.some(({ kind }) => kind === 'lost'))
      return { verdict: 'breaking', reason: `lost ${told(notes, 'lost')}` };

    if (this.#isGeneric(before, old) || this.#isGeneric(after, next))
      return {
        verdict: 'check',
        reason: fits ? 'generic: only its constraints were compared' : 'generic, and no longer fits',
      };

    if (!fits) return { verdict: 'breaking', reason: 'no longer fits where it was used' };

    if (notes.some(({ kind }) => kind === 'narrowed'))
      return { verdict: 'breaking', reason: `accepts less: ${told(notes, 'narrowed')}` };

    return notes.length > 0
      ? { verdict: 'check', reason: `to read by hand: ${told(notes, 'unknown')}` }
      : { verdict: 'compatible', reason: 'still fits where it was used' };
  }

  #typeFinding(before: ts.Symbol, after: ts.Symbol): Finding {
    const [old, next] = [this.#checker.getDeclaredTypeOfSymbol(before), this.#checker.getDeclaredTypeOfSymbol(after)];
    const notes = this.#notesOn(old, next);

    if (notes.some(({ kind }) => kind === 'lost'))
      return { verdict: 'breaking', reason: `lost ${told(notes, 'lost')}` };

    if (this.#isGeneric(before, old) || this.#isGeneric(after, next))
      return { verdict: 'check', reason: 'generic: cannot be compared' };

    const [read, written] = [this.#fits(next, old), this.#fits(old, next)];

    if (!read && !written) return { verdict: 'breaking', reason: 'neither version fits the other' };

    if (!written) return { verdict: 'check', reason: 'code that writes one may break' };

    if (!read) return { verdict: 'check', reason: 'code that reads one may break' };

    if (notes.some(({ kind }) => kind === 'narrowed'))
      return { verdict: 'check', reason: `accepts less: ${told(notes, 'narrowed')}` };

    return notes.length > 0
      ? { verdict: 'check', reason: `to read by hand: ${told(notes, 'unknown')}` }
      : { verdict: 'compatible', reason: 'both versions fit each other' };
  }

  /** The names of an export's own declarations, namespaces included. */
  namesOf(symbol: ts.Symbol): readonly string[] {
    return (symbol.declarations ?? []).flatMap((node) => nameOf(node, symbol.name) ?? []);
  }

  /** `exported`: the names of every declaration an entry exports, each with a finding of its own. */
  findingOf(before: ts.Symbol, after: ts.Symbol, exported: ReadonlySet<string>): Finding | undefined {
    if (before.declarations === undefined || after.declarations === undefined)
      return { verdict: 'check', reason: 'comes from a module that could not be read' };

    const had = (flag: ts.SymbolFlags): boolean => (before.flags & flag) !== 0;
    const has = (flag: ts.SymbolFlags): boolean => (after.flags & flag) !== 0;

    if (had(ts.SymbolFlags.Value) && !has(ts.SymbolFlags.Value))
      return { verdict: 'breaking', reason: 'was a value, is only a type' };

    if (had(ts.SymbolFlags.Type) && !has(ts.SymbolFlags.Type))
      return { verdict: 'breaking', reason: 'was a type, is only a value' };

    const [old, next] = [this.#reliedOn(before), this.#reliedOn(after)];

    const moved = [...new Set([...old.texts.keys(), ...next.texts.keys()])]
      .filter((name) => old.texts.get(name) !== next.texts.get(name))
      .sort();

    // An export of a dependency, which has one copy: another symbol is another export.
    const isOutside = old.texts.size === 0 && next.texts.size === 0 && before !== after;

    if (moved.length === 0 && !isOutside) return undefined;

    const nominal = [...old.texts.values()].some((text) => /\bunique symbol\b|#private|\bprivate /.test(text));

    // A class, an enum, or a type and a value of one name are both: the worse of the two is told.
    const [finding] = [
      ...(had(ts.SymbolFlags.Type) ? [this.#typeFinding(before, after)] : []),
      ...(had(ts.SymbolFlags.Value) ? [this.#valueFinding(before, after)] : []),
    ]
      .map((found): Finding =>
        found.verdict === 'breaking' && nominal && !found.reason.startsWith('lost')
          ? { verdict: 'check', reason: 'relies on a type that only fits itself' }
          : found,
      )
      .sort((a, b) => RANK[a.verdict] - RANK[b.verdict]);

    // A namespace of types alone: what it holds is compared by itself.
    if (finding === undefined) return undefined;

    const isMoved = [before, after].some((symbol) => this.namesOf(symbol).some((name) => moved.includes(name)));
    // What breaks in a declaration nobody can import is told here, or nowhere.
    const isTold = finding.verdict !== 'breaking' || moved.every((name) => exported.has(name));

    if (!isOutside && !isMoved && isTold && this.textOf(before) === this.textOf(after)) {
      const verdict = finding.verdict === 'compatible' ? 'compatible' : 'check';

      return { verdict, reason: 'same signature, what it relies on changed', via: moved };
    }

    const unread = [...new Set([...old.unread, ...next.unread])].sort();

    return finding.verdict === 'compatible' && unread.length > 0
      ? { verdict: 'check', reason: `relies on what could not be read: ${unread.join(', ')}` }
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

  const exported = new Set(
    roots.flatMap((file) => [...comparison.exportsOf(file).values()].flatMap((symbol) => comparison.namesOf(symbol))),
  );

  for (const { name: pkg, old, next } of known) {
    for (const entry of new Set([...old.keys(), ...next.keys()])) {
      if (!old.has(entry)) changes.push({ pkg, entry, kind: 'added', verdict: 'compatible', reason: 'new entry' });

      if (!next.has(entry)) changes.push({ pkg, entry, kind: 'removed', verdict: 'breaking', reason: 'entry removed' });

      const [oldFile, nextFile] = [old.get(entry), next.get(entry)];

      if (old.has(entry) && next.has(entry) && (oldFile === undefined) !== (nextFile === undefined))
        changes.push({
          pkg,
          entry,
          kind: 'changed',
          ...(nextFile === undefined
            ? { verdict: 'breaking', reason: 'lost its types' }
            : { verdict: 'compatible', reason: 'has types now' }),
        });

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

        const finding = was && is && comparison.findingOf(was, is, exported);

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

  const key = ({ pkg, entry, name = '' }: ApiChange): string => `${pkg}\0${entry}\0${name}`;

  return changes.sort((a, b) => RANK[a.verdict] - RANK[b.verdict] || (key(a) < key(b) ? -1 : 1));
}
