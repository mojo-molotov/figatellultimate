/**
 * Citations become Markdown footnotes before GFM assigns numbers. Its HTML keeps the links in both directions,
 * including one return link per mention. Only the screen reader labels change with the page's language.
 *
 * Invariants, checked by `footnotes.test.ts`:
 *     - A source has one definition, distinct from handwritten notes. Only cited entries appear, as plain text.
 *     - Code and links keep their literal markers. A missing source fails the build.
 */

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
  readonly properties?: Record<string, unknown>;
  children?: Node[];
}

function text(value: string): Node {
  return { type: 'text', value };
}

/**
 * Turn citations in prose into references, leaving GFM to order and link them.
 *
 * @param bibliography - The page’s plain-text sources.
 * @returns A remark transformer for a page parsed with remark-gfm.
 * @throws When a citation has no matching source.
 */
export function remarkCitations(bibliography: Readonly<Record<string, string>>) {
  return (tree: Node): void => {
    if (!tree.children) return;

    const taken = new Set<string>();
    const citations = new Map<string, string>();
    const definitions: Node[] = [];
    let next = 1;

    function reserve(node: Node): void {
      if (node.type === 'footnoteDefinition' && node.identifier) taken.add(node.identifier.toLowerCase());

      node.children?.forEach(reserve);
    }

    function reference(key: string): Node {
      let identifier = citations.get(key);

      if (identifier === undefined) {
        const source = bibliography[key];

        if (!Object.hasOwn(bibliography, key) || typeof source !== 'string' || !source.trim())
          throw new Error(`Missing bibliography entry for [@${key}]. Add its text to the page’s bibliography.`);

        do {
          identifier = `citation-${String(next++)}`;
        } while (taken.has(identifier));

        citations.set(key, identifier);
        definitions.push({
          type: 'footnoteDefinition',
          identifier,
          children: [{ type: 'paragraph', children: [text(source)] }],
        });
      }

      return { type: 'footnoteReference', identifier };
    }

    function expand(node: Node): Node[] {
      if (
        node.type === 'link' ||
        node.type === 'linkReference' ||
        node.name === 'a' ||
        node.name === 'code' ||
        node.name === 'pre'
      )
        return [node];

      if (node.children) node.children = node.children.flatMap(expand);

      if (node.type !== 'text' || !node.value?.includes('[@')) return [node];

      const parts: Node[] = [];
      let start = 0;

      for (const match of node.value.matchAll(/\[@([a-zA-Z0-9._:-]+)\]/g)) {
        if (match.index > start) parts.push(text(node.value.slice(start, match.index)));

        parts.push(reference(match[1] ?? ''));
        start = match.index + match[0].length;
      }

      if (start === 0) return [node];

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
