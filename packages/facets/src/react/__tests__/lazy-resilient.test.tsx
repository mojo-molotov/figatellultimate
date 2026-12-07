// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { lazyResilient } from '../index.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

  it('renders the custom fallback component when the dynamic import rejects', async () => {
    const Broken = lazyResilient(
      () => Promise.reject(new Error('ChunkLoadError')),
      () =>
        ({ label }: { readonly label: string }) => <p>unreachable {label}</p>,
      ({ label }) => <p>kept {label}</p>,
    );

    render(
      <Suspense fallback={<span>loading</span>}>
        <Broken label="list" />
      </Suspense>,
    );

    expect(await screen.findByText('kept list')).toBeDefined();
  });
});
