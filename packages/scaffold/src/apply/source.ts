/**
 * Source edits: a feature's edits and probes carried out on a module's syntax tree, with ts-morph, in memory.
 *
 *     SourceEdit ──> root (export default / const) ──> path of keys ──> object or array ──> no-op, change, conflict
 *
 * Key design decisions:
 *     - The syntax tree, never the text: an edit finds its place whatever the file's layout, and a file a user
 *       rewrote is still edited where it means the same.
 *     - A root is followed through what wraps it: a call's first object argument (`defineConfig({...})`,
 *       `createNextSite(siteCore, {...})`), an arrow function's object body (`(t) => ({...})`), `as`, `satisfies`,
 *       parentheses, and a name (`export default config` goes to `const config`).
 *     - A missing object or array on a path is created; a present one of another shape is a conflict, never
 *       replaced: the user's code is not overwritten.
 *     - New code is inserted through ts-morph with the project's style (two spaces, single quotes, trailing commas),
 *       and an object, an array or an import keeps its layout (on one line while it fits in 120 columns, or a
 *       member per line), so a scaffolded project needs no formatter to read well.
 *
 * Invariants, checked by `apply.test.ts`:
 *     - An edit already there is a no-op.
 *     - Each failure is one conflict naming the feature, the file and the place.
 */
import {
  IndentationText,
  NewLineKind,
  Node,
  Project,
  QuoteKind,
  SyntaxKind,
  type ArrayLiteralExpression,
  type ObjectLiteralElementLike,
  type ObjectLiteralExpression,
  type SourceFile,
} from 'ts-morph';

import { printKey, printValue } from '../catalog/code.js';
import { isTexts, type Texts } from '../catalog/messages.js';
import { describeRoot, type EditRoot, type Probe, type SourceEdit } from '../features/edits.js';

import type { ApplyConflict } from './conflicts.js';

/** The width a line of scaffolded code keeps within, as the project's formatter does. */
const WIDTH = 120;

/**
 * An in-memory ts-morph project with the style of scaffolded code.
 *
 * @returns The project.
 */
export function createSourceProject(): Project {
  return new Project({
    useInMemoryFileSystem: true,
    manipulationSettings: {
      indentationText: IndentationText.TwoSpaces,
      quoteKind: QuoteKind.Single,
      newLineKind: NewLineKind.LineFeed,
      useTrailingCommas: true,
    },
  });
}

/**
 * The code an edit adds, for a person to add it by hand when the edit cannot.
 *
 * @param edit - The edit.
 * @returns Its code, as it would be written.
 */
export function fragmentOf(edit: SourceEdit): string {
  switch (edit.kind) {
    case 'import': {
      return `import ${edit.typeOnly === true ? 'type ' : ''}{ ${edit.names.join(', ')} } from '${edit.from}';`;
    }

    case 'entry': {
      return `${printKey(edit.key)}: ${edit.value}`;
    }

    case 'item': {
      return edit.value;
    }

    case 'statement': {
      return edit.code;
    }
  }
}

/**
 * Carries out one edit on a parsed module.
 *
 * @param source - The module, changed in place.
 * @param edit - The edit.
 * @param feature - The feature making it, for its conflicts.
 * @returns The conflict that stopped it, or `undefined` once it is done (or was already).
 */
