/**
 * Default MDX slot component registry for `@figatellultimate/themes`: maps every standard Markdown HTML element to its
 * `data-slot="mdx-*"` counterpart, routes internal links through `LinkProvider`, wraps tables in `ScrollRegion`, and
 * optionally dispatches `div[data-code-group]` and `aside[data-callout]`.
 *
 * Key design decision: a heading of a level listed in `headingLinks` links to itself, its text the link's name
 * (`<h2 id><a data-slot="mdx-a" href="#id">`), when it has an id. The links are drawn when rendering, not compiled
 * into the MDX, so that one page can do without them (a site's home) while another keeps them, with no plugin per
 * page; none by default. A heading already containing an interactive element keeps its content unwrapped, avoiding
 * nested links and an invalid accessibility tree.
 *
 * An image in a link is marked (`data-linked`): one that zooms is a button, which a link may not hold and which would
 * take its click. The mark is an attribute, so that an app's own `img` may read it or let it pass.
 *
 * Invariants, checked by `ui-helpers.test.tsx`:
 *     - A heading links to itself only at a listed level, and only with an id and no interactive descendant.
 */
import { Children, cloneElement, isValidElement, type ComponentProps, type ComponentType, type ReactNode } from 'react';

import { CalloutAside } from './callout.js';
import { Link } from './link.js';
import { ScrollRegion } from './scroll-region.js';

type CodeGroupDivProps = ComponentProps<'div'> & {
  readonly 'data-code-group'?: string | undefined;
  readonly 'data-code-group-label'?: string | undefined;
  readonly 'data-code-group-remembered'?: string | boolean | undefined;
};

/** What the component of a `div[data-code-group]` receives: its tabs, and the group they belong to. */
export interface CodeGroupProps {
  readonly children: ReactNode;
  /** The group's name, e.g. `package-manager`. */
  readonly group: string;
  /** The tab list's accessible name, when the group has its own. */
  readonly label?: string | undefined;
  /** The reader's choice is kept for the whole site, as for the package manager. */
  readonly remembered: boolean;
}

/** A heading level a section heading can link to itself at, `2` for `h2`. */
export type MdxHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Optional overrides passed to `createMdxComponents`. */
export interface MdxComponentsOptions {
  /** The heading levels whose headings link to themselves (e.g. `[2, 3, 4]`). Default: none. */
  readonly headingLinks?: readonly MdxHeadingLevel[] | undefined;
  /** Component rendering `<div data-code-group>` (e.g. a translated `<CodeTabs>` wrapper). */
  readonly codeGroup?: ComponentType<CodeGroupProps> | undefined;
  /** Localized callout labels for `<aside data-callout="…">` when no custom `aside` override is provided. */
  readonly calloutLabels?: Readonly<Partial<Record<string, string>>> | undefined;
  /** Custom MDX element overrides (`pre`, `img`, `aside`, shortcodes, etc.). */
  readonly overrides?: Readonly<Record<string, ComponentType<never>>> | undefined;
}

/** Base MDX component map returned by `createMdxComponents` (`type` so it satisfies `MDXComponents`'s index signature). */
export type BaseMdxComponents = {
  readonly h1: (props: ComponentProps<'h1'>) => ReactNode;
  readonly h2: (props: ComponentProps<'h2'>) => ReactNode;
  readonly h3: (props: ComponentProps<'h3'>) => ReactNode;
  readonly h4: (props: ComponentProps<'h4'>) => ReactNode;
  readonly h5: (props: ComponentProps<'h5'>) => ReactNode;
  readonly h6: (props: ComponentProps<'h6'>) => ReactNode;
  readonly p: (props: ComponentProps<'p'>) => ReactNode;
  readonly a: (props: ComponentProps<'a'>) => ReactNode;
  readonly ul: (props: ComponentProps<'ul'>) => ReactNode;
  readonly ol: (props: ComponentProps<'ol'>) => ReactNode;
  readonly li: (props: ComponentProps<'li'>) => ReactNode;
  readonly blockquote: (props: ComponentProps<'blockquote'>) => ReactNode;
  readonly table: (props: ComponentProps<'table'>) => ReactNode;
  readonly tr: (props: ComponentProps<'tr'>) => ReactNode;
  readonly th: (props: ComponentProps<'th'>) => ReactNode;
  readonly td: (props: ComponentProps<'td'>) => ReactNode;
  readonly hr: (props: ComponentProps<'hr'>) => ReactNode;
  readonly code: (props: ComponentProps<'code'>) => ReactNode;
  readonly div: (props: CodeGroupDivProps) => ReactNode;
  readonly aside: (props: ComponentProps<'aside'>) => ReactNode;
};

const INTERACTIVE = new Set(['a', 'button', 'input', 'select', 'summary', 'textarea']);

function hasInteractiveDescendant(node: ReactNode): boolean {
  return Children.toArray(node).some((child) => {
    if (!isValidElement<{ readonly href?: unknown; readonly children?: ReactNode }>(child)) return false;

    if (typeof child.props.href === 'string' || (typeof child.type === 'string' && INTERACTIVE.has(child.type))) {
      return true;
    }

    return hasInteractiveDescendant(child.props.children);
  });
}

