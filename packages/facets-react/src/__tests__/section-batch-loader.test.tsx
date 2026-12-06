// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { lazyResilient, loadSectionBatch } from '../index.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('loadSectionBatch', () => {
  it('validates heading and card items and rejects malformed payloads', async () => {
    const payload = [
      { kind: 'heading', key: 'guides', title: 'Guides' },
      { kind: 'card', key: '/docs/a', href: '/docs/a', title: 'A', description: 'Desc', image: '/a.png' },
      { kind: 'card', key: '/docs/b', href: '/docs/b', title: 'B' },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(
          new Response(JSON.stringify(url.includes('bad') ? [{ kind: 'unknown' }] : payload), { status: 200 }),
        ),
      ),
    );

    expect(await loadSectionBatch('/section-batches/docs/valid-1')).toEqual(payload);
    await expect(loadSectionBatch('/section-batches/docs/bad-1')).rejects.toThrow(/Invalid section batch payload/);
  });
});

describe('lazyResilient', () => {
  it('renders the picked component when the dynamic import succeeds', async () => {
    const Widget = lazyResilient(
      () => Promise.resolve({ Panel: ({ label }: { readonly label: string }) => <p>{label}</p> }),
      (module) => module.Panel,
    );

    render(
      <Suspense fallback={null}>
        <Widget label="Ready" />
      </Suspense>,
    );

    expect(await screen.findByText('Ready')).toBeDefined();
  });

  it('degrades to rendering nothing when the dynamic import rejects', async () => {
    const Broken = lazyResilient(
      () => Promise.reject(new Error('ChunkLoadError')),
      () => () => <p>unreachable</p>,
    );

    const { container } = render(
      <Suspense fallback={<span>loading</span>}>
        <Broken />
      </Suspense>,
    );

    await waitFor(() => {
      expect(container.innerHTML).toBe('');
    });
  });
});
