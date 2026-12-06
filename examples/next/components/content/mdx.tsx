/**
 * MDX component registry: delegates standard typography, `<CodeBlock>`, `<CodeTabs>`, `<ImageZoom>` and `<CalloutAside>`
 * to `createNextMdxComponents` of `@figatellultimate/next16-kit/mdx`, adding the app's custom `<Archive>` and
 * `<TailwindDemo>` blocks.
 */
import { MDXContent } from '@content-collections/mdx/react';
import { createNextMdxComponents } from '@figatellultimate/next16-kit/mdx';
import { calloutLabelsFrom } from '@figatellultimate/ui';
import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import type { ComponentProps, ReactNode } from 'react';

import { localeInfo } from '#figatellultimate/locales';

import { routing } from '../../i18n/routing';
import { Archive } from '../blog/archive';
import { TailwindDemo } from './tailwind-demo';

const components = createNextMdxComponents({
  getLabels: async () => {
    const t = await getTranslations();

    return {
      code: { copy: t('ui.code.copy'), copied: t('ui.code.copied'), tabs: t('ui.code.tabs') },
      image: { open: (alt) => t('ui.image.open', { alt }), close: t('ui.image.close') },
      callouts: calloutLabelsFrom(t),
    };
  },
  getDir: async () => {
    const locale = await getLocale();

    return hasLocale(routing.locales, locale) ? localeInfo[locale].dir : undefined;
  },
  overrides: { Archive, TailwindDemo },
}) satisfies ComponentProps<typeof MDXContent>['components'];

/** Renders an entry's body, compiled by the delegated tool (`@content-collections/mdx`). */
export function Body({ code }: { readonly code: string }): ReactNode {
  return (
    <div data-slot="mdx">
      <MDXContent code={code} components={components} />
    </div>
  );
}
