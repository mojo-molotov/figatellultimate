/**
 * The styling contract between the code and the stylesheets: the `data-slot` names the components set and the CSS
 * targets, and the `--fig-*` tokens the stylesheets declare and read. Neither side imports the other, since a theme is
 * plain CSS, so a name renamed on one side alone breaks a look without any error. This module reads both sides and
 * reports every name one side holds that the other lacks.
 *
 *     packages/<name>/src, examples/next ─┬─ .ts, .tsx ──> TypeScript's checker ──> slots set, unknown slots,
 *     (tests and the example's scripts    │                                         selectors in strings, tokens set
 *      left out)                          └─ .css ───────> lightningcss's visitor ─> slots targeted, tokens declared
 *                                                                                    and read
 *                                          ──> findings: where, why, how to fix
 *
 * Key design decisions:
 *     - A slot is what its expression's type says: a string literal, or a union of them. TypeScript's checker
 *       resolves constants, conditionals and typed callback parameters alike, with no case of its own; a slot typed
 *       `string` is a finding, since nobody could tell which names it sets. A component's parts carry fixed names
 *       (no prop renames them), so every name a page can hold is in the code.
 *     - Every way the code sets a slot is read: a JSX attribute, a `'data-slot'` property (`createElement`), a
 *       `dataSlot` property (a rehype plugin's hast), `dataset.slot` and `setAttribute('data-slot', …)`.
 *     - Targeted means a stylesheet's selector (`=` or `^=`, parsed by lightningcss) or a selector the shipped code
 *       writes in a string (an inline script). Tests are left out: an assertion naming a slot fails on its own, and
 *       some name a former slot on purpose to check it is gone.
 *     - No rule that every slot is styled: every part of the design system is named, styled or not, so that an app or
 *       a theme can reach it; a rename on either side is already caught, its old name targeted and set no more.
 *     - Several packages may set one slot: the kit reuses the design system's names to take its look.
 *     - A token is set by a stylesheet's declaration or by the code (an inline style's key, `setProperty`, CSS text
 *       in a string); it is read by `var()` (a fallback included: it would hide a misspelled name) or by the code
 *       reading it by name.
 *     - Every color token a stylesheet sets for the light look, it sets for the dark one too (`prefers-color-scheme:
 *       dark`, `[data-theme='dark']`), or the dark look shows the light color; paper (`@media print`) is neither. A
 *       color set for the dark look alone is a look of its own (a glow shown at night), never a finding. That both
 *       dark forms agree is the design system's and the themes' own tests'.
 *     - The packages' styling surface (each slot and token, with the packages setting it; the example's left out) is
 *       kept in `styling-surface.json`, one line each, so that a name taken away shows in a review; the release's
 *       check of such a break is `styling-breaks.ts`, and the example's Interface page lists it.
 *     - Rejected: a hand-written list of every slot and its owner, a second truth to keep in step before any reader
 *       needs a stability promise; constants shared by the packages, which `core` could hold but which do not belong
 *       to the content engine and which no stylesheet can import.
 *
 * Invariants, checked by `__tests__/slots.test.ts`:
 *     - The repository's code and stylesheets hold no finding, and each kind of finding is raised by a tree that has
 *       it.
 *     - `styling-surface.json` is the surface the code and stylesheets hold.
 *
 * Limitations: a slot set by a spread of an untyped object, or built in a string the code injects as HTML, is not
 * seen; a selector built at run time in the code is not either.
 */
import { readdirSync, readFileSync, type Dirent } from 'node:fs';
import { join, sep } from 'node:path';

import { transform, type Rule } from 'lightningcss';
import ts from 'typescript';

/** Folders left out of the walk: dependencies, builds, generated code, tests and the example's scripts. */
const SKIPPED = new Set([
  'node_modules',
  'dist',
  '.next',
  '.figatellultimate',
  '.content-collections',
  'coverage',
  '.tmp',
  '__tests__',
]);

/** The example's folders holding no shipped code: its scripts, its static files, its MDX content (by path: a folder
 * of components may be named `content` too). */
const SKIPPED_IN_EXAMPLE = new Set(['scripts', 'public', 'content'].map((name) => join('examples', 'next', name)));

