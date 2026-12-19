/**
 * Server-side MDX component factory for Next.js 16: wires `@figatellultimate/ui`'s `createMdxComponents` with
 * server-translated `<CodeBlock>`, `<CodeTabs>`, `<ImageZoom>` (with `PROSE_IMAGE_SIZES`), and `<CalloutAside>`.
 *
 * Key design decisions:
 *     - Render code blocks through a direct client reference. A lazy boundary per highlighted block adds
 *       hydration work on long pages. The preformatted code is still in the initial document.
 *     - A remembered group of tabs (the package manager) keeps the reader's choice under a key of its own, so two
 *       remembered groups never overwrite each other; any other group keeps it to its block.
 *
 * Invariants, checked by `kit-site.test.tsx`:
 *     - A group's tab list is named by the group's label, else by the translated `code.tabs`.
 */
import { PROSE_IMAGE_SIZES } from '@figatellultimate/themes';
import {
  CalloutAside,
  CodeBlock,
  CODE_TABS_STORAGE_KEY,
  createMdxComponents,
  LazyCodeTabs,
  LazyImageZoom,
  type BaseMdxComponents,
  type CalloutAsideProps,
  type CodeGroupProps,
  type MdxHeadingLevel,
} from '@figatellultimate/ui';
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react';

/** Localized labels required by `createNextMdxComponents`. */
export interface NextMdxLabels {
  /** Labels for `<CodeBlock>` and `<CodeTabs>`; `tabs` names a group of tabs without a label of its own. */
  readonly code: {
    readonly copy: string;
    readonly copied: string;
    readonly tabs: string;
  };
  /** Labels for `<ImageZoom>`. */
  readonly image: {
    readonly open: (alt: string) => string;
    readonly close: string;
  };
  /** Labels keyed by callout kind (e.g. from `calloutLabelsFrom(t)`). */
  readonly callouts: Readonly<Partial<Record<string, string>>>;
  /** Translates a configured group's list label, or one tab when given its stable marker. */
  readonly translateGroup?: ((group: string, tab?: string) => string | undefined) | undefined;
}

/** Options of `createNextMdxComponents`. */
export interface NextMdxComponentOptions<Extra extends Readonly<Record<string, unknown>> = BaseMdxComponents> {
  /** Resolves localized code, image zoom and callout labels on the server. */
  readonly getLabels: () => Promise<NextMdxLabels> | NextMdxLabels;
  /** Optional resolver returning the active locale's writing direction for `<CodeTabs>`. */
  readonly getDir?: (() => Promise<'ltr' | 'rtl' | undefined> | 'ltr' | 'rtl' | undefined) | undefined;
  /** Responsive `sizes` attribute passed to `<ImageZoom>` (defaults to `PROSE_IMAGE_SIZES`). */
  readonly imageSizes?: string | undefined;
  /** The heading levels whose headings link to themselves (e.g. `[2, 3, 4]`). Default: none. */
  readonly headingLinks?: readonly MdxHeadingLevel[] | undefined;
  /** Additional custom MDX shortcodes or element overrides (e.g. `{ Archive, Demo }`). */
  readonly overrides?: Extra | undefined;
}

/** Core interactive MDX element overrides built by `createNextMdxComponents`. */
export type NextMdxCoreComponents = {
  readonly pre: (props: ComponentProps<'pre'>) => Promise<ReactNode>;
  readonly img: (props: ComponentProps<'img'>) => Promise<ReactNode>;
  readonly aside: (props: Omit<CalloutAsideProps, 'labels'>) => Promise<ReactNode>;
};

function translatedTabsOf(
  children: ReactNode,
  translate: ((tab: string) => string | undefined) | undefined,
): Readonly<Record<string, string>> | undefined {
  if (translate === undefined) return undefined;

  const tabs: Record<string, string> = {};

  for (const child of Children.toArray(children)) {
    if (!isValidElement<{ readonly 'data-label'?: unknown }>(child)) continue;

    const label = child.props['data-label'];

    if (typeof label === 'string' && label !== '') tabs[label] = translate(label) ?? label;
  }

  return tabs;
}

/**
 * Builds the complete MDX component map for a Next.js 16 app: standard `data-slot="mdx-*"` typography elements,
 * `<CodeBlock>`, `<CodeTabs>`, `<ImageZoom>`, `<CalloutAside>`, and any app-specific custom components.
 *
 * @param options - Server label resolver, optional direction resolver, image sizes, the heading levels linking to
 *   themselves, and custom overrides.
 * @returns MDX component registry ready for `@content-collections/mdx/react` or `@mdx-js/react`.
 *
 * @example
 * const components = createNextMdxComponents({
 *   getLabels: async () => {
 *     const t = await getTranslations();
 *     return {
 *       code: { copy: t('ui.code.copy'), copied: t('ui.code.copied'), tabs: t('ui.code.tabs') },
 *       image: { open: (alt) => t('ui.image.open', { alt }), close: t('ui.image.close') },
 *       callouts: calloutLabelsFrom(t),
 *     };
 *   },
 * });
 */
export function createNextMdxComponents<Extra extends Readonly<Record<string, unknown>> = BaseMdxComponents>({
  getLabels,
  getDir,
  imageSizes = PROSE_IMAGE_SIZES,
  headingLinks,
  overrides,
}: NextMdxComponentOptions<Extra>): BaseMdxComponents & NextMdxCoreComponents & Extra {
  async function Code(props: ComponentProps<'pre'>): Promise<ReactNode> {
    const { code } = await getLabels();

    return <CodeBlock {...props} labels={{ copy: code.copy, copied: code.copied }} />;
  }

  async function CodeGroup({ children, group, label, remembered }: CodeGroupProps): Promise<ReactNode> {
    const { code, translateGroup } = await getLabels();
    const dir = getDir === undefined ? undefined : await getDir();

    const tabs = translatedTabsOf(
      children,
      translateGroup === undefined ? undefined : (tab) => translateGroup(group, tab),
    );

    return (
      <LazyCodeTabs
        labels={{
          list: translateGroup?.(group) ?? label ?? code.tabs,
          ...(tabs === undefined ? {} : { tabs }),
        }}
        storageKey={remembered ? `${CODE_TABS_STORAGE_KEY}-${group}` : null}
        {...(dir === undefined ? {} : { dir })}
      >
        {children}
      </LazyCodeTabs>
    );
  }

  async function Zoom(props: ComponentProps<'img'>): Promise<ReactNode> {
    const { image } = await getLabels();

    return (
      <LazyImageZoom
        sizes={imageSizes}
        {...props}
        labels={{ openLabel: image.open(props.alt ?? ''), close: image.close }}
      />
    );
  }

  async function Aside(props: Omit<CalloutAsideProps, 'labels'>): Promise<ReactNode> {
    if (props['data-callout'] === undefined) return <aside {...props} />;

    const { callouts } = await getLabels();

    return <CalloutAside {...props} labels={callouts} />;
  }

  const core: NextMdxCoreComponents = {
    pre: Code,
    img: Zoom,
    aside: Aside,
  };

  return createMdxComponents({
    codeGroup: CodeGroup,
    headingLinks,
    overrides: Object.assign({}, core, overrides),
  });
}
