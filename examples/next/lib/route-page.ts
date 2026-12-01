/**
 * What every content route shares: delegates locale validation and base-prefixed URL resolution to
 * `createPageResolver` of `@figatellultimate/next16/routes`.
 */
import { createPageResolver, type ContentRouteParams } from '@figatellultimate/next16/routes';

import { locales } from '#figatellultimate/locales';
import { findByUrl, urlOf, type RouteBase, type UrlEntry } from '#figatellultimate/urls';

/** A content route's params: its locale, and its path below its base (absent at the base itself). */
export type RouteParams = ContentRouteParams;

const resolvePage = createPageResolver({ locales, urlOf, findByUrl });

/** The page a request finds under a route's base, if any. */
export function pageAt(params: Promise<RouteParams>, base: RouteBase): Promise<UrlEntry | undefined> {
  return resolvePage(params, base);
}