/** Options of the one program over every source: sources of the workspace packages, the DOM, JSX. */
const COMPILER_OPTIONS = ts.convertCompilerOptionsFromJson(
  {
    target: 'es2022',
    lib: ['es2022', 'dom', 'dom.iterable'],
    module: 'esnext',
    moduleResolution: 'bundler',
    customConditions: ['@figatellultimate/source'],
    jsx: 'react-jsx',
    strict: true,
    exactOptionalPropertyTypes: true,
    allowImportingTsExtensions: true,
    resolveJsonModule: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
  },
  '',
).options;

const TOKEN = /--fig-[\w-]+/g;
const SELECTOR = /\[data-slot(\^?)=["']([^"']+)["']\]/g;

/** A place in a file, its path relative to the root, `/`-separated. */
interface Place {
  readonly file: string;
  readonly line: number;
}

/** What the code and the stylesheets hold of the contract, filled as they are read. */
interface Contract {
  readonly set: Map<string, Place[]>;
  readonly unknown: (Place & { readonly expression: string; readonly type: string })[];
  readonly targeted: (Place & { readonly slot: string; readonly prefix: boolean })[];
  readonly tokensSet: Map<string, Place[]>;
  readonly tokensRead: Map<string, Place[]>;
  readonly lightOnly: (Place & { readonly token: string })[];
}

/** A folder's entries, none when it does not exist (a tree without an example). */
function entriesOf(folder: string): Dirent[] {
  try {
    return readdirSync(folder, { withFileTypes: true });
  } catch {
    return [];
  }
}

function walk(root: string, folder: string, extensions: readonly string[]): string[] {
  return entriesOf(join(root, folder)).flatMap((entry) => {
    const path = join(folder, entry.name);

    if (entry.isDirectory())
      return SKIPPED.has(entry.name) || SKIPPED_IN_EXAMPLE.has(path) ? [] : walk(root, path, extensions);

    return extensions.some((extension) => entry.name.endsWith(extension)) && !entry.name.endsWith('.d.ts')
      ? [path]
      : [];
  });
}

function sourceFolders(root: string): string[] {
  return [
    ...entriesOf(join(root, 'packages'))
      .filter((entry) => entry.isDirectory())
      .map((entry) => join('packages', entry.name, 'src')),
    join('examples', 'next'),
  ];
}

function add(map: Map<string, Place[]>, key: string, place: Place): void {
  const places = map.get(key);

  if (places === undefined) map.set(key, [place]);
  else places.push(place);
}

/** The string literals a type stands for, or `undefined` when it may hold another string. */
function literalsOf(type: ts.Type): string[] | undefined {
  if (type.isUnion()) {
    const members = type.types.map((member) => literalsOf(member));

    return members.every((member) => member !== undefined) ? members.flat() : undefined;
  }

  if (type.isStringLiteral()) return [type.value];

  // An absent slot: none set.
  return (type.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) === 0 ? undefined : [];
}

function isNamed(node: ts.Node, name: string): boolean {
  return (ts.isIdentifier(node) || ts.isStringLiteral(node)) && node.text === name;
}

/** The expression a node sets as a slot, if it sets one. */
function slotExpression(node: ts.Node): ts.Expression | undefined {
  if (ts.isJsxAttribute(node) && isNamed(node.name, 'data-slot')) {
    const value = node.initializer;

    if (value === undefined) return undefined;

    return ts.isJsxExpression(value) ? value.expression : value;
  }

  if (ts.isPropertyAssignment(node) && (isNamed(node.name, 'data-slot') || isNamed(node.name, 'dataSlot')))
    return node.initializer;

  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    const target = node.left;

    const dataset =
      (ts.isPropertyAccessExpression(target) && target.name.text === 'slot' && isDataset(target.expression)) ||
      (ts.isElementAccessExpression(target) &&
        isNamed(target.argumentExpression, 'slot') &&
        isDataset(target.expression));

    return dataset ? node.right : undefined;
  }

  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === 'setAttribute' &&
    node.arguments[0] !== undefined &&
    isNamed(node.arguments[0], 'data-slot')
  )
    return node.arguments[1];

  return undefined;
}

function isDataset(node: ts.Expression): boolean {
  return ts.isPropertyAccessExpression(node) && node.name.text === 'dataset';
}

