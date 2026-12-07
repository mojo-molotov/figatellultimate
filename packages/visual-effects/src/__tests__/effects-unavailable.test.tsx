// @vitest-environment happy-dom
// A chunk that fails to load, at the network's edge: the sparkles' module rejects its import, as a deploy that
// replaced it would.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Effects } from '../effects.js';

vi.mock('../sparkles.js', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

/** A media query that always holds: a mouse, and room for margins. */
class Holds extends EventTarget implements MediaQueryList {
  readonly matches = true;
  onchange: MediaQueryList['onchange'] = null;
  constructor(readonly media: string) {
    super();
  }
  // The deprecated listeners, never called by the component.
  addListener(): void {
    return undefined;
  }
  removeListener(): void {
    return undefined;
  }
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Effects whose chunk fails to load', () => {
  it('renders nothing for that effect, the other effect and the page kept', async () => {
    // A mouse and room for margins: both effects asked for.
    vi.spyOn(window, 'matchMedia').mockImplementation((media) => new Holds(media));
    render(
      <main>
        <p>«Contenu»</p>
        <Effects />
      </main>,
    );

    await waitFor(() => {
      expect(document.querySelector('[data-slot="cursor-glow"]')).not.toBeNull();
    });
    expect(document.querySelector('[data-slot="sparkles"]')).toBeNull();
    expect(screen.getByText('«Contenu»')).toBeDefined();
  });
});
