// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation.js', () => ({
  usePathname: () => '/archive',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import { NextErrorPage, NextUiProvider } from '../index.js';

describe('@figatellultimate/next16/kit: error page', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders NextErrorPage using server-provided labels and homeUrl from NextUiProvider', () => {
    let retried = false;

    render(
      <NextUiProvider
        error={{
          homeUrl: '/en',
          labels: {
            title: 'Something went wrong',
            text: 'This page could not be rendered right now.',
            retry: 'Try again',
            home: 'Back to the home page',
          },
        }}
      >
        <NextErrorPage
          error={new Error('boom')}
          reset={() => {
            retried = true;
          }}
        />
      </NextUiProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to the home page' }).getAttribute('href')).toBe('/en');
    screen.getByRole('button', { name: 'Try again' }).click();
    expect(retried).toBe(true);
  });

  it('hands the caught error on unchanged when no labels reach NextErrorPage, never another one', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const caught = new Error('«la page a échoué»');
    let thrown: unknown;

    try {
      render(<NextErrorPage error={caught} reset={() => undefined} />);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBe(caught);
    spy.mockRestore();
  });
});