export function applyEdit(source: SourceFile, edit: SourceEdit, feature: string): ApplyConflict | undefined {
  const fragment = fragmentOf(edit);

  switch (edit.kind) {
    case 'import': {
      return importNames(source, edit, feature);
    }

    case 'statement': {
      if (!squeeze(source.getFullText()).includes(squeeze(edit.code))) {
        const exported = source.getExportAssignment((assignment) => !assignment.isExportEquals());

        // Inserted with a blank line above it; ts-morph keeps one below it when a statement follows.
        if (exported === undefined) source.addStatements(`\n${edit.code}`);
        else source.insertStatements(exported.getChildIndex(), `\n${edit.code}`);
      }

      return undefined;
    }

    case 'entry': {
      const reached = reach(source, edit.root, edit.path, 'object', { feature, file: edit.file, fragment });

      if (!Node.isNode(reached)) return reached;

      if (!Node.isObjectLiteralExpression(reached)) return shape(edit, feature, fragment, 'object');

      const existing = propertyOf(reached, edit.key);

      if (existing === undefined) {
        addMember(reached, fragment, ['{ ', ' }']);

        return undefined;
      }

      const initializer = existing.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();

      if (initializer !== undefined && squeeze(initializer.getText()) === squeeze(edit.value)) return undefined;

      return {
        code: 'entry-differs',
        data: {
          feature,
          file: edit.file,
          root: describeRoot(edit.root),
          path: edit.path,
          key: edit.key,
          found: existing.getText(),
        },
        fragment,
      };
    }

    case 'item': {
      const spread = edit.value.startsWith('...');

      const reached = reach(source, edit.root, edit.path, 'array', { feature, file: edit.file, fragment });

      if (!Node.isNode(reached)) return reached;

      if (Node.isArrayLiteralExpression(reached)) {
        addElement(reached, edit.value);

        return undefined;
      }

      if (spread && Node.isObjectLiteralExpression(reached)) {
        addSpread(reached, edit.value.slice(3));

        return undefined;
      }

      return shape(edit, feature, fragment, 'array');
    }
  }
}

/**
 * Whether a parsed module shows a probe's sign. A file probe is answered by the caller, which knows the folder.
 *
 * @param source - The module.
 * @param probe - A key or import probe.
 * @returns Whether the sign is there.
 */
export function probeHolds(source: SourceFile, probe: Exclude<Probe, { kind: 'file' }>): boolean {
  if (probe.kind === 'import') return importedFrom(source, probe.name) !== undefined;

  const object = objectAt(source, probe.root, probe.path);

  return object !== undefined && propertyOf(object, probe.key) !== undefined;
}

/**
 * The keys of an object and the string values among them, read where an edit would reach it, without changing it.
 *
 * @param source - The parsed module.
 * @param root - Where the path starts.
 * @param path - The keys leading to the object.
 * @returns Each key with its string value (`undefined` for any other value), or `undefined` when there is no object.
 */
export function readObject(
  source: SourceFile,
  root: EditRoot,
  path: readonly string[],
): ReadonlyMap<string, string | undefined> | undefined {
  const object = objectAt(source, root, path);

  if (object === undefined) return undefined;

  return new Map(
    object.getProperties().flatMap((property): [string, string | undefined][] => {
      const assignment = property.asKind(SyntaxKind.PropertyAssignment);
      const name = assignment?.getNameNode();

      if (assignment === undefined || name === undefined) return [];

      const key = name.asKind(SyntaxKind.StringLiteral)?.getLiteralValue() ?? name.getText();
      const initializer = assignment.getInitializer();

      const text =
        initializer?.asKind(SyntaxKind.StringLiteral)?.getLiteralValue() ??
        initializer?.asKind(SyntaxKind.NoSubstitutionTemplateLiteral)?.getLiteralValue();

      return [[key, text]];
    }),
  );
}

/**
 * Rewrites the strings of an object found at a root with other texts, where both have them: a key the texts lack,
 * or whose value is not a string in the module, is left as it is.
 *
 * @param source - The parsed module, changed in place.
 * @param root - The object's root.
 * @param texts - The new texts, nested as the object.
 */
export function rewriteStrings(source: SourceFile, root: EditRoot, texts: Texts): void {
  const object = objectAt(source, root, []);

  if (object !== undefined) rewriteIn(object, texts);
}

function rewriteIn(object: ObjectLiteralExpression, texts: Texts): void {
  for (const [key, text] of Object.entries(texts)) {
    const initializer = propertyOf(object, key)?.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();
    const nested = initializer?.asKind(SyntaxKind.ObjectLiteralExpression);
    const literal = initializer?.asKind(SyntaxKind.StringLiteral);

    if (typeof text === 'string') literal?.replaceWithText(printValue(text));
    else if (nested !== undefined && isTexts(text)) rewriteIn(nested, text);
  }
}

/** The object at the end of a path, followed without creating anything. */
function objectAt(source: SourceFile, root: EditRoot, path: readonly string[]): ObjectLiteralExpression | undefined {
  let current = rootOf(source, root);

  for (const key of path) {
    const object = current?.asKind(SyntaxKind.ObjectLiteralExpression);

    const initializer =
      object === undefined
        ? undefined
        : propertyOf(object, key)?.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();

    current = initializer === undefined ? undefined : unwrap(initializer);
  }

  return current?.asKind(SyntaxKind.ObjectLiteralExpression);
}

