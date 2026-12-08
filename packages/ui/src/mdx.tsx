/**
 * Default MDX slot component registry for `@figatellultimate/themes`: maps every standard Markdown HTML element to its
 * `data-slot="mdx-*"` counterpart, routes internal links through `LinkProvider`, wraps tables in `ScrollRegion`, and
 * optionally dispatches `div[data-code-group]` and `aside[data-callout]`.
 */
import type { ComponentProps, ComponentType, ReactNode } from 'react';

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

/** Optional overrides passed to `createMdxComponents`. */
export interface MdxComponentsOptions {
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

/**
 * Builds the standard `data-slot="mdx-*"` component map for MDX content, merged with app-specific interactive wrappers
 * (`pre`, `img`, `aside`, `codeGroup`, shortcodes).
 *
 * @param options - Optional `codeGroup`, `calloutLabels`, and additional component overrides.
 * @returns MDX component registry ready for `@content-collections/mdx/react` or `@mdx-js/react`.
 *
 * @example
 * const components = createMdxComponents({ codeGroup: CodeGroup, overrides: { pre: Code } });
 */
export function createMdxComponents<Extra extends Readonly<Record<string, unknown>> = BaseMdxComponents>(
  options: {
    readonly codeGroup?: ComponentType<CodeGroupProps> | undefined;
    readonly calloutLabels?: Readonly<Partial<Record<string, string>>> | undefined;
    readonly overrides?: Extra | undefined;
  } = {},
): BaseMdxComponents & Extra {
  const { codeGroup: CodeGroup, calloutLabels, overrides } = options;
  const base: BaseMdxComponents = {
    h1: (props) => <h1 data-slot="mdx-h1" {...props} />,
    h2: (props) => <h2 data-slot="mdx-h2" {...props} />,
    h3: (props) => <h3 data-slot="mdx-h3" {...props} />,
    h4: (props) => <h4 data-slot="mdx-h4" {...props} />,
    h5: (props) => <h5 data-slot="mdx-h5" {...props} />,
    h6: (props) => <h6 data-slot="mdx-h6" {...props} />,
    p: (props) => <p data-slot="mdx-p" {...props} />,
    a: ({ href, ...props }) =>
      href?.startsWith('/') === true && !href.startsWith('//') ? (
        <Link data-slot="mdx-a" href={href} {...props} />
      ) : (
        <a data-slot="mdx-a" href={href} {...props} />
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
