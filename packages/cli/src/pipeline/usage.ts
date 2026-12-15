/**
 * Which message keys an app's code uses, read from its types, and which ones its schema keeps on purpose: what
 * `findUnusedMessages` (`@figatellultimate/messages`) compares the reference with.
 *
 *     the app's tsconfig.json ──> a program ──> every literal or template where message keys are expected
 *                                           └─> every call argument narrower than the keys its parameter takes
 *                                                 ├─ the namespace: the prefix that makes the accepted ones keys
 *                                                 └─ the keys named: the literal's, or the argument's, type
 *     the schema ──> each property under a `// figatellultimate-keep: <why>` comment ──> a kept key or group
 *
 * Key design decisions:
 *     - A key enters a program where it is written: a literal or a template (`ui.sort.${sort}`, a union of keys) in
 *       a place typed as message keys (an argument, a property, an array element, a return value). The type of that
 *       place says it is a key, the type of the literal which keys.
 *     - A call argument counts too when its type is narrower than what the parameter takes: a constant, a variable
 *       typed by a few keys (`(key: 'ui.a' | 'ui.b') => t(key)`). Rejected: counting every argument's type, which
 *       marked every key used, since generated data (a folder's label, a crumb's) is typed as any key: such a value
 *       says nothing, its keys are counted where they are written (here, by the content: never the app's).
 *     - Any typed place counts, not only the translators of one library: use-intl's `t`, `t.rich`, a scoped
 *       translator, an app's own helper such as `compiled(locale, key)`. A factory's `RequiredMessages` declaration
 *       also marks its static keys, aliases included, without reading package files as app code.
 *     - A scoped translator's namespace is read from its own signature, which has the scope applied: the accepted keys
 *       are relative, and the one prefix making them keys is the namespace (`search('found')` under `ui.search` uses
 *       `ui.search.found`). Two prefixes possible: both count.
 *     - Markers live in the schema, the one place the app's keys are written; a reason is required.
 *
 * Invariants, checked by `__tests__/unused-e2e.test.ts`:
 *     - A literal, a template, a scope and a typed variable all reach their keys.
 *     - A marker keeps its group only with a reason, and only messages nothing reaches are warned.
 *
 * Limitations: an app that does not compile may hide uses (an unresolved call has no types); a key written where
 * nothing types it as a key (a plain `string` constant, later cast) is not seen, and is reported.
 */
import { existsSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Node, Project, ts } from 'ts-morph';

/** What the app's code uses, and what its schema keeps. */
export interface KeyUsage {
  readonly used: ReadonlySet<string>;
  /** Keys or groups kept by a marker, as dot paths. */
  readonly kept: readonly string[];
  /** Every file the app's program read (its code, the generated declarations, the libraries'): what the result says. */
  readonly read: readonly string[];
}

/** What the scan reads besides the app: the keys it looks for, the folders it skips, the schemas with markers. */
export interface KeyUsageInput {
  readonly directory: string;
  readonly keys: readonly string[];
  readonly skip: readonly string[];
  readonly markers: readonly string[];
}

/** This module's own file: another version of the scan reads the same app otherwise. */
export const SCANNER: string = fileURLToPath(import.meta.url);

const KEEP = /figatellultimate-keep:\s*\S/;

/** The string literals a type is made of, or `undefined` when it is anything else. */
function literalsOf(type: ts.Type, checker: ts.TypeChecker): string[] | undefined {
  const constraint = type.isTypeParameter() ? checker.getBaseConstraintOfType(type) : type;

  if (constraint === undefined) return undefined;

  const members = constraint.isUnion() ? constraint.types : [constraint];
  const values = members.flatMap((member) => (member.isStringLiteral() ? [member.value] : []));

  return values.length > 0 && values.length === members.length ? values : undefined;
}

/** Each call signature's accepted first-parameter literal keys, separately so broad overloads never mask narrow ones. */
function callableSignatureKeysOf(type: ts.Type, checker: ts.TypeChecker): readonly (readonly string[])[] {
  const signatures = type.getCallSignatures();

  if (signatures.length === 0) return [];

  const groups: (readonly string[])[] = [];

  for (const signature of signatures) {
    const first = signature.parameters[0];

    if (first === undefined) continue;

    const literals = literalsOf(checker.getTypeOfSymbol(first), checker);

    if (literals !== undefined) groups.push(literals);
  }

  return groups;
}

