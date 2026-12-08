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
 *       and an object keeps its layout (on one line, or a member per line), so a scaffolded project needs no
 *       formatter to read well.
 *
 * Invariants (`apply.test.ts`): an edit already there is a no-op; each failure is one conflict naming the feature,
 * the file and the place.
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

import { printKey } from '../catalog/code.js';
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
 * Carries out one edit on a parsed module.
 *
 * @param source - The module, changed in place.
 * @param edit - The edit.
 * @param feature - The feature making it, for its conflicts.
 * @returns The conflict that stopped it, or `undefined` once it is done (or was already).
 */
export function applyEdit(source: SourceFile, edit: SourceEdit, feature: string): ApplyConflict | undefined {
  switch (edit.kind) {
    case 'import': {
      return importNames(source, edit.from, edit.names, edit.typeOnly === true, feature, edit.file);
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
      const fragment = `${printKey(edit.key)}: ${edit.value}`;
      const reached = reach(source, edit.root, edit.path, 'object', { feature, file: edit.file, fragment });

      if (!Node.isNode(reached)) return reached;

      if (!Node.isObjectLiteralExpression(reached)) return shape(edit, feature, fragment, 'object');

      const existing = propertyOf(reached, edit.key);

      if (existing === undefined) {
        addMember(reached, `${printKey(edit.key)}: ${edit.value}`);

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
      const reached = reach(source, edit.root, edit.path, 'array', {
        feature,
        file: edit.file,
        fragment: edit.value,
      });

      if (!Node.isNode(reached)) return reached;

      if (Node.isArrayLiteralExpression(reached)) {
        addElement(reached, edit.value);

        return undefined;
      }

      if (spread && Node.isObjectLiteralExpression(reached)) {
        addSpread(reached, edit.value.slice(3));

        return undefined;
      }

      return shape(edit, feature, edit.value, 'array');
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

  let current = rootOf(source, probe.root);

  for (const key of probe.path) {
    if (current === undefined || !Node.isObjectLiteralExpression(current)) return false;

    const property = propertyOf(current, key);

    const initializer = property?.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();

    current = initializer === undefined ? undefined : unwrap(initializer);
  }

  return (
    current !== undefined && Node.isObjectLiteralExpression(current) && propertyOf(current, probe.key) !== undefined
  );
}

/** Adds the names missing from the module's imports, into an import of `from` when there is one. */
function importNames(
  source: SourceFile,
  from: string,
  names: readonly string[],
  typeOnly: boolean,
  feature: string,
  file: string,
): ApplyConflict | undefined {
  const fragment = `import ${typeOnly ? 'type ' : ''}{ ${names.join(', ')} } from '${from}';`;
  const missing: string[] = [];

  for (const name of names) {
    const found = importedFrom(source, name);

    if (found !== undefined && found !== from) {
      return { code: 'import-clash', data: { feature, file, name, from: found }, fragment };
    }

    if (found === undefined) missing.push(name);
  }

  if (missing.length === 0) return undefined;

  const target = source
    .getImportDeclarations()
    .find(
      (declaration) =>
        declaration.getModuleSpecifierValue() === from &&
        declaration.isTypeOnly() === typeOnly &&
        declaration.getNamespaceImport() === undefined,
    );

  if (target === undefined) {
    source.insertImportDeclaration(afterImports(source), {
      moduleSpecifier: from,
      namedImports: missing,
      isTypeOnly: typeOnly,
    });
  } else {
    target.addNamedImports(missing);
  }

  return undefined;
}

/** The module a local name is imported from, if it is imported. */
function importedFrom(source: SourceFile, name: string): string | undefined {
  return source
    .getImportDeclarations()
    .find(
      (declaration) =>
        declaration.getDefaultImport()?.getText() === name ||
        declaration.getNamespaceImport()?.getText() === name ||
        declaration
          .getNamedImports()
          .some((specifier) => (specifier.getAliasNode() ?? specifier.getNameNode()).getText() === name),
    )
    ?.getModuleSpecifierValue();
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
      const created = current.addPropertyAssignment({
        name: printKey(key),
        initializer: index === path.length - 1 && last === 'array' ? '[]' : '{}',
      });

      current = created.getInitializerOrThrow();
    } else {
      const initializer = property.asKind(SyntaxKind.PropertyAssignment)?.getInitializer();

      if (initializer === undefined) return unexpected(where, root, path.slice(0, index + 1), 'object');

      current = unwrap(initializer);
    }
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

  array.addElement(value);
}

function addSpread(object: ObjectLiteralExpression, expression: string): void {
  const present = object
    .getProperties()
    .some(
      (property) =>
        squeeze(property.asKind(SyntaxKind.SpreadAssignment)?.getExpression().getText() ?? '') === squeeze(expression),
    );

  if (!present) addMember(object, `...${expression}`);
}

/**
 * Adds a member to an object, keeping its layout: an object on one line stays on one line while it fits in
 * `WIDTH` columns, and goes to a member per line otherwise; an empty one gets a member per line.
 */
function addMember(object: ObjectLiteralExpression, member: string): void {
  if (object.getText().includes('\n')) {
    object.insertProperty(object.getProperties().length, member);

    return;
  }

  const members = [...object.getProperties().map((property) => property.getText()), member];
  const inline = `{ ${members.join(', ')} }`;
  const line = object.getSourceFile().getFullText().split('\n')[object.getStartLineNumber() - 1] ?? '';

  if (members.length > 1 && line.length - object.getText().length + inline.length <= WIDTH) {
    object.replaceWithText(inline);

    return;
  }

  // ts-morph indents the new lines to the object's own line.
  object.replaceWithText(`{\n${members.map((text) => `  ${text},`).join('\n')}\n}`);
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

/** Code without its whitespace, to compare two writings of one value. */
function squeeze(code: string): string {
  return code.replaceAll(/\s+/g, '');
}
