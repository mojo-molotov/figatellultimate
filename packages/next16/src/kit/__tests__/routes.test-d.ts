import { describe, expectTypeOf, it } from 'vitest';

import type { OwnFeed } from '../create-site.js';
import type { NextErrorContextValue } from '../error-page.js';
import type { NextLocaleDocumentProps } from '../locale-document.js';
import type { NextArdRoutes, NextSiteAgents, NextSiteCore, SiteCoreTranslator } from '../routes.js';

type Core<A extends NextSiteAgents | undefined> = NextSiteCore<
  'fr',
  '',
  'pages',
  'nav',
  never,
  SiteCoreTranslator<'nav'>,
  unknown,
  A
>;

describe('createNextSiteCore', () => {
  it('has its ARD routes, by type, when given its agents: a route exports them with no check', () => {
    expectTypeOf<Core<NextSiteAgents>['ardRoutes']>().toEqualTypeOf<NextArdRoutes>();
    expectTypeOf<Core<NextSiteAgents>['hasAgents']>().toEqualTypeOf<true>();
  });

  it('has none without its agents: exporting them does not compile', () => {
    expectTypeOf<Core<undefined>['ardRoutes']>().toEqualTypeOf<undefined>();
    // @ts-expect-error -- no `agents`, no ARD route to export.
    expectTypeOf<Core<undefined>['ardRoutes']['ard']>().toBeObject();
  });
});

describe('OwnFeed', () => {
  it('narrows a feed by what the feed reads: another name, ignored, would give the whole blog', () => {
    expectTypeOf<OwnFeed['terms']>().toEqualTypeOf<
      Readonly<Partial<Record<'authors' | 'series' | 'tags', readonly string[] | undefined>>>
    >();
  });
});

describe('NextLocaleDocument', () => {
  it('requires the error labels its error page reads: never missing where no build would see it', () => {
    expectTypeOf<NextLocaleDocumentProps>().toHaveProperty('error').toEqualTypeOf<NextErrorContextValue>();
  });
});
