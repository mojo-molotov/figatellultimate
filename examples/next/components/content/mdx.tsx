/**
 * MDX component registry: combines `createMdxComponents` of `@figatellultimate/ui` with server-translated wrappers for
 * code blocks, code tabs, image zoom and callouts, plus the app's custom `<Archive>` and `<TailwindDemo>` blocks.
 */
import { MDXContent } from '@content-collections/mdx/react';
import type { CalloutKind } from '@figatellultimate/content-collections/config';
import { PROSE_IMAGE_SIZES } from '@figatellultimate/themes';
import {
  CalloutAside,
  CodeBlock,
  CodeTabs,
  createMdxComponents,
  ImageZoom,
  type CalloutAsideProps,
} from '@figatellultimate/ui';
import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import type { ComponentProps, ReactNode } from 'react';

import { localeInfo } from '#figatellultimate/locales';

import { routing } from '../../i18n/routing';
import { Archive } from '../blog/archive';
import { TailwindDemo } from './tailwind-demo';

async function Code(props: ComponentProps<'pre'>): Promise<ReactNode> {
  const t = await getTranslations('ui.code');

  return <CodeBlock {...props} labels={{ copy: t('copy'), copied: t('copied') }} />;
}

async function CodeGroup({ children }: { readonly children: ReactNode }): Promise<ReactNode> {
  const t = await getTranslations('ui.code');
  const locale = await getLocale();
  const dir = hasLocale(routing.locales, locale) ? localeInfo[locale].dir : undefined;

  return (
    <CodeTabs labels={{ list: t('tabs') }} {...(dir === undefined ? {} : { dir })}>
      {children}
    </CodeTabs>
  );
}

async function Zoom(props: ComponentProps<'img'>): Promise<ReactNode> {
  const t = await getTranslations('ui.image');

  return (
    <ImageZoom
      sizes={PROSE_IMAGE_SIZES}
      {...props}
      labels={{ openLabel: t('open', { alt: props.alt ?? '' }), close: t('close') }}
    />
  );
}

async function Aside(props: Omit<CalloutAsideProps, 'labels'>): Promise<ReactNode> {
  if (props['data-callout'] === undefined) return <aside {...props} />;

  const t = await getTranslations('ui.callout');
  const labels = {
    note: t('note'),
    tip: t('tip'),
    important: t('important'),
    warning: t('warning'),
    caution: t('caution'),
  } as const satisfies Record<CalloutKind, string>;

  return <CalloutAside {...props} labels={labels} />;
}

const components = createMdxComponents({
  codeGroup: CodeGroup,
  overrides: {
    pre: Code,
    img: Zoom,
    aside: Aside,
    Archive,
    TailwindDemo,
  },
}) satisfies ComponentProps<typeof MDXContent>['components'];

/** Renders an entry's body, compiled by the delegated tool (`@content-collections/mdx`). */
export function Body({ code }: { readonly code: string }): ReactNode {
  return (
    <div data-slot="mdx">
      <MDXContent code={code} components={components} />
    </div>
  );
}