/** Whether a string that is a token's bare name sets it (an inline style's key, `setProperty`) rather than reads it. */
function setsBareToken(node: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral): boolean {
  const parent = node.parent;

  if (ts.isPropertyAssignment(parent) && parent.name === node) return true;

  return (
    ts.isCallExpression(parent) &&
    ts.isPropertyAccessExpression(parent.expression) &&
    parent.expression.name.text === 'setProperty' &&
    parent.arguments[0] === node
  );
}

function scanCode(root: string, files: readonly string[], contract: Contract): void {
  const program = ts.createProgram(
    files.map((file) => join(root, file)),
    COMPILER_OPTIONS,
  );

  const checker = program.getTypeChecker();
  const { set, unknown, targeted, tokensSet, tokensRead } = contract;

  for (const file of files) {
    const source = program.getSourceFile(join(root, file));

    if (source === undefined) continue;

    const path = file.split(sep).join('/');

    const placeOf = (node: ts.Node): Place => ({
      file: path,
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
    });

    const visit = (node: ts.Node): void => {
      const expression = slotExpression(node);

      if (expression !== undefined) {
        const type = checker.getTypeAtLocation(expression);
        // A literal written as is holds its own name, whatever type the JSX it sits in gives it.
        const slots = ts.isStringLiteralLike(expression) ? [expression.text] : literalsOf(type);

        if (slots === undefined)
          unknown.push({ ...placeOf(node), expression: expression.getText(source), type: checker.typeToString(type) });
        else for (const slot of slots) add(set, slot, placeOf(node));
      }

      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) readString(node, placeOf(node));

      ts.forEachChild(node, visit);
    };

    const readString = (node: ts.StringLiteralLike | ts.TemplateLiteralToken, place: Place): void => {
      const text = node.text;

      for (const [, prefix, slot] of text.matchAll(SELECTOR))
        if (slot !== undefined) targeted.push({ ...place, slot, prefix: prefix === '^' });

      for (const match of text.matchAll(TOKEN)) {
        const token = match[0];
        const before = text.slice(0, match.index);
        const after = text.slice(match.index + token.length);
        const bare = text === token && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node));
        const sets = bare ? setsBareToken(node) : /^\s*:/.test(after) || /setProperty\(\s*["']$/.test(before);

        add(sets ? tokensSet : tokensRead, token, place);
      }
    };

    visit(source);
  }
}

/** Every `[data-slot…]` attribute selector inside a selector, at any depth (`:is()`, `:has()`, `:not()`). */
function slotSelectors(value: unknown, found: { slot: string; prefix: boolean }[]): void {
  if (Array.isArray(value)) {
    for (const item of value) slotSelectors(item, found);

    return;
  }

  if (typeof value !== 'object' || value === null) return;

  if ('type' in value && value.type === 'attribute' && 'name' in value && value.name === 'data-slot') {
    const operation = 'operation' in value ? value.operation : undefined;

    if (typeof operation === 'object' && operation !== null && 'value' in operation && 'operator' in operation) {
      const { value: slot, operator } = operation;

      if (typeof slot === 'string' && (operator === 'equal' || operator === 'prefix'))
        found.push({ slot, prefix: operator === 'prefix' });
    }
  }

  for (const child of Object.values(value)) slotSelectors(child, found);
}

/** Whether a selector names the dark look: `[data-theme='dark']`, outside a `:not()`. */
function namesDark(value: unknown, negated = false): boolean {
  if (Array.isArray(value)) return value.some((item) => namesDark(item, negated));

  if (typeof value !== 'object' || value === null) return false;

  if (!negated && 'type' in value && value.type === 'attribute' && 'name' in value && value.name === 'data-theme') {
    const operation = 'operation' in value ? value.operation : undefined;

    if (typeof operation === 'object' && operation !== null && 'value' in operation && operation.value === 'dark')
      return true;
  }

  const negates = 'kind' in value && value.kind === 'not';

  return Object.values(value).some((child) => namesDark(child, negated || negates));
}

/**
 * The color tokens a stylesheet sets for each look: dark under `prefers-color-scheme: dark` or a selector naming
 * `[data-theme='dark']`, light otherwise; paper (`@media print`) is neither.
 */
