/**
 * Code printing: plain data written as the TypeScript a person would write, for the templates of the catalog.
 *
 * Key design decisions:
 *     - The style of the project's formatter: single quotes, two spaces, trailing commas, an object on one line while
 *       it fits in 120 columns and a member per line otherwise; a scaffolded project reads as if written by hand.
 *     - Keys stay bare when they are names and are quoted otherwise (`'date-desc'`).
 *
 * Invariants, checked by `code.test.ts`:
 *     - A printed value parses back to the same value.
 *     - No printed line passes 120 columns unless one string alone does.
 */

/** A value the printer writes: strings, numbers, booleans, arrays and plain objects of them. */
export type Printable = string | number | boolean | readonly Printable[] | { readonly [key: string]: Printable };

const WIDTH = 120;

/**
 * Prints a value as TypeScript.
 *
 * @param value - The value.
 * @param indent - The indentation of the line the value starts on, for the width.
 * @param used - The columns taken on that line before the value.
 * @returns The code, its lines after the first indented from `indent`.
 *
 * @example
 * printValue({ title: 'Accueil', order: 1 }); // "{ title: 'Accueil', order: 1 }"
 */
export function printValue(value: Printable, indent: string = '', used: number = indent.length): string {
  if (typeof value === 'string') return printString(value);

  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  const inner = `${indent}  `;

  const entries = isList(value)
    ? value.map((item) => ({ prefix: '', item }))
    : Object.entries(value).map(([key, item]) => ({ prefix: `${printKey(key)}: `, item }));

  const [open, close] = isList(value) ? ['[', ']'] : ['{', '}'];

  if (entries.length === 0) return `${open}${close}`;

  const inline = entries.map(({ prefix, item }) => `${prefix}${printValue(item, indent, WIDTH)}`);
  const pad = isList(value) ? '' : ' ';
  const flat = `${open}${pad}${inline.join(', ')}${pad}${close}`;

  if (!flat.includes('\n') && used + flat.length <= WIDTH) return flat;

  const lines = entries.map(
    ({ prefix, item }) => `${inner}${prefix}${printValue(item, inner, inner.length + prefix.length)},`,
  );

  return `${open}\n${lines.join('\n')}\n${indent}${close}`;
}

/**
 * A key as code: bare when it is a name, quoted otherwise.
 *
 * @param key - The key.
 * @returns The key as code.
 */
export function printKey(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : printString(key);
}

function printString(text: string): string {
  return `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\r', '\\r').replaceAll('\n', '\\n')}'`;
}

function isList(value: readonly Printable[] | { readonly [key: string]: Printable }): value is readonly Printable[] {
  return Array.isArray(value);
}