/** The union of literal keys a callable type accepts across all of its call signatures. */
function callableKeysOf(type: ts.Type, checker: ts.TypeChecker): string[] | undefined {
  const collected = callableSignatureKeysOf(type, checker).flat();

  return collected.length > 0 ? [...new Set(collected)] : undefined;
}

const isTypeReference = (node: ts.Node): node is ts.TypeReferenceNode => node.kind === ts.SyntaxKind.TypeReference;

const isTypeAliasDeclaration = (node: ts.Node): node is ts.TypeAliasDeclaration =>
  node.kind === ts.SyntaxKind.TypeAliasDeclaration;

const isParameterDeclaration = (node: ts.Node): node is ts.ParameterDeclaration =>
  node.kind === ts.SyntaxKind.Parameter;

/** Literal keys named by `RequiredMessages<T, Needed>` in a parameter's type, including through its aliases. */
function requiredKeysOfTypeNode(
  typeNode: ts.Node,
  checker: ts.TypeChecker,
  seen = new Set<ts.Symbol>(),
): readonly string[] {
  const references: ts.TypeReferenceNode[] = [];

  const collect = (node: ts.Node): void => {
    if (isTypeReference(node)) references.push(node);

    ts.forEachChild(node, collect);
  };

  collect(typeNode);

  return references.flatMap((reference) => {
    const resolved = checker.getSymbolAtLocation(reference.typeName);

    if (resolved === undefined) return [];

    const symbol = resolved.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(resolved) : resolved;
    const declarations = symbol.declarations ?? [];

    // The marker is part of the factory contract, including in emitted declarations.
    const requiredMessages =
      symbol.name === 'RequiredMessages' &&
      declarations.some((declaration) => {
        if (!isTypeAliasDeclaration(declaration) || !ts.isConditionalTypeNode(declaration.type)) return false;

        const missing = declaration.type.falseType;

        return (
          ts.isTypeLiteralNode(missing) &&
          missing.members.some((member) => member.name?.getText() === 'missingMessages')
        );
      });

    if (requiredMessages) {
      const needed = reference.typeArguments?.[1];

      return needed === undefined ? [] : (literalsOf(checker.getTypeAtLocation(needed), checker) ?? []);
    }

    if (seen.has(symbol)) return [];

    seen.add(symbol);

    return declarations.flatMap((declaration) =>
      isTypeAliasDeclaration(declaration) ? requiredKeysOfTypeNode(declaration.type, checker, seen) : [],
    );
  });
}

/** Static message keys a factory explicitly requires of its translator, as its own signature says. */
function requiredMessageKeysOf(signature: ts.Signature, checker: ts.TypeChecker): readonly string[] {
  return signature.parameters.flatMap((parameter) =>
    (parameter.declarations ?? []).flatMap((declaration) => {
      if (!isParameterDeclaration(declaration)) return [];

      const typeNode = declaration.type;

      return typeNode === undefined ? [] : requiredKeysOfTypeNode(typeNode, checker);
    }),
  );
}

/** Unwraps an async/sync factory function's return type (e.g. `(locale) => Promise<Translator>` -> `Translator`). */
function returnedCallableOf(type: ts.Type, checker: ts.TypeChecker): ts.Type | undefined {
  const resolved = type.isTypeParameter() ? (checker.getBaseConstraintOfType(type) ?? type) : type;
  const signature = resolved.getCallSignatures()[0];

  if (signature === undefined) return undefined;

  const returned = signature.getReturnType();
  const awaited = checker.getAwaitedType(returned) ?? returned;
  const unwrapped = awaited.isTypeParameter() ? (checker.getBaseConstraintOfType(awaited) ?? awaited) : awaited;

  return unwrapped.getCallSignatures().length > 0 ? unwrapped : undefined;
}

