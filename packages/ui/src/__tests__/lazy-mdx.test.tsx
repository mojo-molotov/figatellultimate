// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { LazyCodeBlock, LazyCodeTabs, LazyImageZoom } from '../lazy-mdx.js';

afterEach(() => {
  cleanup();
});

describe('lazy MDX fallbacks', () => {
  it('renders code and every tab panel once their chunks load', async () => {
    render(
      <>
        <LazyCodeBlock labels={{ copy: 'Copy', copied: 'Copied' }}>
          <code>npm install</code>
        </LazyCodeBlock>
        <LazyCodeTabs labels={{ list: 'Package manager' }}>
          <div data-label="npm">npm install</div>
          <div data-label="pnpm">pnpm install</div>
        </LazyCodeTabs>
      </>,
    );

    expect(await screen.findByText('npm install', { selector: 'code' })).toBeTruthy();
    expect(await screen.findByText('pnpm install')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Copy' })).toBeTruthy();
    expect(await screen.findByRole('tablist', { name: 'Package manager' })).toBeTruthy();
  });

  it('prerenders the tabs with only their first panel visible', async () => {
    const { renderToString } = await import('react-dom/server');

    const html = renderToString(
      <LazyCodeTabs labels={{ list: 'Package manager', tabs: { pnpm: 'PNPM' } }}>
        <div data-label="npm">npm install</div>
        <div data-label="pnpm">pnpm install</div>
      </LazyCodeTabs>,
    );

    expect(html).toMatch(/role="tab"[^>]*data-state="active"/);
    expect(html).toContain('PNPM');
    expect(html).toMatch(/<div(?=[^>]*data-slot="code-tabs-content")(?=[^>]*data-state="active")[^>]*>/);
    expect(html).toMatch(/<div(?=[^>]*data-slot="code-tabs-content")(?=[^>]*data-state="inactive")[^>]*>/);
  });

  it('renders the image once the zoom chunk loads', async () => {
    render(<LazyImageZoom src="/map.jpg" alt="Map" labels={{ openLabel: 'Open map', close: 'Close' }} />);

    expect((await screen.findByRole('img', { name: 'Map' })).getAttribute('src')).toBe('/map.jpg');

    await waitFor(() => {
      expect(screen.getByRole('img', { name: 'Map' }).getAttribute('data-slot')).toBe('image-zoom-image');
    });
  });
});
