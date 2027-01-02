import { THEME_APPEARANCE } from '@figatellultimate/themes';
import { createTranslator } from 'use-intl';
import { describe, expectTypeOf, it } from 'vitest';

import type { BlogStaticLabelKey } from '../create-blog.js';
import type { SectionsStaticLabelKey } from '../create-sections.js';
import { createNextSite, type SiteStaticLabelKey } from '../create-site.js';
import { blogUiMessageSchema, sectionsUiMessageSchema, siteUiMessageSchema } from '../messages.js';
import type { AcceptedKeys, RequiredMessages } from '../required-messages.js';
import {
  createNextSiteCore,
  type BlogRoutesStaticLabelKey,
  type NextSiteManifest,
  type SiteCoreStaticLabelKey,
} from '../routes.js';

const complete = { ui: { llms: { summary: 'Summary', docs: 'Docs' }, skip: 'Skip' } } as const;
const lacking = { ui: { llms: { summary: 'Summary' }, skip: 'Skip' } } as const;
const t = createTranslator({ locale: 'en', messages: complete });
const u = createTranslator({ locale: 'en', messages: lacking });

declare const manifest: NextSiteManifest<'en', '', 'pages', 'ui.skip', never>;

const coreOptions = <T>(translator: T) =>
  ({
    site: { origin: 'https://example.com', defaultLocale: 'en' },
    i18n: {
      getTranslations: () => Promise.resolve(translator),
      getLocale: () => Promise.resolve('en'),
      compileFor: () => Promise.resolve(undefined),
    },
    toMarkdown: (body: string) => body,
  }) as const;

