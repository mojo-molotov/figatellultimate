/**
 * Literal values and pure, self-contained expressions in MDX ESTree, shared by the static-content validator and the
 * Markdown conversion for LLMs. A small interpreter evaluates them without `eval`; anything dynamic is `UNKNOWN`.
 */

/** A value that cannot be computed from the MDX source alone within the pure expression contract. */
export const UNKNOWN: unique symbol = Symbol('unknown');

/** A value that cannot be known from the MDX source alone. */
type Scope = Readonly<Record<string, unknown>>;

/** Reads a field of an unknown ESTree node without a type assertion. */
const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

const truthy = (value: unknown): boolean => Boolean(value);

const sameValueZero = (a: unknown, b: unknown): boolean =>
  a === b || (typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b));

class Callback {
  constructor(
    readonly parameters: readonly string[],
    readonly body: unknown,
    readonly scope: Scope,
  ) {}
}

/** One expression's evaluator, with a finite budget shared by every nested callback. */
class PureExpression {
  private budget = 10_000;
  private depth = 0;

  evaluate(node: unknown, scope: Scope = {}): unknown {
    this.depth += 1;
    this.budget -= 1;

    try {
      if (this.depth > 100 || this.budget < 0) return UNKNOWN;

      switch (field(node, 'type')) {
        case 'Literal':
          return field(node, 'value');
        case 'Identifier': {
          const name = field(node, 'name');

          if (typeof name !== 'string') return UNKNOWN;

          if (Object.hasOwn(scope, name)) return scope[name];

          if (name === 'undefined') return undefined;

          if (name === 'NaN') return Number.NaN;

          if (name === 'Infinity') return Number.POSITIVE_INFINITY;

          return UNKNOWN;
        }
        case 'ParenthesizedExpression':
          return this.evaluate(field(node, 'expression'), scope);
        case 'TemplateLiteral':
          return this.template(node, scope);
        case 'UnaryExpression':
          return this.unary(node, scope);
        case 'BinaryExpression':
          return this.binary(node, scope);
        case 'LogicalExpression':
          return this.logical(node, scope);
        case 'ConditionalExpression': {
          const test = this.evaluate(field(node, 'test'), scope);

          return test === UNKNOWN
            ? UNKNOWN
            : this.evaluate(field(node, truthy(test) ? 'consequent' : 'alternate'), scope);
        }
        case 'ArrayExpression':
          return this.array(node, scope);
        case 'ObjectExpression':
          return this.object(node, scope);
        case 'MemberExpression':
          return this.member(node, scope);
        case 'ArrowFunctionExpression':
          return this.arrow(node, scope);
        case 'CallExpression':
          return this.call(node, scope);
        default:
          return UNKNOWN;
      }
    } finally {
      this.depth -= 1;
    }
  }

  private template(node: unknown, scope: Scope): unknown {
    const quasis = field(node, 'quasis');
    const expressions = field(node, 'expressions');

    if (!Array.isArray(quasis) || !Array.isArray(expressions) || quasis.length !== expressions.length + 1)
      return UNKNOWN;

    let text = '';

    for (const [index, expression] of expressions.entries()) {
      const cooked = field(field(quasis[index], 'value'), 'cooked');
      const value = this.evaluate(expression, scope);

      if (typeof cooked !== 'string' || value === UNKNOWN || value instanceof Callback || typeof value === 'symbol')
        return UNKNOWN;

      text += `${cooked}${String(value)}`;
    }

    const last = field(field(quasis.at(-1), 'value'), 'cooked');

    return typeof last === 'string' ? `${text}${last}` : UNKNOWN;
  }

  private unary(node: unknown, scope: Scope): unknown {
    const operator = field(node, 'operator');
    const value = this.evaluate(field(node, 'argument'), scope);

    if (value === UNKNOWN) return UNKNOWN;

    if (operator === '!') return !truthy(value);

    if (operator === '-' && typeof value === 'number') return -value;

    if (operator === '+' && typeof value === 'number') return value;

    return UNKNOWN;
  }

