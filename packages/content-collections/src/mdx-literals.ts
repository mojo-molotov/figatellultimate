/**
 * Literal values in MDX ESTree expressions, shared by the static-content validator and the Markdown conversion for
 * LLMs. Computed values have no value before the app runs and are represented by `UNKNOWN`.
 */

/** A value that cannot be known from the MDX source alone. */
export const UNKNOWN: unique symbol = Symbol('unknown');

/** Reads a field of an unknown ESTree node without a type assertion. */
const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

/**
 * Reads a literal string, number, boolean, null, template without placeholders, negative number, array or object.
 *
 * @param node - An ESTree expression node.
 * @returns Its literal value, or `UNKNOWN` when evaluation would require app code.
 */
export function mdxLiteral(node: unknown): unknown {
  switch (field(node, 'type')) {
    case 'Literal':
      return field(node, 'value');
    case 'TemplateLiteral': {
      const quasis = field(node, 'quasis');
      const expressions = field(node, 'expressions');

      return Array.isArray(quasis) && Array.isArray(expressions) && expressions.length === 0 && quasis.length === 1
        ? field(field(quasis[0], 'value'), 'cooked')
        : UNKNOWN;
    }
    case 'UnaryExpression': {
      const value = mdxLiteral(field(node, 'argument'));

      return field(node, 'operator') === '-' && typeof value === 'number' ? -value : UNKNOWN;
    }
    case 'ArrayExpression': {
      const elements = field(node, 'elements');
      const values = Array.isArray(elements) ? elements.map(mdxLiteral) : [UNKNOWN];

      return values.includes(UNKNOWN) ? UNKNOWN : values;
    }
    case 'ObjectExpression': {
      const properties = field(node, 'properties');

      const entries = (Array.isArray(properties) ? properties : [undefined]).map((property): [unknown, unknown] => {
        const key = field(property, 'key');
        const name = field(key, 'type') === 'Identifier' ? field(key, 'name') : field(key, 'value');

        return field(property, 'type') === 'Property' &&
          field(property, 'computed') === false &&
          typeof name === 'string'
          ? [name, mdxLiteral(field(property, 'value'))]
          : [UNKNOWN, UNKNOWN];
      });

      return entries.some(([key, value]) => key === UNKNOWN || value === UNKNOWN)
        ? UNKNOWN
        : Object.fromEntries(entries);
    }
    default:
      return UNKNOWN;
  }
}

/**
 * Reads the expression of a JSX attribute's ESTree program.
 *
 * @param estree - The attribute value's ESTree program.
 * @returns Its first statement's expression.
 */
export function mdxExpressionOf(estree: unknown): unknown {
  const body = field(estree, 'body');

  return Array.isArray(body) ? field(body[0], 'expression') : undefined;
}
