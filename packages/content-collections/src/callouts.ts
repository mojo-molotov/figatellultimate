/**
 * Callouts written as GitHub writes them (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`): a
 * rehype plugin of the MDX compilation, each one rendered by `Callout` (`@figatellultimate/ui`) through the MDX
 * `aside`.
 *
 *     > [!WARNING]- Before you migrate  ──> <aside data-callout="warning" data-callout-fold="closed"
 *     > Back up your content.                      data-callout-title="Before you migrate"><p>Back up…</p></aside>
 *
 * Key design decisions:
 *     - GitHub's syntax, the one a repository's README already renders: the same Markdown reads the same on GitHub.
 *     - A title of its own after the marker, else none: the default title is the kind's, a word in the reader's
 *       language that the app's messages give (`Callout`'s labels), never written by the plugin.
 *     - Folded as Obsidian writes it: `-` closed, `+` open, nothing for a callout that never folds.
 *     - An unknown kind (`[!DANGER]`) is a plain quotation: nothing guessed, nothing lost.
 *     - Structural hast types, as `rehypeCodeGroups`: no dependency for the user's config to load.
 *
 * Invariants, checked by `callouts.test.ts`:
 *     - An unknown kind, a marker not first, or a quotation without one is left as written.
 *     - The marker's line leaves the body, and a first paragraph it empties is removed.
 *     - The title is the whole line, code and emphasis included, as text.
 *
 * Limitation: an image, an expression, a link or a footnote's mark, which a text cannot hold, ends the title and stays
 * in the body with what follows it.
 */

/** The kinds of callout, GitHub's. */
export const CALLOUT_KINDS = ['note', 'tip', 'important', 'warning', 'caution'] as const;

/** A kind of callout. */
export type CalloutKind = (typeof CALLOUT_KINDS)[number];

/** The part of a hast node this plugin reads and writes: structural, so that no hast types are required. */
export interface CalloutNode {
  readonly type: string;
  tagName?: string | undefined;
  value?: string | undefined;
  properties?: Record<string, unknown> | undefined;
  children?: CalloutNode[] | undefined;
  /** Where it is written, as Markdown's parser says. */
  readonly position?:
    { readonly start: { readonly line: number }; readonly end: { readonly line: number } } | undefined;
}

const MARKER = /^[ \t]*\[!([A-Za-z]+)\]([+-]?)/;

const isKind = (value: string): value is CalloutKind => CALLOUT_KINDS.some((kind) => kind === value);
const isBlank = (node: CalloutNode): boolean => node.type === 'text' && (node.value ?? '').trim() === '';

/** Code written over two lines: Markdown has already made a space of its line break, which only the source still shows. */
const goesOn = ({ tagName, position }: CalloutNode): boolean =>
  tagName === 'code' && position !== undefined && position.start.line !== position.end.line;

/** What a title, plain text, cannot hold: an image, an expression, a link, a footnote's included, which must stay one. */
const endsTitle = (node: CalloutNode): boolean =>
  (node.children ?? []).length === 0 || node.properties?.['href'] !== undefined || goesOn(node);

/**
 * The first line of some inline content as text, and what follows it: `undefined` while the line has not ended. An
 * element the line ends in is cut in two, its end staying in its own tag.
 */
function splitLine(nodes: readonly CalloutNode[]): {
  readonly line: string;
  readonly rest: CalloutNode[] | undefined;
} {
  let line = '';

  for (const [index, node] of nodes.entries()) {
    const after = nodes.slice(index + 1);

    if (node.tagName === 'br') return { line, rest: after };

    if (node.type === 'text') {
      const text = node.value ?? '';
      const end = text.indexOf('\n');

      if (end !== -1)
        return { line: line + text.slice(0, end), rest: [{ ...node, value: text.slice(end + 1) }, ...after] };

      line += text;
      continue;
    }

    if (endsTitle(node)) return { line, rest: [node, ...after] };

    const inner = splitLine(node.children ?? []);

    line += inner.line;

    if (inner.rest !== undefined)
      return { line, rest: inner.rest.length === 0 ? after : [{ ...node, children: inner.rest }, ...after] };
  }

  return { line, rest: undefined };
}

/** A quotation as a callout, in place: `true` when its first paragraph opens with a known marker. */
function toCallout(quote: CalloutNode): boolean {
  const children = quote.children ?? [];
  const paragraph = children.find((child) => !isBlank(child));
  const first = paragraph?.children?.[0];

  if (paragraph?.tagName !== 'p' || first?.type !== 'text') return false;

  const match = MARKER.exec(first.value ?? '');
  const kind = match?.[1]?.toLowerCase();

  if (match === null || kind === undefined || !isKind(kind)) return false;

  const [whole, , fold] = match;

  const { line, rest = [] } = splitLine([
    { ...first, value: (first.value ?? '').slice(whole.length) },
    ...(paragraph.children ?? []).slice(1),
  ]);

  const title = line.trim().replaceAll(/\s+/g, ' ');

  paragraph.children = rest;

  // The marker's line was the whole paragraph: nothing of it is left to show.
  if (rest.every(isBlank)) quote.children = children.filter((child) => child !== paragraph);

  quote.tagName = 'aside';
  quote.properties = {
    dataCallout: kind,
    ...(fold === '' ? {} : { dataCalloutFold: fold === '-' ? 'closed' : 'open' }),
    ...(title === '' ? {} : { dataCalloutTitle: title }),
  };

  return true;
}

/**
 * Turns every quotation opening with a callout's marker (`> [!NOTE]`, an optional `-` or `+` to fold it, an
 * optional title after it) into an `aside[data-callout]`: what `Callout` of `@figatellultimate/ui` shows, through the
 * MDX `aside`.
 *
 * @returns The rehype plugin: each callout's kind in `data-callout`, its fold (`closed`, `open`) in
 *   `data-callout-fold`, its own title in `data-callout-title`, its marker's line out of its body.
 *
 * @example
 * compileMDX(context, document, { rehypePlugins: [rehypeCallouts] });
 * // components: { aside: (props) => <Callout {...calloutProps(props)} labels={labels} /> }
 */
export function rehypeCallouts(): (tree: CalloutNode) => void {
  const visit = (node: CalloutNode): void => {
    if (node.type === 'element' && node.tagName === 'blockquote') toCallout(node);

    for (const child of node.children ?? []) visit(child);
  };

  return visit;
}
