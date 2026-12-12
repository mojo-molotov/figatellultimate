/**
 * The static MDX contract enforced by the adapter: no ESM, and only pure, self-contained expressions evaluated
 * without `eval`. Code blocks and spans are content, comments render nothing, and computed props are shared with the
 * LLM reader.
 */
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { mdxExpressionOf, mdxLiteral, mdxText, UNKNOWN } from './mdx-literals.js';

/** One violation of the static MDX contract. */
type StaticMdxProblem =
  | { readonly code: 'unsupported-mdx-esm'; readonly kind: 'import' | 'export' }
  | { readonly code: 'unsupported-mdx-expression'; readonly location: 'flow' | 'text' }
  | { readonly code: 'unsupported-mdx-prop'; readonly component: string; readonly property: string };

interface MdxAttribute {
  readonly type: string;
  readonly name?: string | undefined;
  readonly value?: string | null | { readonly data?: { readonly estree?: unknown } | undefined } | undefined;
}

interface MdxNode {
  readonly type: string;
  readonly name?: string | null | undefined;
  readonly value?: unknown;
  readonly data?: { readonly estree?: unknown } | undefined;
  readonly attributes?: readonly MdxAttribute[] | undefined;
  readonly children?: readonly MdxNode[] | undefined;
}

const processor = unified().use(remarkParse).use(remarkMdx).freeze();

const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

function isComment(node: MdxNode): boolean {
  const body = field(field(node.data, 'estree'), 'body');

  return Array.isArray(body) && body.length === 0;
}

/**
 * Finds the ESM, dynamic content expressions and dynamic component props that figatellultimate rejects.
 *
 * @param source - The MDX body, without its frontmatter.
 * @returns Every static-contract problem in source order; malformed MDX is left to the compiler's own diagnostic.
 *
 * @example
 * staticMdxProblems("import { Chart } from './chart';"); // [{ code: 'unsupported-mdx-esm', kind: 'import' }]
 */
export function staticMdxProblems(source: string): StaticMdxProblem[] {
  let tree: MdxNode;

  try {
    tree = processor.parse(source);
  } catch {
    return [];
  }

  const problems: StaticMdxProblem[] = [];

  const visit = (node: MdxNode): void => {
    if (node.type === 'mdxjsEsm') {
      const source = typeof node.value === 'string' ? node.value : '';

      const kinds = [
        ...(/(^|\n)\s*import(?:\s|\{)/.test(source) ? (['import'] as const) : []),
        ...(/(^|\n)\s*export\s/.test(source) ? (['export'] as const) : []),
      ];

      for (const kind of kinds.length === 0 ? (['import'] as const) : kinds)
        problems.push({ code: 'unsupported-mdx-esm', kind });
    } else if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
      if (!isComment(node) && mdxText(mdxExpressionOf(node.data?.estree)) === UNKNOWN) {
        problems.push({
          code: 'unsupported-mdx-expression',
          location: node.type === 'mdxFlowExpression' ? 'flow' : 'text',
        });
      }
    } else if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      const component = node.name ?? 'component';

      for (const attribute of node.attributes ?? []) {
        if (attribute.type === 'mdxJsxExpressionAttribute') {
          problems.push({ code: 'unsupported-mdx-prop', component, property: 'spread' });
        } else if (
          typeof attribute.value === 'object' &&
          attribute.value !== null &&
          mdxLiteral(mdxExpressionOf(attribute.value.data?.estree)) === UNKNOWN
        ) {
          problems.push({ code: 'unsupported-mdx-prop', component, property: attribute.name ?? 'unknown' });
        }
      }
    }

    for (const child of node.children ?? []) visit(child);
  };

  visit(tree);

  return problems;
}
