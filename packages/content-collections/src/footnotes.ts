/**
 * Citations become Markdown footnotes before GFM assigns numbers. Its HTML keeps the links in both directions,
 * including one return link per mention. Only the screen reader labels change with the page's language.
 *
 * Invariants, checked by `footnotes.test.ts`:
 *     - A source has one definition, distinct from handwritten notes. Only cited entries appear, as plain text.
 *     - A source keeps its identifier from page to page: `llms-full.txt` joins them in one document.
 *     - Code, links and escaped brackets keep their literal markers. Any other marker is cited or fails the build,
 *       whatever its key holds: a reader never meets one that was left as it is.
 *
 * Limitations:
 *     - A source cited again inside a note that comes after its own has no return link to that mention: GFM writes the
 *       return links of a note before it renders the next ones.
 */

import { createError } from '@figatellultimate/core';

/** What a page calls its notes and where its citations come from. */
export interface FootnoteOptions {
  /** The hidden heading that describes each reference. */
  readonly label: string;
  /** The accessible name of a return link, before the reference number. */
  readonly backLabel: string;
  /** Plain text per citation key. Omit to keep `[@key]` literal. */
  readonly bibliography?: Readonly<Record<string, string>> | undefined;
}

interface Node {
  readonly type: string;
  readonly identifier?: string;
  readonly name?: string;
  readonly tagName?: string;
  readonly value?: string;
  readonly attributes?: readonly { readonly name?: string }[];
  readonly position?: {
    readonly start: { readonly offset?: number };
    readonly end: { readonly offset?: number };
  };
  readonly properties?: Record<string, unknown>;
  children?: Node[];
}

function text(value: string): Node {
  return { type: 'text', value };
}