/** Adds the names missing from the module's imports, into an import of `from` when there is one. */
function importNames(
  source: SourceFile,
  edit: Extract<SourceEdit, { kind: 'import' }>,
  feature: string,
): ApplyConflict | undefined {
  const { file, from, names, typeOnly = false } = edit;
  const fragment = fragmentOf(edit);
  const missing: string[] = [];

  for (const name of names) {
    const binding = bindingOf(source, name);

    if (binding !== undefined && binding.from !== from) {
      return { code: 'import-clash', data: { feature, file, name, from: binding.from }, fragment };
    }

    if (binding === undefined) {
      missing.push(name);
      continue;
    }

    if (typeOnly || !binding.typeOnly) continue;

    // A runtime import is requested while the same module already imports `name` as type-only: promote it in place
    // so TypeScript never sees a duplicate identifier (TS2300).
    if (binding.specifier === undefined) {
      return { code: 'import-clash', data: { feature, file, name, from: binding.from }, fragment };
    }

    if (binding.declaration.isTypeOnly()) {
      const remaining = binding.declaration.getNamedImports().filter((specifier) => specifier !== binding.specifier);

      if (remaining.length === 0 && binding.declaration.getDefaultImport() === undefined) {
        binding.declaration.setIsTypeOnly(false);
      } else {
        binding.specifier.remove();
        missing.push(name);
      }
    } else {
      binding.specifier.setIsTypeOnly(false);
    }
  }

  if (missing.length === 0) return undefined;

  const target = source
    .getImportDeclarations()
    .find(
      (declaration) =>
        declaration.getModuleSpecifierValue() === from &&
        declaration.isTypeOnly() === typeOnly &&
        declaration.getNamespaceImport() === undefined &&
        (!typeOnly || declaration.getDefaultImport() === undefined),
    );

  const declaration =
    target ??
    source.insertImportDeclaration(afterImports(source), {
      moduleSpecifier: from,
      namedImports: missing,
      isTypeOnly: typeOnly,
    });

  const all =
    target === undefined
      ? [...missing]
      : [...declaration.getNamedImports().map((specifier) => specifier.getText()), ...missing];

  const defaultImport = declaration.getDefaultImport()?.getText();
  const namespaced = `${defaultImport === undefined ? '' : `${defaultImport}, `}{ ${all.join(', ')} }`;
  const inline = `import ${typeOnly ? 'type ' : ''}${namespaced} from '${from}';`;

  // A name per line past the width, as the project's formatter writes it.
  declaration.replaceWithText(
    inline.length <= WIDTH
      ? inline
      : `import ${typeOnly ? 'type ' : ''}${defaultImport === undefined ? '' : `${defaultImport}, `}{\n${all.map((name) => `  ${name},`).join('\n')}\n} from '${from}';`,
  );

  return undefined;
}

interface ImportBinding {
  readonly from: string;
  readonly typeOnly: boolean;
  readonly declaration: ReturnType<SourceFile['getImportDeclarations']>[number];
  readonly specifier?: ReturnType<ReturnType<SourceFile['getImportDeclarations']>[number]['getNamedImports']>[number];
}

function bindingOf(source: SourceFile, name: string): ImportBinding | undefined {
  for (const declaration of source.getImportDeclarations()) {
    const from = declaration.getModuleSpecifierValue();

    if (declaration.getDefaultImport()?.getText() === name || declaration.getNamespaceImport()?.getText() === name) {
      return { from, typeOnly: declaration.isTypeOnly(), declaration };
    }

    const specifier = declaration
      .getNamedImports()
      .find((entry) => (entry.getAliasNode() ?? entry.getNameNode()).getText() === name);

    if (specifier !== undefined) {
      return { from, typeOnly: declaration.isTypeOnly() || specifier.isTypeOnly(), declaration, specifier };
    }
  }

  return undefined;
}

/** The module a local name is imported from, if an import compatible with its use provides it. */
function importedFrom(source: SourceFile, name: string, typeOnly?: boolean): string | undefined {
  const binding = bindingOf(source, name);

  if (binding === undefined) return undefined;

  return typeOnly === true || !binding.typeOnly ? binding.from : undefined;
}