  private binary(node: unknown, scope: Scope): unknown {
    const operator = field(node, 'operator');
    const left = this.evaluate(field(node, 'left'), scope);
    const right = this.evaluate(field(node, 'right'), scope);

    if (left === UNKNOWN || right === UNKNOWN) return UNKNOWN;

    if (operator === '===') return left === right;

    if (operator === '!==') return left !== right;

    if (operator === '+') {
      if (typeof left === 'string' || typeof right === 'string') return `${String(left)}${String(right)}`;

      if (typeof left === 'number' && typeof right === 'number') return left + right;
    }

    if (typeof left !== 'number' || typeof right !== 'number') return UNKNOWN;

    switch (operator) {
      case '-':
        return left - right;
      case '*':
        return left * right;
      case '/':
        return left / right;
      case '%':
        return left % right;
      case '**':
        return left ** right;
      case '<':
        return left < right;
      case '<=':
        return left <= right;
      case '>':
        return left > right;
      case '>=':
        return left >= right;
      default:
        return UNKNOWN;
    }
  }

  private logical(node: unknown, scope: Scope): unknown {
    const operator = field(node, 'operator');
    const left = this.evaluate(field(node, 'left'), scope);

    if (left === UNKNOWN) return UNKNOWN;

    if (operator === '&&' && !truthy(left)) return left;

    if (operator === '||' && truthy(left)) return left;

    if (operator === '??' && left !== null && left !== undefined) return left;

    if (operator !== '&&' && operator !== '||' && operator !== '??') return UNKNOWN;

    return this.evaluate(field(node, 'right'), scope);
  }

  private array(node: unknown, scope: Scope): unknown {
    const elements = field(node, 'elements');

    if (!Array.isArray(elements)) return UNKNOWN;

    const values = elements.map((element) => this.evaluate(element, scope));

    return values.includes(UNKNOWN) ? UNKNOWN : values;
  }

  private object(node: unknown, scope: Scope): unknown {
    const properties = field(node, 'properties');

    if (!Array.isArray(properties)) return UNKNOWN;

    const entries: [string, unknown][] = [];

    for (const property of properties) {
      const key = field(property, 'key');
      const name = field(key, 'type') === 'Identifier' ? field(key, 'name') : field(key, 'value');
      const value = this.evaluate(field(property, 'value'), scope);

      if (
        field(property, 'type') !== 'Property' ||
        field(property, 'kind') !== 'init' ||
        field(property, 'computed') !== false ||
        typeof name !== 'string' ||
        value === UNKNOWN ||
        value instanceof Callback
      )
        return UNKNOWN;

      entries.push([name, value]);
    }

    return Object.fromEntries(entries);
  }

  private member(node: unknown, scope: Scope): unknown {
    const value = this.evaluate(field(node, 'object'), scope);
    const computed = field(node, 'computed') === true;
    const property = computed ? this.evaluate(field(node, 'property'), scope) : field(field(node, 'property'), 'name');

    if (value === UNKNOWN || property === UNKNOWN) return UNKNOWN;

    if (property === 'length' && (typeof value === 'string' || Array.isArray(value))) return value.length;

    if (Array.isArray(value)) {
      const index = typeof property === 'number' ? property : Number(property);

      return computed && Number.isInteger(index) && Object.hasOwn(value, index) ? Reflect.get(value, index) : UNKNOWN;
    }

    if (typeof value !== 'object' || value === null || value instanceof Callback || typeof property !== 'string')
      return UNKNOWN;

    return Object.hasOwn(value, property) ? Reflect.get(value, property) : UNKNOWN;
  }