/** A `[@` as an author may write it: its backslashes, its bracket or that one's entity, then its @, maybe escaped. */
const WRITTEN = /(\\*)(\[|&(?:#0*91|#[xX]0*5[bB]|lbrack|lsqb);)(\\?(?:@|&(?:#0*64|#[xX]0*40|commat);))/g;

/** For each `[@` of a source, whether its author asked for it as it is, with a backslash or an entity. */
function literalMarkers(source: string): readonly boolean[] {
  return [...source.matchAll(WRITTEN)].flatMap(([, slashes = '', bracket, at]) => {
    const escaped = slashes.length % 2 === 1;

    if (bracket !== '[') return escaped ? [] : [true];

    return [escaped || at !== '@'];
  });
}

const markersIn = (node: Node): number =>
  node.type === 'text'
    ? (node.value ?? '').split('[@').length - 1
    : (node.children ?? []).reduce((count, child) => count + markersIn(child), 0);

/**
 * Which markers to leave as they are, for each child: the tree no longer says it, only the source does. The addresses
 * GFM links by itself cut a text into nodes without a position, read here together, between their neighbors.
 */
function literalsOf(parent: Node, source: string): ReadonlyMap<Node, readonly boolean[]> {
  const literals = new Map<Node, readonly boolean[]>();
  const children = parent.children ?? [];
  let from = 0;

  while (from < children.length) {
    let to = from + 1;

    if (children[from]?.position === undefined)
      while (to < children.length && children[to]?.position === undefined) to++;

    const run = children.slice(from, to);
    const count = run.reduce((sum, node) => sum + markersIn(node), 0);

    if (count > 0) {
      const start =
        run[0]?.position?.start.offset ?? children[from - 1]?.position?.end.offset ?? parent.position?.start.offset;

      const end = run[0]?.position?.end.offset ?? children[to]?.position?.start.offset ?? parent.position?.end.offset;

      // The last ones: a component's own tag, before its content, may hold others.
      const markers = literalMarkers(source.slice(start ?? 0, end ?? 0)).slice(-count);
      let read = 0;

      for (const node of run) {
        const next = read + markersIn(node);

        literals.set(node, markers.slice(read, next));
        read = next;
      }
    }

    from = to;
  }

  return literals;
}

/**
 * A note's identifier, made from its key alone: the same source has the same one on every page, and two sources never
 * share one. GFM ignores the case and refuses spaces, so that any other character is written as its code.
 */
const identifierOf = (key: string): string =>
  `citation-${key.replaceAll(/[^a-z0-9]/gu, (char) => `-${(char.codePointAt(0) ?? 0).toString(16)}-`)}`;

/**
 * Turn citations in prose into references, leaving GFM to order and link them.
 *
 * @param bibliography - The page’s plain-text sources.
 * @returns A remark transformer for a page parsed with remark-gfm.
 * @throws When a citation has no matching source.
 *
 * @example
 * llmsMarkdownOf(entry.body, { remarkPlugins: [[remarkCitations, { atlas: 'A. Martin, Atlas, 2024' }]] });
 */
export function remarkCitations(bibliography: Readonly<Record<string, string>>) {
  return (tree: Node, file?: { readonly value?: unknown }): void => {
    if (!tree.children) return;

    const markdown = typeof file?.value === 'string' ? file.value : '';

    const taken = new Set<string>();
    const citations = new Map<string, string>();
    const definitions: Node[] = [];

    function reserve(node: Node): void {
      if (node.type === 'footnoteDefinition' && node.identifier) taken.add(node.identifier.toLowerCase());

      node.children?.forEach(reserve);
    }

    function reference(key: string): Node {
      let identifier = citations.get(key);

      if (identifier === undefined) {
        const source = bibliography[key];

        if (!Object.hasOwn(bibliography, key) || typeof source !== 'string' || !source.trim())
          throw createError(
            'missing-bibliography-entry',
            `Missing bibliography entry for [@${key}]. Add its text to the page’s bibliography, then save the Content Collections config if a watch is running. To show the marker as it is, write \\[@${key}].`,
          );

        const base = identifierOf(key);

        identifier = base;

        for (let next = 2; taken.has(identifier); next++) identifier = `${base}-${String(next)}`;

        citations.set(key, identifier);
        definitions.push({
          type: 'footnoteDefinition',
          identifier,
          children: [{ type: 'paragraph', children: [text(source)] }],
        });
      }

      return { type: 'footnoteReference', identifier };
    }

    function expand(node: Node, literals: readonly boolean[] = []): Node[] {
      if (
        node.type === 'link' ||
        node.type === 'linkReference' ||
        node.name === 'a' ||
        node.name === 'code' ||
        node.name === 'pre' ||
        // A component with an address renders a link, and a link holds no other.
        node.attributes?.some(({ name }) => name === 'href') === true
      )
        return [node];

      if (node.children) {
        const literalsIn = literalsOf(node, markdown);

        node.children = node.children.flatMap((child) => expand(child, literalsIn.get(child)));
      }

      if (node.type !== 'text' || !node.value?.includes('[@')) return [node];

      const parts: Node[] = [];
      let start = 0;
      let marker = 0;

      for (const match of node.value.matchAll(/\[@([^[\]]*)(\]?)/g)) {
        if (literals[marker++] === true) continue;

        if (match[2] === '')
          throw createError(
            'unfinished-citation',
            `Unfinished citation "${match[0].slice(0, 40)}": close it with ], and keep its key free of Markdown.`,
          );

        if (match.index > start) parts.push(text(node.value.slice(start, match.index)));

        parts.push(reference(match[1] ?? ''));
        start = match.index + match[0].length;
      }

      if (parts.length === 0) return [node];

      if (start < node.value.length) parts.push(text(node.value.slice(start)));

      return parts;
    }

    reserve(tree);
    expand(tree);
    tree.children.push(...definitions);
  };
}

/**
 * Translate the label and return links of GFM footnotes.
 *
 * @param options - The labels of this page's language.
 * @returns A rehype transformer that keeps GFM's ids and reference numbers.
 */
export function rehypeFootnotes({ label, backLabel }: FootnoteOptions) {
  return (tree: Node): void => {
    for (const section of tree.children ?? []) {
      if (section.properties?.['dataFootnotes'] === undefined) continue;

      for (const child of section.children ?? []) {
        if (child.properties?.['id'] === 'footnote-label') child.children = [text(label)];

        if (child.tagName !== 'ol') continue;

        let number = 0;

        for (const note of child.children ?? []) {
          if (note.tagName !== 'li') continue;

          number++;
          let mention = 0;

          function translate(node: Node): void {
            if (node.properties?.['dataFootnoteBackref'] !== undefined) {
              mention++;
              node.properties['ariaLabel'] =
                `${backLabel} ${String(number)}${mention === 1 ? '' : '-' + String(mention)}`;
            }

            node.children?.forEach(translate);
          }
          translate(note);
        }
      }
    }
  };
}
