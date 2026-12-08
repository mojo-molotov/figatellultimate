import { createTranslator } from 'use-intl';
import { describe, expectTypeOf, it } from 'vitest';

import type { AcceptedKeys, RequiredMessages } from '../required-messages.js';
import { createNextSiteCore, type NextSiteManifest } from '../routes.js';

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
});
