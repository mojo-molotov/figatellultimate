// @vitest-environment happy-dom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { lazyModule } from '../lazy-module.js';

/** The browser is idle when the test says so. */
let idle: (() => void)[] = [];

const settle = () =>
  act(async () => {
    for (const run of idle.splice(0)) run();

    await Promise.resolve();
  });

beforeEach(() => {
  idle = [];
  vi.stubGlobal('requestIdleCallback', (run: () => void) => idle.push(run));
  vi.stubGlobal('cancelIdleCallback', () => undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A module over a connection that is down until `restore()`, and a component that says what it has of it. */
function outage() {
  let down = true;

  const load = vi.fn(() =>
    down ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve({ name: 'the menus' }),
  );

  const { preload, useModule } = lazyModule(load);

  function Reader({ id }: { readonly id: string }) {
    const module = useModule();

    return <p data-testid={id}>{module === undefined ? 'waiting' : module === 'failed' ? 'failed' : module.name}</p>;
  }

  return {
    load,
    preload,
    Reader,
    restore: () => {
      down = false;
    },
  };
}

const said = (id: string) => screen.getByTestId(id).textContent;

describe('lazyModule', () => {
  it('keeps a failure to the component that asked: one drawn later waits, tries again, and serves both', async () => {
    const { Reader, restore } = outage();
    const { rerender } = render(<Reader key="a" id="a" />);

    expect(said('a')).toBe('waiting');
    await settle();
    expect(said('a')).toBe('failed');

    restore();
    rerender(
      <>
        <Reader key="a" id="a" />
        <Reader key="b" id="b" />
      </>,
    );
    expect(said('b')).toBe('waiting');
    await settle();
    expect([said('a'), said('b')]).toEqual(['the menus', 'the menus']);
  });

  it('forgets a preload that failed: the component drawn next waits for its own attempt', async () => {
    const { Reader, preload, restore } = outage();

    await expect(preload()).rejects.toThrow('Failed to fetch');
    restore();
    render(<Reader id="a" />);
    expect(said('a')).toBe('waiting');
    await settle();
    expect(said('a')).toBe('the menus');
  });

  it.each([
    ['is served by its own attempt', true, 'the menus'],
    ['fails once its own attempt has', false, 'failed'],
  ])('a component drawn during a preload that fails %s', async (_, restored, expected) => {
    const { Reader, load, preload, restore } = outage();
    const ahead = expect(preload()).rejects.toThrow('Failed to fetch');

    if (restored) restore();

    render(<Reader id="a" />);
    await settle();
    await ahead;
    expect(said('a')).toBe(expected);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('loads once for all, and is there at once for a component drawn after', async () => {
    const { Reader, load, restore } = outage();

    restore();
    render(
      <>
        <Reader id="a" />
        <Reader id="b" />
      </>,
    );
    await settle();
    render(<Reader id="c" />);
    expect([said('a'), said('b'), said('c')]).toEqual(['the menus', 'the menus', 'the menus']);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