/** The object or array at the end of a path, created when missing, or the conflict met on the way. */
function reach(
  source: SourceFile,
  root: EditRoot,
  path: readonly string[],
  last: 'object' | 'array',
  where: { readonly feature: string; readonly file: string; readonly fragment: string },
): Node | ApplyConflict {
  const start = rootOf(source, root);

  if (start === undefined) {
    return {
      code: 'missing-root',
      data: { feature: where.feature, file: where.file, root: describeRoot(root) },
      fragment: where.fragment,
    };
  }

  let current: Node = start;

  for (const [index, key] of path.entries()) {
    if (!Node.isObjectLiteralExpression(current)) {
      return unexpected(where, root, path.slice(0, index), 'object');
    }

    const property = propertyOf(current, key);

    if (property === undefined) {
      const empty = index === path.length - 1 && last === 'array' ? '[]' : '{}';

      addMember(current, `${printKey(key)}: ${empty}`, ['{ ', ' }']);

      // Adding a member may rewrite the object and those holding it: the path is followed again, now present.
      return reach(source, root, path, last, where);
    }

    const initializer = property.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();

    if (initializer === undefined) return unexpected(where, root, path.slice(0, index + 1), 'object');

    current = unwrap(initializer);
  }

  return current;
}

/** The object a root names, seen through calls, `as`, `satisfies`, parentheses and names. */
function rootOf(source: SourceFile, root: EditRoot): Node | undefined {
  const expression =
    root.kind === 'default-export'
      ? source.getExportAssignment((assignment) => !assignment.isExportEquals())?.getExpression()
      : source.getVariableDeclaration(root.name)?.getInitializer();

  if (expression === undefined) return undefined;

  const unwrapped = unwrap(expression);

  if (Node.isIdentifier(unwrapped)) {
    const initializer = source.getVariableDeclaration(unwrapped.getText())?.getInitializer();

    return initializer === undefined ? undefined : unwrap(initializer);
  }

  return unwrapped;
}

function unwrap(node: Node): Node {
  const call = node.asKind(SyntaxKind.CallExpression);

  const inner =
    node.asKind(SyntaxKind.AsExpression)?.getExpression() ??
    node.asKind(SyntaxKind.SatisfiesExpression)?.getExpression() ??
    node.asKind(SyntaxKind.ParenthesizedExpression)?.getExpression() ??
    node.asKind(SyntaxKind.ArrowFunction)?.getBody().asKind(SyntaxKind.ParenthesizedExpression)?.getExpression() ??
    (call === undefined ? undefined : firstObjectArgument(call.getArguments()));

  return inner === undefined ? node : unwrap(inner);
}

/** A call's first argument that is an object once unwrapped (`createNextSite(siteCore, {...})`), else its first. */
function firstObjectArgument(argumentsOf: readonly Node[]): Node | undefined {
  return argumentsOf.find((argument) => unwrap(argument).isKind(SyntaxKind.ObjectLiteralExpression)) ?? argumentsOf[0];
}

/** The property of an object with a key, written as a name or a string, assigned or shorthand. */
function propertyOf(object: ObjectLiteralExpression, key: string): ObjectLiteralElementLike | undefined {
  return object.getProperties().find((property) => {
    const shorthand = property.asKind(SyntaxKind.ShorthandPropertyAssignment);

    if (shorthand !== undefined) return shorthand.getName() === key;

    const name = property.asKind(SyntaxKind.PropertyAssignment)?.getNameNode();
    const literal = name?.asKind(SyntaxKind.StringLiteral);

    return literal === undefined ? name?.getText() === key : literal.getLiteralValue() === key;
  });
}

function addElement(array: ArrayLiteralExpression, value: string): void {
  if (array.getElements().some((element) => squeeze(element.getText()) === squeeze(value))) return;

  addMember(array, value, ['[', ']']);
}

function addSpread(object: ObjectLiteralExpression, expression: string): void {
  const present = object
    .getProperties()
    .some(
      (property) =>
        squeeze(property.asKind(SyntaxKind.SpreadAssignment)?.getExpression().getText() ?? '') === squeeze(expression),
    );

  if (!present) addMember(object, `...${expression}`, ['{ ', ' }']);
}

