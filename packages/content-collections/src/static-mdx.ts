/**
 * The static MDX contract enforced by the adapter: no ESM, with JavaScript expressions evaluated in an isolated V8
 * context. Code blocks and spans are content, comments render nothing, and computed props are shared with the LLM
 * reader.
 *
 * Key design decision: a body without a brace nor a line starting with `import` or `export` is returned without being
 * parsed. MDX writes every expression and computed prop between braces, so nothing in such a body can break the
 * contract, and the compiler parses it anyway: most pages of a site are then parsed once instead of twice.
 *
 * Invariants, checked by `static-mdx.test.ts`:
 *     - An import, an export, an expression or a computed prop is found wherever MDX accepts it.
 *     - A body that has none of them is returned as it is.
 */
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import type { MdxEvaluation } from '@figatellultimate/core';

import { mdxLiteral, mdxText, mdxValueSource, UNKNOWN } from './mdx-literals.js';

/** One violation of the static MDX contract. */
export type StaticMdxProblem =
  | { readonly code: 'unsupported-mdx-esm'; readonly kind: 'import' | 'export' }
  | { readonly code: 'unsupported-mdx-expression'; readonly location: 'flow' | 'text' }
  | { readonly code: 'unsupported-mdx-prop'; readonly component: string; readonly property: string };

interface MdxAttribute {
  readonly type: string;
  readonly name?: string | undefined;
  readonly value?:
    string | null | { readonly value: string; readonly data?: { readonly estree?: unknown } | undefined } | undefined;
}

interface MdxNode {
  readonly position?:
    | {
        readonly start: { readonly offset?: number | undefined };
        readonly end: { readonly offset?: number | undefined };
      }
    | undefined;
  readonly type: string;
  readonly name?: string | null | undefined;
  readonly value?: unknown;
  readonly data?: { readonly estree?: unknown } | undefined;
  readonly attributes?: readonly MdxAttribute[] | undefined;
  readonly children?: readonly MdxNode[] | undefined;
}

const processor = unified().use(remarkParse).use(remarkMdx).use(remarkGfm).freeze();

/** What a body must hold to break the contract or to need a replacement: a brace, or a line that may be ESM. */
const MAY_BE_DYNAMIC = /\{|^\s*(?:import|export)\b/m;

const field = (node: unknown, key: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined;

function isComment(node: MdxNode): boolean {
  const body = field(field(node.data, 'estree'), 'body');

  return Array.isArray(body) && body.length === 0;
}

/**
 * Evaluates expressions once and replaces them with their data representation before compilation.
 *
 * @param source - The MDX body, without its frontmatter.
 * @param evaluation - Execution limits; defaults to 100 ms and 32 MiB.
 * @returns The prepared body and problems in source order. The compiler owns syntax diagnostics.
 */
export function prepareStaticMdx(
  source: string,
  evaluation?: MdxEvaluation,
): { readonly content: string; readonly problems: StaticMdxProblem[] } {
  if (!MAY_BE_DYNAMIC.test(source)) return { content: source, problems: [] };

  let tree: MdxNode;

  try {
    tree = processor.parse(source);
  } catch {
    return { content: source, problems: [] };
  }

  const problems: StaticMdxProblem[] = [];
  const replacements: { start: number; end: number; value: string }[] = [];

  const replace = (start: unknown, end: unknown, value: string): void => {
    if (typeof start === 'number' && typeof end === 'number') replacements.push({ start, end, value });
  };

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
      if (isComment(node)) return;

      const value = mdxValueSource(mdxText(node.value, evaluation, mdxLiteral));

      if (value === UNKNOWN) {
        problems.push({
          code: 'unsupported-mdx-expression',
          location: node.type === 'mdxFlowExpression' ? 'flow' : 'text',
        });
      } else replace(node.position?.start.offset, node.position?.end.offset, `{${value}}`);
    } else if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      const component = node.name ?? 'component';

      for (const attribute of node.attributes ?? []) {
        if (attribute.type === 'mdxJsxExpressionAttribute') {
          problems.push({ code: 'unsupported-mdx-prop', component, property: 'spread' });
        } else if (typeof attribute.value === 'object' && attribute.value !== null) {
          const value = mdxValueSource(mdxLiteral(attribute.value.value, evaluation));
          const expression = attribute.value.data?.estree;

          if (value === UNKNOWN)
            problems.push({ code: 'unsupported-mdx-prop', component, property: attribute.name ?? 'unknown' });
          else replace(field(expression, 'start'), field(expression, 'end'), value);
        }
      }
    }

    for (const child of node.children ?? []) visit(child);
  };

  visit(tree);

  if (problems.length > 0) return { content: source, problems };

  let offset = 0;
  let content = '';

  for (const { start, end, value } of replacements.sort((a, b) => a.start - b.start)) {
    content += source.slice(offset, start) + value;
    offset = end;
  }

  return { content: content + source.slice(offset), problems };
}
