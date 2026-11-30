/**
 * An image's caption written as Markdown writes a title (`![A harbor at dawn](/harbor.jpeg "Bastia, at dawn")`): a
 * rehype plugin of the MDX compilation turning the image of a paragraph of its own into a figure, its title its
 * caption.
 *
 *     <p><img title="Bastia, at dawn"></p> ──> <figure data-slot="figure"><img>
 *                                                <figcaption data-slot="figure-caption">Bastia, at dawn</figcaption>
 *
 * Key design decisions:
 *     - The title, never the alternative text: the alternative text replaces the image for who cannot see it, a
 *       caption is read beside it by everyone; one is not the other.
 *     - An image alone in its paragraph only: an image within a sentence is no figure.
 *     - The title moved, not copied: a browser would show it again as a tooltip.
 *     - `data-slot`s on the figure and its caption, styled by the design system like every MDX element.
 *     - Structural hast types, as `rehypeCodeGroups`: no dependency for the user's config to load.
 *
 * Invariants (`figures.test.ts`): an image alone in its paragraph, with a title, becomes a figure captioned by it,
 * the title off the image; an image without a title, one within a sentence, or two in a paragraph left as written;
 * figures inside any element.
 */

/** The part of a hast node this plugin reads and writes: structural, so that no hast types are required. */
export interface FigureNode {
  readonly type: string;
  tagName?: string | undefined;
  readonly value?: string | undefined;
  properties?: Record<string, unknown> | undefined;
  children?: FigureNode[] | undefined;
}

const isBlank = (node: FigureNode): boolean => node.type === 'text' && (node.value ?? '').trim() === '';

/** A paragraph's lone captioned image, or `undefined`. */
function captioned(paragraph: FigureNode): { readonly image: FigureNode; readonly caption: string } | undefined {
  const parts = (paragraph.children ?? []).filter((child) => !isBlank(child));
  const [image] = parts;
  const title = image?.properties?.['title'];

  if (parts.length !== 1 || image?.tagName !== 'img' || typeof title !== 'string' || title.trim() === '')
    return undefined;

  return { image, caption: title.trim() };
}

/**
 * Turns every image alone in its paragraph and carrying a title into a `figure` captioned by that title.
 *
 * @returns The rehype plugin: `figure[data-slot="figure"]` holding the image, its title removed, then
 *   `figcaption[data-slot="figure-caption"]`.
 *
 * @example
 * compileMDX(context, document, { rehypePlugins: [rehypeFigures] });
 */
export function rehypeFigures(): (tree: FigureNode) => void {
  const visit = (node: FigureNode): void => {
    const found = node.type === 'element' && node.tagName === 'p' ? captioned(node) : undefined;

    if (found !== undefined) {
      found.image.properties = Object.fromEntries(
        Object.entries(found.image.properties ?? {}).filter(([name]) => name !== 'title'),
      );
      node.tagName = 'figure';
      node.properties = { ...node.properties, dataSlot: 'figure' };
      node.children = [
        found.image,
        {
          type: 'element',
          tagName: 'figcaption',
          properties: { dataSlot: 'figure-caption' },
          children: [{ type: 'text', value: found.caption }],
        },
      ];

      return;
    }

    for (const child of node.children ?? []) visit(child);
  };

  return visit;
}
