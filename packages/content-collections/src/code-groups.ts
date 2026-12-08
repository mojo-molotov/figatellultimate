/**
 * Consecutive code blocks marked alike (```sh npm, then ```sh pnpm…) grouped as tabs: a rehype plugin of the MDX
 * compilation, its groups rendered by `CodeTabs` (`@figatellultimate/ui`) through the MDX `div`.
 *
 *     ```sh npm  ```sh pnpm  ──>  <div data-code-group="package-manager" data-code-group-remembered>
 *                                   <div data-label="npm"><pre/></div> <div data-label="pnpm"><pre/></div>
 *
 * Key design decisions:
 *     - The author writes each variant; nothing is converted, so nothing can be wrong or fail the build.
 *     - Named groups: each marker belongs to one group (the package managers by default, a page's own alternatives
 *       such as "one route" and "one route per base"), so a run of blocks is one group and its tab list has the
 *       group's name. A group a reader picks once for the whole site (the package manager) is `remembered`; the
 *       others are choices of the moment, forgotten on the next page.
 *     - A marked block alone stays a plain block: a group is two tabs at least.
 *     - Structural hast types, as `rehypeHeadings`: no dependency for the user's config to load.
 *
 * Invariants, checked by `code-groups.test.ts`:
 *     - Consecutive blocks of one group form a group, blank text between them allowed.
 *     - A lone block, an unmarked block, a paragraph, an unknown marker or another group's block breaks a group.
 *     - A marker belongs to one group at most.
 */

/** A group of tabs: the markers of its blocks, each with its tab's name. */
export interface CodeGroup {
  /** The tab list's accessible name; default the app's own (e.g. "Package manager"). */
  readonly label?: string | undefined;
  /** Each marker a block may carry (its fence's meta, ```sh pnpm) and its tab's name. */
  readonly tabs: Readonly<Record<string, string>>;
  /** The reader's choice is kept for the whole site, from page to page; default `false`. */
  readonly remembered?: boolean | undefined;
}

/** The groups by default: the package managers, under their own names, the choice kept for the whole site. */
const DEFAULT_GROUPS: Readonly<Record<string, CodeGroup>> = {
  'package-manager': { tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' }, remembered: true },
};

/** A marker's group and tab. */
interface Tab {
  readonly group: string;
  readonly label: string;
}

/** The part of a hast node this plugin reads and writes: structural, so that no hast types are required. */
export interface CodeGroupNode {
  readonly type: string;
  readonly tagName?: string | undefined;
  readonly value?: string | undefined;
  readonly properties?: Readonly<Record<string, unknown>> | undefined;
  readonly data?: { readonly meta?: unknown } | undefined;
  children?: CodeGroupNode[] | undefined;
}

/** A code block's group and tab, by its marker; `undefined` for any other node. */
function tabOf(node: CodeGroupNode, tabs: ReadonlyMap<string, Tab>): Tab | undefined {
  if (node.type !== 'element' || node.tagName !== 'pre') return undefined;

  const code = node.children?.find((child) => child.type === 'element' && child.tagName === 'code');
  const meta = code?.data?.meta;

  return typeof meta === 'string' ? tabs.get(meta.trim()) : undefined;
}

/** Every marker's group and tab. */
function tabsOf(groups: Readonly<Record<string, CodeGroup>>): ReadonlyMap<string, Tab> {
  const tabs = new Map<string, Tab>();

  for (const [group, { tabs: labels }] of Object.entries(groups)) {
    for (const [marker, label] of Object.entries(labels)) {
      const other = tabs.get(marker);

      if (other !== undefined) {
        throw new TypeError(
          `rehypeCodeGroups: the marker "${marker}" belongs to the groups "${other.group}" and "${group}"; ` +
            'give it to one group only.',
        );
      }

      tabs.set(marker, { group, label });
    }
  }

  return tabs;
}

const isBlank = (node: CodeGroupNode): boolean => node.type === 'text' && (node.value ?? '').trim() === '';

/**
 * Groups consecutive code blocks of one group (two at least, blank lines between them allowed) into a
 * `div[data-code-group]` of `div[data-label]`s, each holding one block: what `CodeTabs` of `@figatellultimate/ui`
 * shows as tabs, through the MDX `div`.
 *
 * @param options - `groups`: each group's name and its markers; default `package-manager`, the markers `npm`,
 *   `pnpm`, `yarn`, `bun`, remembered.
 * @returns The rehype plugin; put it before the highlighter, which keeps each block's own language.
 * @throws {TypeError} When a marker belongs to two groups: an invalid configuration.
 *
 * @example
 * compileMDX(context, document, { rehypePlugins: [rehypeCodeGroups, rehypeShiki] });
 */
export function rehypeCodeGroups(
  options: { readonly groups?: Readonly<Record<string, CodeGroup>> | undefined } = {},
): (tree: CodeGroupNode) => void {
  const groups = options.groups ?? DEFAULT_GROUPS;
  const tabs = tabsOf(groups);

  const visit = (parent: CodeGroupNode): void => {
    const children = parent.children ?? [];
    const grouped: CodeGroupNode[] = [];
    let index = 0;

    while (index < children.length) {
      const child = children[index];

      if (child === undefined) break;

      const group = tabOf(child, tabs)?.group;
      const run: CodeGroupNode[] = [];
      let next = index;

      // The blocks of this group from here on, the blank text between them skipped.
      while (group !== undefined && next < children.length) {
        const candidate = children[next];

        if (candidate === undefined) break;

        if (tabOf(candidate, tabs)?.group === group) run.push(candidate);
        else if (!isBlank(candidate)) break;

        next += 1;
      }

      if (group !== undefined && run.length >= 2) {
        const { label, remembered = false } = groups[group] ?? {};

        grouped.push({
          type: 'element',
          tagName: 'div',
          properties: {
            dataCodeGroup: group,
            ...(label === undefined ? {} : { dataCodeGroupLabel: label }),
            ...(remembered ? { dataCodeGroupRemembered: '' } : {}),
          },
          children: run.map((block) => ({
            type: 'element',
            tagName: 'div',
            properties: { dataLabel: tabOf(block, tabs)?.label },
            children: [block],
          })),
        });
        index = next;

        continue;
      }

      visit(child);
      grouped.push(child);
      index += 1;
    }

    parent.children = grouped;
  };

  return visit;
}