function colorsByLook(
  rules: readonly Rule[] | undefined,
  dark: boolean,
  looks: { readonly light: Map<string, number>; readonly dark: Set<string> },
): void {
  for (const rule of rules ?? []) {
    if (rule.type === 'media') {
      const queries = rule.value.query.mediaQueries;

      if (queries.some((query) => query.mediaType === 'print')) continue;

      const prefersDark = queries.some((query) => {
        const condition = JSON.stringify(query.condition);

        return condition.includes('"prefers-color-scheme"') && condition.includes('"dark"');
      });

      colorsByLook(rule.value.rules, dark || prefersDark, looks);
    } else if (rule.type === 'style') {
      const inDark = dark || namesDark(rule.value.selectors);

      for (const declaration of rule.value.declarations?.declarations ?? []) {
        if (declaration.property !== 'custom' || !declaration.value.name.startsWith('--fig-')) continue;

        // A color among its tokens (a shadow's included): a value the look's colors decide.
        if (!JSON.stringify(declaration.value.value).includes('"type":"color"')) continue;

        if (inDark) looks.dark.add(declaration.value.name);
        else if (!looks.light.has(declaration.value.name))
          looks.light.set(declaration.value.name, rule.value.loc.line + 1);
      }

      colorsByLook(rule.value.rules, inDark, looks);
    } else if (
      rule.type === 'layer-block' ||
      rule.type === 'supports' ||
      rule.type === 'container' ||
      rule.type === 'scope' ||
      rule.type === 'starting-style'
    ) {
      colorsByLook(rule.value.rules, dark, looks);
    }
  }
}

function scanStyles(root: string, files: readonly string[], contract: Contract): void {
  const { targeted, tokensSet, tokensRead, lightOnly } = contract;

  for (const file of files) {
    const path = file.split(sep).join('/');

    transform({
      filename: path,
      code: readFileSync(join(root, file)),
      visitor: {
        StyleSheet(sheet) {
          const looks = { light: new Map<string, number>(), dark: new Set<string>() };

          colorsByLook(sheet.rules, false, looks);

          for (const [token, line] of looks.light)
            if (!looks.dark.has(token)) lightOnly.push({ token, file: path, line });
        },
        Rule: {
          style(rule) {
            const found: { slot: string; prefix: boolean }[] = [];

            slotSelectors(rule.value.selectors, found);

            for (const slot of found) targeted.push({ ...slot, file: path, line: rule.value.loc.line + 1 });
          },
        },
        Declaration: {
          custom(property) {
            if (property.name.startsWith('--fig-')) add(tokensSet, property.name, { file: path, line: 0 });
          },
        },
        Variable(variable) {
          const token = variable.name.ident;

          if (token.startsWith('--fig-')) add(tokensRead, token, { file: path, line: 0 });
        },
      },
    });
  }
}

function at(place: Place): string {
  return place.line > 0 ? `${place.file}:${String(place.line)}` : place.file;
}

/** Reads both sides of the contract in a repository laid out as this one. */
function scan(root: string): Contract {
  const folders = sourceFolders(root);

  const contract: Contract = {
    set: new Map(),
    unknown: [],
    targeted: [],
    tokensSet: new Map(),
    tokensRead: new Map(),
    lightOnly: [],
  };

  scanCode(
    root,
    folders.flatMap((folder) => walk(root, folder, ['.ts', '.tsx'])),
    contract,
  );
  scanStyles(
    root,
    folders.flatMap((folder) => walk(root, folder, ['.css'])),
    contract,
  );

  return contract;
}

/**
 * Reads the code and the stylesheets of a repository laid out as this one (`packages/<name>/src`, `examples/next`)
 * and reports every break in the styling contract between them.
 *
 * @param root - The repository's root.
 * @returns One message per finding, each saying where, why and how to fix it; none when the contract holds.
 *
 * @example
 * expect(slotContractFindings(ROOT)).toEqual([]);
 */
