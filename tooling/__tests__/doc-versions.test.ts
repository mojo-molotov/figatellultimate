import { describe, expect, it } from 'vitest';

import { resolveDocVersionLinks, type DocVersion, type DocVersionLink } from '../doc-versions.ts';

describe('doc-versions', () => {
  const versions: readonly DocVersion[] = [
    { id: 'v2', label: '2.x', latest: true },
    { id: 'v1', label: '1.x', deprecated: true },
  ];

  it('uses unprefixed canonical URL for latest and attaches banner target to older versions', () => {
    const links: readonly DocVersionLink[] = resolveDocVersionLinks(versions, '/getting-started/');

    expect(links).toEqual([
      { id: 'v2', label: '2.x', href: '/docs/getting-started', isLatest: true, isDeprecated: false },
      {
        id: 'v1',
        label: '1.x',
        href: '/docs/v1/getting-started',
        isLatest: false,
        isDeprecated: true,
        bannerTargetHref: '/docs/getting-started',
      },
    ]);
  });

  it('prefixes the latest version when unprefixedLatest is false', () => {
    const links = resolveDocVersionLinks(versions, 'intro', '/guides', false);

    expect(links[0]?.href).toBe('/guides/v2/intro');
    expect(links[1]?.bannerTargetHref).toBe('/guides/v2/intro');
  });
});
