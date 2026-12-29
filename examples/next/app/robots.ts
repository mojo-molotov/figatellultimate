/**
 * Crawler rules and absolute sitemap URL.
 *
 * Key design decision: crawlers stay out of the image optimizer. Its host counts every size of every picture it
 * converts against a monthly quota, and a crawler that follows each address of a `srcset` can use up much of it in one
 * visit. The pictures themselves, at their own addresses, stay open. Accepted cost: the pages' `<img>` tags only carry
 * converted addresses, so image search may show fewer of the site's pictures.
 */
import { toNextRobots } from '@figatellultimate/next16';

import { site } from '../site';

export default function robots(): ReturnType<typeof toNextRobots> {
  return toNextRobots(site, { disallow: ['/_next/image'] });
}