/**
 * Adds a member to an object or an element to an array, keeping its layout: one on a single line stays on it while it
 * fits in `WIDTH` columns, and goes to a member per line otherwise; an empty object gets a member per line.
 */
function addMember(
  literal: ObjectLiteralExpression | ArrayLiteralExpression,
  member: string,
  [open, close]: readonly [string, string],
): void {
  const array = literal.asKind(SyntaxKind.ArrayLiteralExpression);
  const object = literal.asKind(SyntaxKind.ObjectLiteralExpression);
  const existing = object?.getProperties() ?? array?.getElements() ?? [];

  if (literal.getText().includes('\n')) {
    object?.insertProperty(existing.length, member);
    array?.addElement(member);

    return;
  }

  const members = [...existing.map((node) => node.getText()), member];
  const inline = `${open}${members.join(', ')}${close}`;
  const line = literal.getSourceFile().getFullText().split('\n')[literal.getStartLineNumber() - 1] ?? '';

  if ((array !== undefined || members.length > 1) && line.length - literal.getText().length + inline.length <= WIDTH) {
    literal.replaceWithText(inline);

    return;
  }

  spread(literal, members, [open.trim(), close.trim()]);
}

/**
 * Writes a literal a member per line, then its enclosing object or array the same way when it held the literal on
 * one line: a member per line inside an object on one line would read as neither layout.
 */
function spread(literal: Node, members: readonly string[], [open, close]: readonly [string, string]): void {
  const line = literal.getStartLineNumber();

  const enclosing = literal.getFirstAncestor(
    (node) => node.isKind(SyntaxKind.ObjectLiteralExpression) || node.isKind(SyntaxKind.ArrayLiteralExpression),
  );

  const flat = enclosing?.getStartLineNumber() === line && enclosing.getEndLineNumber() === line;

  // ts-morph indents the new lines to the literal's own line.
  const written = literal.replaceWithText(
    `${open}\n${members.map((text) => `  ${indented(text)},`).join('\n')}\n${close}`,
  );

  if (!flat) return;

  const outer = written.getFirstAncestor(
    (node) => node.isKind(SyntaxKind.ObjectLiteralExpression) || node.isKind(SyntaxKind.ArrayLiteralExpression),
  );

  const object = outer?.asKind(SyntaxKind.ObjectLiteralExpression);
  const array = outer?.asKind(SyntaxKind.ArrayLiteralExpression);
  const inner = (object?.getProperties() ?? array?.getElements() ?? []).map((node) => node.getText());

  if (outer !== undefined) spread(outer, inner, object === undefined ? ['[', ']'] : ['{', '}']);
}

/** A member's text with its own further lines one level deeper, for a literal written a member per line. */
function indented(text: string): string {
  return text.replaceAll('\n', '\n  ');
}

/** The index of the first statement after the imports. */
function afterImports(source: SourceFile): number {
  const imports = source.getImportDeclarations();
  const last = imports.at(-1);

  return last === undefined ? 0 : last.getChildIndex() + 1;
}

function shape(
  edit: Extract<SourceEdit, { kind: 'entry' | 'item' }>,
  feature: string,
  fragment: string,
  expected: 'object' | 'array',
): ApplyConflict {
  return unexpected({ feature, file: edit.file, fragment }, edit.root, edit.path, expected);
}

function unexpected(
  where: { readonly feature: string; readonly file: string; readonly fragment: string },
  root: EditRoot,
  path: readonly string[],
  expected: 'object' | 'array',
): ApplyConflict {
  return {
    code: 'unexpected-shape',
    data: { feature: where.feature, file: where.file, root: describeRoot(root), path, expected },
    fragment: where.fragment,
  };
}

/** Code without its non-literal whitespace, to compare two writings of one value without collapsing spaces in strings. */
function squeeze(code: string): string {
  let out = '';
  let quote: string | undefined;

  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i] ?? '';

    if (quote !== undefined) {
      out += ch;

      if (ch === '\\' && i + 1 < code.length) {
        i += 1;
        out += code[i] ?? '';
      } else if (ch === quote) {
        quote = undefined;
      }

      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      out += ch;
    } else if (!/\s/.test(ch)) {
      out += ch;
    }
  }

  return out;
}