  private arrow(node: unknown, scope: Scope): unknown {
    const parameters = field(node, 'params');
    const body = field(node, 'body');

    if (field(node, 'async') === true || !Array.isArray(parameters)) return UNKNOWN;

    const names = parameters.map((parameter) =>
      field(parameter, 'type') === 'Identifier' ? field(parameter, 'name') : UNKNOWN,
    );

    if (!names.every((name): name is string => typeof name === 'string')) return UNKNOWN;

    const expressionBody = field(body, 'type') !== 'BlockStatement';

    if (expressionBody) return new Callback(names, body, scope);

    const statements = field(body, 'body');

    return Array.isArray(statements) && statements.length === 1 && field(statements[0], 'type') === 'ReturnStatement'
      ? new Callback(names, field(statements[0], 'argument'), scope)
      : UNKNOWN;
  }

  private invoke(callback: unknown, values: readonly unknown[]): unknown {
    if (!(callback instanceof Callback)) return UNKNOWN;

    const scope: Record<string, unknown> = { ...callback.scope };

    for (const [index, name] of callback.parameters.entries()) scope[name] = values[index];

    return this.evaluate(callback.body, scope);
  }

  private call(node: unknown, scope: Scope): unknown {
    const callee = field(node, 'callee');
    const receiver = this.evaluate(field(callee, 'object'), scope);
    const method = field(field(callee, 'property'), 'name');
    const args = field(node, 'arguments');

    if (!Array.isArray(receiver) || typeof method !== 'string' || !Array.isArray(args)) return UNKNOWN;

    if (field(callee, 'computed') === true) return UNKNOWN;

    if (method === 'map' || method === 'filter') {
      if (args.length !== 1) return UNKNOWN;

      const callback = this.evaluate(args[0], scope);
      const output: unknown[] = [];

      for (const [index, value] of receiver.entries()) {
        this.budget -= 1;

        if (this.budget < 0) return UNKNOWN;

        const result = this.invoke(callback, [value, index, receiver]);

        if (result === UNKNOWN || result instanceof Callback) return UNKNOWN;

        if (method === 'map') output.push(result);
        else if (truthy(result)) output.push(value);
      }

      return output;
    }

    if (method === 'join') {
      if (args.length > 1) return UNKNOWN;

      const given = args.length === 0 ? undefined : this.evaluate(args[0], scope);
      const separator = given === undefined ? ',' : given;

      if (typeof separator !== 'string') return UNKNOWN;

      return receiver.map((value) => (value === null || value === undefined ? '' : String(value))).join(separator);
    }

    if (method === 'slice') {
      if (args.length > 2) return UNKNOWN;

      const indexes = args.map((arg) => this.evaluate(arg, scope));

      return indexes.every((index) => index === undefined || typeof index === 'number')
        ? receiver.slice(indexes[0], indexes[1])
        : UNKNOWN;
    }

    if (method === 'includes') {
      if (args.length !== 1) return UNKNOWN;

      const searched = this.evaluate(args[0], scope);

      return searched === UNKNOWN ? UNKNOWN : receiver.some((value) => sameValueZero(value, searched));
    }

    return UNKNOWN;
  }
}

/**
 * Evaluates a literal or a pure, self-contained MDX expression, including pure array methods.
 *
 * @param node - An ESTree expression node.
 * @returns Its value, or `UNKNOWN` for variables, arbitrary calls, spreads and other dynamic constructs.
 */
export function mdxLiteral(node: unknown): unknown {
  return new PureExpression().evaluate(node);
}

/**
 * Evaluates an expression rendered as text in MDX and in the LLM conversion.
 *
 * @param node - An ESTree expression node.
 * @returns A string or number, an empty value for `null`, `undefined` and booleans, or `UNKNOWN` when dynamic.
 */
export function mdxText(node: unknown): string | number | null | undefined | boolean | typeof UNKNOWN {
  const value = mdxLiteral(node);

  return typeof value === 'string' ||
    typeof value === 'number' ||
    value === null ||
    value === undefined ||
    typeof value === 'boolean'
    ? value
    : UNKNOWN;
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