describe('required messages', () => {
  it('reads the keys a use-intl translator accepts from its messages', () => {
    expectTypeOf<AcceptedKeys<typeof t>>().toEqualTypeOf<'ui.llms.summary' | 'ui.llms.docs' | 'ui.skip'>();
  });

  it('names the keys a translator lacks, and asks nothing of a complete or loose one', () => {
    expectTypeOf<RequiredMessages<typeof u, 'ui.llms.docs' | 'ui.skip'>>().toEqualTypeOf<{
      readonly missingMessages: 'ui.llms.docs';
    }>();
    expectTypeOf<RequiredMessages<typeof t, 'ui.llms.docs'>>().toEqualTypeOf<unknown>();
    expectTypeOf<RequiredMessages<(key: string) => string, 'ui.llms.docs'>>().toEqualTypeOf<unknown>();
  });

  it('fails a factory’s call when the app’s messages lack a key it reads', () => {
    createNextSiteCore(manifest, coreOptions(t));
    // @ts-expect-error -- `ui.llms.docs` is missing from the messages: the render would fail on it.
    createNextSiteCore(manifest, coreOptions(u));
  });

  it('satisfies site, blog, and sections required keys when composing kit message schema fragments', () => {
    const siteT = createTranslator({ locale: 'en', messages: { ui: siteUiMessageSchema } });

    const sectionsT = createTranslator({
      locale: 'en',
      messages: { ui: { ...siteUiMessageSchema, ...sectionsUiMessageSchema } },
    });

    const blogT = createTranslator({
      locale: 'en',
      messages: { nav: { blog: '' }, ui: { ...siteUiMessageSchema, ...blogUiMessageSchema } },
    });

    const fullT = createTranslator({
      locale: 'en',
      messages: {
        nav: { blog: '' },
        ui: { ...siteUiMessageSchema, ...blogUiMessageSchema, ...sectionsUiMessageSchema },
      },
    });

    type SiteKeys = SiteCoreStaticLabelKey | SiteStaticLabelKey | 'ui.image.open';
    type SectionKeys = SectionsStaticLabelKey | 'ui.section.nav' | 'ui.section.progress';
    type BlogKeys =
      | BlogRoutesStaticLabelKey
      | BlogStaticLabelKey
      | 'ui.article.reading'
      | 'ui.article.updated'
      | 'ui.folder.more'
      | 'ui.series.badge'
      | 'ui.series.nav'
      | 'ui.series.progress';

    expectTypeOf<RequiredMessages<typeof siteT, SiteKeys>>().toEqualTypeOf<unknown>();
    expectTypeOf<RequiredMessages<typeof sectionsT, SiteKeys | SectionKeys>>().toEqualTypeOf<unknown>();
    expectTypeOf<RequiredMessages<typeof blogT, SiteKeys | BlogKeys>>().toEqualTypeOf<unknown>();
    expectTypeOf<RequiredMessages<typeof fullT, SiteKeys | BlogKeys | SectionKeys>>().toEqualTypeOf<unknown>();
    expectTypeOf(siteT).toBeFunction();
    expectTypeOf(sectionsT).toBeFunction();
    expectTypeOf(blogT).toBeFunction();
    expectTypeOf(fullT).toBeFunction();
  });

  it('types custom palettes beside or instead of shipped ones without requiring unused shipped palette keys', () => {
    const compile = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({
      key,
      message: '',
    });

    const fullT = createTranslator({ locale: 'en', messages: { ui: siteUiMessageSchema } });

    const core = createNextSiteCore(manifest, {
      site: { origin: 'https://example.com', defaultLocale: 'en' },
      i18n: {
        getTranslations: () => Promise.resolve(fullT),
        getLocale: () => Promise.resolve('en'),
        compileFor: () => Promise.resolve(compile),
      },
      toMarkdown: (body: string) => body,
    });

    // Custom palette beside the shipped ones keeps ownPalette and translator typed.
    createNextSite(core, {
      appearance: {
        ...THEME_APPEARANCE,
        palettes: [
          ...THEME_APPEARANCE.palettes,
          { name: 'bavella', label: (tr) => tr('ui.appearance.trigger'), stylesheet: '/palettes/bavella.css' },
        ],
      },
      mdx: { render: () => null },
    });

    // Replacing all shipped palettes omits ui.appearance.{maquis,calanque,scandola} from required messages.
    const { trigger, layouts, centered, full, brightness, system, light, dark, colors, close } =
      siteUiMessageSchema.appearance;

    const customOnlyT = createTranslator({
      locale: 'en',
      messages: {
        ui: {
          ...siteUiMessageSchema,
          appearance: { trigger, layouts, centered, full, brightness, system, light, dark, colors, close },
        },
      },
    });

    const customOnlyCore = createNextSiteCore(manifest, {
      site: { origin: 'https://example.com', defaultLocale: 'en' },
      i18n: {
        getTranslations: () => Promise.resolve(customOnlyT),
        getLocale: () => Promise.resolve('en'),
        compileFor: () => Promise.resolve(compile),
      },
      toMarkdown: (body: string) => body,
    });

    createNextSite(customOnlyCore, {
      appearance: {
        layouts: ['maquis', 'scandola'],
        palettes: [{ name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css' }],
        ownPalette: { maquis: 'bavella', scandola: 'bavella' },
      },
      mdx: { render: () => null },
    });

    createNextSite(customOnlyCore, {
      appearance: {
        layouts: ['maquis', 'scandola'],
        palettes: [{ name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css' }],
        // @ts-expect-error -- ownPalette must point to a declared palette name, not an omitted shipped palette.
        ownPalette: { maquis: 'bavella', scandola: 'scandola' },
      },
      mdx: { render: () => null },
    });

    createNextSite(core, {
      appearance: {
        layouts: ['maquis', 'scandola'],
        palettes: [
          { name: 'bavella', label: (tr) => tr('ui.appearance.trigger'), stylesheet: '/palettes/bavella.css' },
        ],
        // @ts-expect-error -- ownPalette rejects undeclared shipped palettes even when the translator has full siteUiMessageSchema.
        ownPalette: { maquis: 'bavella', scandola: 'scandola' },
      },
      mdx: { render: () => null },
    });

    createNextSite(core, {
      appearance: {
        layouts: ['maquis', 'scandola'],
        palettes: ['maquis', { name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css' }],
        // @ts-expect-error -- ownPalette rejects shipped palettes omitted from a mixed palettes array.
        ownPalette: { maquis: 'maquis', scandola: 'scandola' },
      },
      mdx: { render: () => null },
    });

    // @ts-expect-error -- including a shipped palette requires its ui.appearance.<name> message key.
    createNextSite(customOnlyCore, {
      appearance: {
        layouts: ['maquis', 'scandola'],
        palettes: ['maquis', { name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css' }],
        ownPalette: { maquis: 'maquis', scandola: 'bavella' },
      },
      mdx: { render: () => null },
    });
  });
});