/** Every namespace under which all the literals are keys: includes `''` when they are top-level keys themselves. */
function namespacesOf(literals: readonly string[], keys: ReadonlySet<string>, bySuffix: ReadonlyMap<string, string[]>) {
  const first = literals[0] ?? '';

  const scoped = (bySuffix.get(first) ?? [])
    .map((key) => key.slice(0, key.length - first.length - 1))
    .filter((namespace) => literals.every((literal) => keys.has(`${namespace}.${literal}`)));

  return literals.every((literal) => keys.has(literal)) ? ['', ...scoped] : scoped;
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function templateRegExpOf(node: ts.TemplateExpression, prefix: string): RegExp {
  const parts = [escapeRegExp(prefix) + escapeRegExp(node.head.text)];

  for (const span of node.templateSpans) parts.push(escapeRegExp(span.literal.text));

  return new RegExp(`^${parts.join('.*')}$`);
}

/** The dot path of an object property: the names of the properties around it, outermost first. */
function pathOf(node: Node): string[] {
  const names: string[] = [];

  for (let current: Node | undefined = node; current !== undefined; current = current.getParent()) {
    if (Node.isPropertyAssignment(current)) names.unshift(current.getName().replace(/^['"]|['"]$/g, ''));
  }

  return names;
}

/** Whether a node is a property its leading comment marks as kept. */
const isMarked = (node: Node): boolean =>
  Node.isPropertyAssignment(node) && node.getLeadingCommentRanges().some((range) => KEEP.test(range.getText()));

/**
 * The keys an app's code uses, and the ones its schema keeps.
 *
 * @param input - The app's root (its `tsconfig.json` there), every key of the reference, the folders whose files are
 *   not the app's code (the generated output, the messages), and the files that may hold markers (the schema).
 * @returns The used keys, the kept ones and the files read; `undefined` without a `tsconfig.json`, when the app cannot be typed.
 *
 * @example
 * scanKeyUsage({ directory, keys: referenceKeys(model), skip: [output, messages], markers: [schema] });
 */
export function scanKeyUsage(input: KeyUsageInput): KeyUsage | undefined {
  const tsConfigFilePath = join(input.directory, 'tsconfig.json');

  if (!existsSync(tsConfigFilePath)) return undefined;

  const project = new Project({
    tsConfigFilePath,
    compilerOptions: { customConditions: ['@figatellultimate/source'] },
  });

  const checker = project.getTypeChecker().compilerObject;
  const keys = new Set(input.keys);
  const bySuffix = new Map<string, string[]>();

  for (const key of input.keys) {
    const segments = key.split('.');

    for (let i = 1; i < segments.length; i++) {
      const suffix = segments.slice(i).join('.');

      const bucket = bySuffix.get(suffix);

      if (bucket === undefined) bySuffix.set(suffix, [key]);
      else bucket.push(key);
    }
  }

  const used = new Set<string>();

  const isInside = (folder: string, target: string): boolean => {
    const rel = relative(folder, target);

    return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
  };

  const isApp = (path: string): boolean => {
    if (!isInside(input.directory, path)) return false;

    const local = relative(input.directory, path);

    return !local.split(sep).includes('node_modules') && !input.skip.some((folder) => isInside(folder, path));
  };

  /** Records the keys a set of literals names, under each namespace where the accepted ones are keys. */
  const mark = (accepted: readonly string[], named: readonly string[]): void => {
    for (const namespace of namespacesOf(accepted, keys, bySuffix)) {
      for (const literal of named) used.add(namespace === '' ? literal : `${namespace}.${literal}`);
    }
  };

  const visit = (node: ts.Node): void => {
    // A key written where keys are expected: an argument, a property, an element, a return value.
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      const contextual = checker.getContextualType(node);
      const accepted = contextual === undefined ? undefined : literalsOf(contextual, checker);
      const named = literalsOf(checker.getTypeAtLocation(node), checker);

      if (accepted !== undefined && named !== undefined) mark(accepted, named);

      if (ts.isTemplateExpression(node) && accepted !== undefined && named === undefined) {
        const namespaces = namespacesOf(accepted, keys, bySuffix);

        for (const namespace of namespaces) {
          const prefix = namespace === '' ? '' : `${namespace}.`;
          const expression = templateRegExpOf(node, prefix);

          for (const candidate of accepted) {
            const full = `${prefix}${candidate}`;

            if (keys.has(full) && expression.test(full)) used.add(full);
          }
        }
      }
    }

    // A value narrower than what the function takes: a constant, a variable typed by a few keys, or a translator/compiler
    // passed into a typed label builder whose parameter expects a strict subset of keys.
    if (ts.isCallExpression(node)) {
      const signature = checker.getResolvedSignature(node);
      // The callee's own signatures, not its declaration's: a scoped translator's type has its namespace applied, so
      // the constraint of its key is the keys of that scope.
      const declared = checker.getTypeAtLocation(node.expression).getCallSignatures();

      const markCallable = (argumentType: ts.Type, declaredParameterType: ts.Type, depth = 0): void => {
        if (depth > 3) return;

        const parameterType = declaredParameterType.isTypeParameter()
          ? (checker.getBaseConstraintOfType(declaredParameterType) ?? declaredParameterType)
          : declaredParameterType;

        const accepted = callableKeysOf(argumentType, checker);

        if (accepted !== undefined) {
          for (const named of callableSignatureKeysOf(parameterType, checker)) {
            if (named.length < accepted.length) mark(accepted, named);
          }
        }

        const argumentReturn = returnedCallableOf(argumentType, checker);
        const parameterReturn = returnedCallableOf(parameterType, checker);

        if (argumentReturn !== undefined && parameterReturn !== undefined) {
          markCallable(argumentReturn, parameterReturn, depth + 1);

          return;
        }

        if (accepted !== undefined || depth >= 3) return;

        // Walk shared properties on object types (e.g. `createNextSite({ i18n: { getTranslations } })` or passing a
        // bound kit `siteKit` into `createNextBlog(siteKit, ...)`).
        const parameterProperties = parameterType.getProperties();

        if (parameterProperties.length === 0 || parameterProperties.length > 32) return;

        for (const parameterProperty of parameterProperties) {
          const argumentProperty = argumentType.getProperty(parameterProperty.name);

          if (argumentProperty === undefined) continue;

          markCallable(
            checker.getTypeOfSymbol(argumentProperty),
            checker.getTypeOfSymbol(parameterProperty),
            depth + 1,
          );
        }
      };

      if (signature !== undefined) {
        for (const key of requiredMessageKeysOf(signature, checker)) {
          if (keys.has(key)) used.add(key);
        }
      }

      node.arguments.forEach((arg, index) => {
        const parameter = signature?.parameters[index];

        const declaredParams = declared
          .map((candidate) => candidate.parameters[index])
          .filter((symbol): symbol is ts.Symbol => symbol !== undefined);

        const accepted = declaredParams
          .map((symbol) => literalsOf(checker.getTypeOfSymbol(symbol), checker))
          .find((literals) => literals !== undefined);

        const parameterType = parameter === undefined ? undefined : checker.getTypeOfSymbol(parameter);
        const named = parameterType === undefined ? undefined : literalsOf(parameterType, checker);

        // Typed as any key it takes, it says nothing: its keys are counted where they are written.
        if (accepted !== undefined && named !== undefined && named.length < accepted.length) mark(accepted, named);

        const argumentType = checker.getTypeAtLocation(arg);

        if (declaredParams.length > 0) {
          for (const symbol of declaredParams) markCallable(argumentType, checker.getTypeOfSymbol(symbol));
        } else if (parameterType !== undefined) {
          markCallable(argumentType, parameterType);
        }
      });
    }

    ts.forEachChild(node, visit);
  };

  for (const file of project.getSourceFiles()) {
    if (!file.isDeclarationFile() && isApp(file.getFilePath())) visit(file.compilerNode);
  }

  // Read before a marker's file is added, which would build the program again; the markers count on their own.
  const read = project
    .getProgram()
    .compilerObject.getSourceFiles()
    .map((file) => file.fileName);

  const kept = input.markers.flatMap((path) => {
    if (!existsSync(path)) return [];

    const file = project.getSourceFile(path) ?? project.addSourceFileAtPath(path);

    // Each marked property's path: the node passed on as `getDescendants` gave it, a boolean (not a type guard)
    // telling it apart.
    return file.getDescendants().flatMap((node) => (isMarked(node) ? [pathOf(node).join('.')] : []));
  });

  return { used, kept, read };
}