/** Whether an image is in what a link holds, however deep: `img` is the component rendering them. */
function holdsImage(node: ReactNode, img: unknown): boolean {
  if (Array.isArray(node)) return node.some((child: ReactNode) => holdsImage(child, img));

  if (!isValidElement<{ readonly children?: ReactNode }>(node)) return false;

  return node.type === 'img' || node.type === img || holdsImage(node.props.children, img);
}

/**
 * What a link holds, each image marked `data-linked`. What holds none is given back as it is: a component may accept
 * a single child only, or read the type of what it is given.
 */
function withLinkedImages(node: ReactNode, img: unknown): ReactNode {
  if (!holdsImage(node, img)) return node;

  if (!isValidElement<{ readonly 'data-linked'?: string; readonly children?: ReactNode }>(node))
    return Children.map(node, (child) => withLinkedImages(child, img));

  return node.type === 'img' || node.type === img
    ? cloneElement(node, { 'data-linked': '' })
    : cloneElement(node, undefined, withLinkedImages(node.props.children, img));
}

/**
 * Builds the standard `data-slot="mdx-*"` component map for MDX content, merged with app-specific interactive wrappers
 * (`pre`, `img`, `aside`, `codeGroup`, shortcodes).
 *
 * @param options - Optional `codeGroup`, `calloutLabels`, the heading levels linking to themselves, and additional
 *   component overrides.
 * @returns MDX component registry ready for `@content-collections/mdx/react` or `@mdx-js/react`.
 *
 * @example
 * const components = createMdxComponents({ codeGroup: CodeGroup, headingLinks: [2, 3], overrides: { pre: Code } });
 */
export function createMdxComponents<Extra extends Readonly<Record<string, unknown>> = BaseMdxComponents>(
  options: {
    readonly codeGroup?: ComponentType<CodeGroupProps> | undefined;
    readonly calloutLabels?: Readonly<Partial<Record<string, string>>> | undefined;
    readonly headingLinks?: readonly MdxHeadingLevel[] | undefined;
    readonly overrides?: Extra | undefined;
  } = {},
): BaseMdxComponents & Extra {
  const { codeGroup: CodeGroup, calloutLabels, headingLinks = [], overrides } = options;

  const linked = (children: ReactNode): ReactNode => withLinkedImages(children, overrides?.['img']);

  /** A heading's content: a link to itself at a listed level with a visible id, its own children otherwise. */
  const titled = (level: MdxHeadingLevel, { id, className, children }: ComponentProps<'h2'>): ReactNode =>
    headingLinks.includes(level) &&
    id !== undefined &&
    id !== '' &&
    className?.split(/\s+/).includes('sr-only') !== true &&
    !hasInteractiveDescendant(children) ? (
      <a data-slot="mdx-a" href={`#${id}`}>
        {linked(children)}
      </a>
    ) : (
      children
    );

  const base: BaseMdxComponents = {
    h1: (props) => <h1 data-slot="mdx-h1" {...props} />,
    h2: (props) => (
      <h2 data-slot="mdx-h2" {...props}>
        {titled(2, props)}
      </h2>
    ),
    h3: (props) => (
      <h3 data-slot="mdx-h3" {...props}>
        {titled(3, props)}
      </h3>
    ),
    h4: (props) => (
      <h4 data-slot="mdx-h4" {...props}>
        {titled(4, props)}
      </h4>
    ),
    h5: (props) => (
      <h5 data-slot="mdx-h5" {...props}>
        {titled(5, props)}
      </h5>
    ),
    h6: (props) => (
      <h6 data-slot="mdx-h6" {...props}>
        {titled(6, props)}
      </h6>
    ),
    p: (props) => <p data-slot="mdx-p" {...props} />,
    a: ({ href, children, ...props }) =>
      href?.startsWith('/') === true && !href.startsWith('//') ? (
        <Link data-slot="mdx-a" href={href} {...props}>
          {linked(children)}
        </Link>
      ) : (
        <a data-slot="mdx-a" href={href} {...props}>
          {linked(children)}
        </a>
      ),
    ul: (props) => <ul data-slot="mdx-ul" {...props} />,
    ol: (props) => <ol data-slot="mdx-ol" {...props} />,
    li: (props) => <li data-slot="mdx-li" {...props} />,
    blockquote: (props) => <blockquote data-slot="mdx-blockquote" {...props} />,
    table: (props) => (
      <ScrollRegion data-slot="mdx-table">
        <table {...props} />
      </ScrollRegion>
    ),
    tr: (props) => <tr data-slot="mdx-tr" {...props} />,
    th: (props) => <th data-slot="mdx-th" {...props} />,
    td: (props) => <td data-slot="mdx-td" {...props} />,
    hr: (props) => <hr data-slot="mdx-hr" {...props} />,
    code: (props) => <code data-slot="mdx-code" {...props} />,
    div: ({
      'data-code-group': group,
      'data-code-group-label': label,
      'data-code-group-remembered': remembered,
      ...props
    }) =>
      group === undefined || CodeGroup === undefined ? (
        <div {...props} />
      ) : (
        <CodeGroup group={group} label={label} remembered={remembered !== undefined && remembered !== false}>
          {props.children}
        </CodeGroup>
      ),
    aside: (props) =>
      calloutLabels === undefined ? <aside {...props} /> : <CalloutAside {...props} labels={calloutLabels} />,
  };

  return Object.assign({}, base, overrides);
}
