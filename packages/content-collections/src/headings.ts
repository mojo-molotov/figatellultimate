/**
 * The headings of an entry, computed in its MDX compilation: the ids in the HTML and the ids in the data come from
 * the same pass, so a table of contents always links real anchors. Prerendered, its links work without JavaScript.
 *
 * Invariants, checked by `headings.test.ts`:
 *     - Ids unique per document, an existing id kept.
 *     - A footnote's number is no part of a heading's text nor of its id: it changes with the notes above it.
 *     - Empty headings out, and the hidden label GFM writes above the footnotes; the others in document order.
 */
import type { Heading } from '@figatellultimate/toc';
import GithubSlugger from 'github-slugger';

import { imageFilesOf } from './image-files.js';

/** The part of a hast node this plugin reads and writes: structural, so that no hast types are required. */
export interface HastNode {
  readonly type: string;
  readonly tagName?: string | undefined;
  readonly value?: string | undefined;
  properties?: Record<string, unknown> | undefined;
  readonly children?: readonly HastNode[] | undefined;
}

const HEADING = /^h([1-6])$/;

/** A node's text, as a reader sees it: every text node below it, joined, the numbers of the footnotes aside. */
const textOf = (node: HastNode): string => {
  if (node.properties?.['dataFootnoteRef'] !== undefined) return '';

  return node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(textOf).join('');
};

/**
 * A rehype plugin for the MDX compilation: the headings' ids, and the headings themselves.
 *
 * @param options - `into`: the list the document's headings are pushed into.
 * @returns The plugin: it gives every non-empty heading an id (github-slugger, unique within the document, as
 *   rehype-slug; an id already set is kept) and pushes `{ id, text, depth }` into `into`, in document order. One
 *   slugger per document: ids never depend on other documents.
 *
 * @example
 * const headings: Heading[] = [];
 * const code = await compileMDX(context, document, { rehypePlugins: [[rehypeHeadings, { into: headings }]] });
 * return { ...document, mdx: code, headings };
 */
export function rehypeHeadings(options: {
  readonly into: Heading[];
  /** Given by the compilation's cache: called with the set of the image files the document measures. */
  readonly onImages?: ((files: ReadonlySet<string>) => void) | undefined;
}): (tree: HastNode, document?: object) => void {
  return (tree, document) => {
    if (document !== undefined) options.onImages?.(imageFilesOf(document));

    const slugger = new GithubSlugger();
    // Reserve explicit author-supplied ids up front so generated slugs never collide with them.
    const used = new Set<string>();

    const collectExplicit = (node: HastNode): void => {
      if (node.type === 'element' && HEADING.test(node.tagName ?? '')) {
        const own = node.properties?.['id'];

        if (typeof own === 'string' && own !== '') used.add(own);

        return;
      }

      for (const child of node.children ?? []) collectExplicit(child);
    };

    collectExplicit(tree);

    const visit = (node: HastNode): void => {
      // The footnotes: their one heading is a label for screen readers, with its own id.
      if (node.properties?.['dataFootnotes'] !== undefined) return;

      const depth = node.type === 'element' ? HEADING.exec(node.tagName ?? '')?.[1] : undefined;

      if (depth !== undefined) {
        const text = textOf(node).trim().replaceAll(/\s+/g, ' ');

        if (text !== '') {
          const own = node.properties?.['id'];
          let id: string;

          if (typeof own === 'string' && own !== '') {
            id = own;
          } else {
            id = slugger.slug(text);

            if (id === '') return;

            while (used.has(id)) id = slugger.slug(text);

            used.add(id);
          }

          node.properties = { ...node.properties, id };
          options.into.push({ id, text, depth: Number(depth) });
        }

        return;
      }

      for (const child of node.children ?? []) visit(child);
    };

    visit(tree);
  };
}
