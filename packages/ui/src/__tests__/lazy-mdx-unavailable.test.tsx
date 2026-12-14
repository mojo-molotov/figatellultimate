// @vitest-environment happy-dom
// Interactive MDX whose chunks fail to load: each entry degrades to static markup with matching slots.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LazyCodeBlock, LazyCodeTabs, LazyImageZoom } from '../lazy-mdx.js';

vi.mock('../code-block.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});
vi.mock('../code-tabs.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});
vi.mock('../image-zoom.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

afterEach(() => {
  cleanup();
});

describe('lazy MDX whose chunks fail to load', () => {
  it('degrades to static markup with matching slots instead of crashing @allure.label.severity:critical', async () => {
    const { container } = render(
      <>
        <LazyCodeBlock labels={{ copy: 'Copy', copied: 'Copied' }}>
          <code>pnpm add fig</code>
        </LazyCodeBlock>
        <LazyCodeTabs labels={{ list: 'Package manager' }} storageKey="pm">
          <div data-label="npm">npm i</div>
          <div data-label="pnpm">pnpm i</div>
        </LazyCodeTabs>
        <LazyImageZoom src="/fallback.jpg" alt="Fallback" labels={{ openLabel: 'Open', close: 'Close' }} />
      </>,
    );

    expect(await screen.findByText('pnpm add fig', { selector: 'code' })).toBeTruthy();
    expect(container.querySelector('[data-slot="code-block"] > pre[data-slot="code-block-pre"]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull();
    expect(container.querySelector('[data-slot="code-tabs"]')).not.toBeNull();
    expect(screen.getByText('npm i')).toBeTruthy();
    expect(screen.getByText('pnpm i')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Fallback' }).getAttribute('data-slot')).toBe('image-zoom-image');
  });
});