export function slotContractFindings(root: string): string[] {
  const contract = scan(root);

  const slots = [...contract.set.keys()];

  // A selector list may target one slot twice on one line: one finding.
  const findings = [
    ...contract.unknown.map(
      ({ expression, type, ...place }) =>
        `${at(place)}: the slot \`${expression}\` is typed \`${type}\`, so nobody can tell which names it sets: ` +
        'give it a string literal or a union of them.',
    ),
    ...contract.targeted
      .filter(({ slot, prefix }) => !slots.some((name) => (prefix ? name.startsWith(slot) : name === slot)))
      .map(
        ({ slot, prefix, ...place }) =>
          `${at(place)}: targets the slot ${prefix ? `prefix \`${slot}\`` : `\`${slot}\``}, which no code sets: ` +
          'it was renamed or removed on one side alone; rename it here as in the code, or drop the rule.',
      ),
    ...[...contract.tokensRead]
      .filter(([token]) => !contract.tokensSet.has(token))
      .map(
        ([token, places]) =>
          `${[...new Set(places.map((place) => at(place)))].join(', ')}: reads the token \`${token}\`, which no stylesheet ` +
          'declares and no code sets: declare it in the tokens, or correct its name.',
      ),
    ...[...contract.tokensSet]
      .filter(([token]) => !contract.tokensRead.has(token))
      .map(
        ([token, places]) =>
          `${[...new Set(places.map((place) => at(place)))].join(', ')}: sets the token \`${token}\`, which nothing reads: ` +
          'read it where it belongs, or remove it.',
      ),
    ...contract.lightOnly.map(
      ({ token, ...place }) =>
        `${at(place)}: colors the token \`${token}\` for the light look and not for the dark one, which shows the ` +
        "light color: give it its dark value, under `prefers-color-scheme: dark` and `[data-theme='dark']`.",
    ),
  ];

  return [...new Set(findings)];
}

/** The styling surface of the packages: each slot and each token, with the packages that set it. */
export interface StylingSurface {
  readonly slots: Readonly<Record<string, readonly string[]>>;
  readonly tokens: Readonly<Record<string, readonly string[]>>;
}

/** The npm name of the package a file belongs to, none for the example's. */
function packageOf(root: string, file: string, names: Map<string, string | undefined>): string | undefined {
  const [top, folder] = file.split('/');

  if (top !== 'packages' || folder === undefined) return undefined;

  if (!names.has(folder)) {
    const manifest: unknown = JSON.parse(readFileSync(join(root, 'packages', folder, 'package.json'), 'utf8'));
    const name: unknown = typeof manifest === 'object' && manifest !== null ? Reflect.get(manifest, 'name') : undefined;

    names.set(folder, typeof name === 'string' ? name : undefined);
  }

  return names.get(folder);
}

function ownersOf(root: string, places: ReadonlyMap<string, readonly Place[]>): Record<string, string[]> {
  const names = new Map<string, string | undefined>();

  const entries = [...places].flatMap(([name, at]): [string, string[]][] => {
    const owners = [...new Set(at.flatMap((place) => packageOf(root, place.file, names) ?? []))].sort(byCodePoint);

    return owners.length === 0 ? [] : [[name, owners]];
  });

  return Object.fromEntries(entries.sort(([a], [b]) => byCodePoint(a, b)));
}

/** Code point order: the same on every machine, whatever its locale. */
function byCodePoint(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The styling surface of a repository laid out as this one: the slots its packages set and the tokens they declare or
 * set, each with its packages; the example's own left out. The packages' styling API, kept in `styling-surface.json`.
 *
 * @param root - The repository's root.
 * @returns Each slot and token, sorted, with the packages setting it, sorted.
 *
 * @example
 * stylingSurface(ROOT).slots['archive']; // ['@figatellultimate/next16', '@figatellultimate/ui']
 */
export function stylingSurface(root: string): StylingSurface {
  const contract = scan(root);

  return { slots: ownersOf(root, contract.set), tokens: ownersOf(root, contract.tokensSet) };
}

/**
 * Writes a styling surface as `styling-surface.json` holds it: one line per slot or token, so that a change reads as
 * the lines it adds or removes.
 *
 * @param surface - The surface.
 * @returns Its JSON text, as Prettier formats it.
 *
 * @example
 * writeFileSync('tooling/styling-surface.json', formatStylingSurface(stylingSurface(ROOT)));
 */
export function formatStylingSurface(surface: StylingSurface): string {
  const block = (entries: Readonly<Record<string, readonly string[]>>): string =>
    Object.entries(entries)
      .map(
        ([name, owners]) => `    ${JSON.stringify(name)}: [${owners.map((owner) => JSON.stringify(owner)).join(', ')}]`,
      )
      .join(',\n');

  return `{\n  "slots": {\n${block(surface.slots)}\n  },\n  "tokens": {\n${block(surface.tokens)}\n  }\n}\n`;
}
