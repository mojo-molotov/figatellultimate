// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useReducedMotion } from '../use-reduced-motion.js';

function Probe() {
  const reduced = useReducedMotion();

  return <output>{reduced ? 'reduced' : 'motion'}</output>;
}

describe('useReducedMotion', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('reports the current prefers-reduced-motion media query @allure.label.tag:accessibility', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    render(<Probe />);

    expect(screen.getByRole('status').textContent).toBe('motion');
  });

  it('returns true when prefers-reduced-motion: reduce matches @allure.label.tag:accessibility', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    render(<Probe />);

    expect(screen.getByRole('status').textContent).toBe('reduced');
  });
});
