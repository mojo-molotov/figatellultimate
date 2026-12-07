import { describe, expectTypeOf, it } from 'vitest';

import { defineFeature, defineFeatures } from '../../features/define.js';
import { resolve } from '../resolve.js';

const registry = defineFeatures([
  defineFeature({ id: 'pages', kind: 'section', summary: 'Free pages' }),
  defineFeature({ id: 'search', kind: 'addon', summary: 'Local search' }),
]);

describe('resolve', () => {
  it('types the planned features as the registry’s ids', () => {
    const result = resolve(registry, { name: 'site', features: ['pages'], locales: ['fr'] }, {});

    if (result.ok) {
      expectTypeOf(result.value.features).toEqualTypeOf<readonly ('pages' | 'search')[]>();
      expectTypeOf(result.value.implied[0]?.by).toEqualTypeOf<'pages' | 'search' | undefined>();
    }
  });
});
