import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { LazyCodeTabs } from '../lazy-mdx.js';

describe('lazy MDX on the server', () => {
  it('prerenders the tabs with only their first panel visible', () => {
    const html = renderToString(
      createElement(LazyCodeTabs, {
        labels: { list: 'Package manager', tabs: { pnpm: 'PNPM' } },
        children: [
          createElement('div', { 'data-label': 'npm', key: 'npm' }, 'npm install'),
          createElement('div', { 'data-label': 'pnpm', key: 'pnpm' }, 'pnpm install'),
        ],
      }),
    );

    expect(html).toMatch(/role="tab"[^>]*data-state="active"/);
    expect(html).toContain('PNPM');
    expect(html).toMatch(/<div(?=[^>]*data-slot="code-tabs-content")(?=[^>]*data-state="active")[^>]*>/);
    expect(html).toMatch(/<div(?=[^>]*data-slot="code-tabs-content")(?=[^>]*data-state="inactive")[^>]*>/);
  });
});
