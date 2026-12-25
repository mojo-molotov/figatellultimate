/**
 * A component's own handler and its caller's both run: on an element that sets `ref` or `onClick` and spreads the
 * caller's props, one of the two would silently replace the other. A caller counting clicks then turns the button off.
 *
 *     <button onClick={clear} {...props} />            the caller's `onClick` replaces `clear`     reported
 *     <button {...props} onClick={clear} />            the caller's is never called                reported
 *     ({ onClick, ...props }) => <button onClick={(event) => { onClick?.(event); clear(); }} {...props} />    accepted
 *
 * Key design decisions:
 *     - Read from the types: a spread is reported when its type holds the same name. Props that leave it out
 *       (`Omit<…, 'onValueChange'>`), or a parameter that takes it aside, are accepted without a list to keep.
 *     - `ref` and the handlers only: another attribute the caller replaces (`aria-label`, `data-*`) is replaced on
 *       purpose, and is seen on the page.
 *
 * Invariants, checked by `__tests__/own-handlers.test.ts`:
 *     - Reported in both orders, never when the name is taken aside or left out of the type.
 *
 * Limitations: whether the caller's handler is then called is the component's tests' to check.
 */
import type { Linter, Rule } from 'eslint';
import ts from 'typescript';

/** What typescript-eslint gives a rule: the TypeScript program, and its nodes from ESLint's. */
interface TypeServices {
  readonly program: ts.Program;
  readonly esTreeNodeToTSNodeMap: { readonly get: (node: unknown) => ts.Node };
}

const isTypeServices = (value: unknown): value is TypeServices =>
  typeof value === 'object' &&
  value !== null &&
  'program' in value &&
  value.program !== null &&
  'esTreeNodeToTSNodeMap' in value;

const OWN = /^(?:ref|on[A-Z]\w*)$/;

const propertiesOf = (type: ts.Type): readonly ts.Symbol[] =>
  type.isUnion() ? type.types.flatMap(propertiesOf) : type.getProperties();

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    messages: {
      replaced:
        "`{{name}}` is set here and may also come from the spread props: one replaces the other. Take it aside from the props (`{ {{name}}, ...props }`) and call both (`useSharedRef` for a ref), or leave it out of the props' type.",
    },
    schema: [],
  },
  create(context) {
    const services: unknown = context.sourceCode.parserServices;

    if (!isTypeServices(services)) throw new Error('own-handlers reads types: set `parserOptions.projectService`.');

    const checker = services.program.getTypeChecker();

    return {
      JSXOpeningElement(node: Rule.Node) {
        const element = services.esTreeNodeToTSNodeMap.get(node);

        if (!ts.isJsxOpeningElement(element) && !ts.isJsxSelfClosingElement(element)) return;

        const { properties } = element.attributes;

        const spread = new Set(
          properties
            .filter(ts.isJsxSpreadAttribute)
            .flatMap(({ expression }) => propertiesOf(checker.getTypeAtLocation(expression)))
            .map((property) => property.name),
        );

        for (const property of properties) {
          if (!ts.isJsxAttribute(property)) continue;

          const name = property.name.getText();

          if (OWN.test(name) && spread.has(name))
            context.report({
              loc: context.sourceCode.getLocFromIndex(property.getStart()),
              messageId: 'replaced',
              data: { name },
            });
        }
      },
    };
  },
};

/**
 * The own-handlers configuration for the given files, linted with types.
 *
 * @param files - The globs it applies to.
 * @returns A flat config object: the rule and its plugin.
 *
 * @example
 * export default [ownHandlers(['packages/**\/*.tsx'])];
 */
export function ownHandlers(files: readonly string[]): Linter.Config {
  return {
    name: 'figatellultimate/own-handlers',
    files: [...files],
    plugins: { figatellultimate: { rules: { 'own-handlers': rule } } },
    rules: { 'figatellultimate/own-handlers': 'error' },
  };
}
