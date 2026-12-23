// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CODE_TABS_STORAGE_KEY, CodeTabs } from '../index.js';
import { denyStorage } from './denied-storage.js';

const LABELS = { list: '«gestionnaire»' };

/** A block of variants, one per label. */
function Block({
  name,
  labels,
  dir,
  storageKey,
}: {
  readonly name: string;
  readonly labels: readonly string[];
  readonly dir?: 'ltr' | 'rtl';
  readonly storageKey?: string | null;
}) {
  return (
    <section aria-label={name} {...(dir === undefined ? {} : { dir })}>
      <CodeTabs
        labels={LABELS}
        {...(dir === undefined ? {} : { dir })}
        {...(storageKey === undefined ? {} : { storageKey })}
      >
        {labels.map((label) => (
          <div key={label} data-label={label}>
            <pre>{`${label} install`}</pre>
          </div>
        ))}
      </CodeTabs>
    </section>
  );
}

const block = (name: string) => within(screen.getByRole('region', { name }));

const selected = (name: string): string | undefined =>
  block(name)
    .getAllByRole('tab')
    .find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent ?? undefined;

/** What a block shows: its active panel's code. */
const shown = (name: string): string | undefined =>
  screen.getByRole('region', { name }).querySelector('[data-slot="code-tabs-content"][data-state="active"] pre')
    ?.textContent ?? undefined;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('CodeTabs', () => {
  it('shows a tab per labelled variant, named by its label, the first chosen, every variant prerendered', () => {
    render(<Block name="a" labels={['npm', 'pnpm', 'Yarn']} />);

    expect(block('a').getByRole('tablist', { name: '«gestionnaire»' })).toBeTruthy();
    expect(
      block('a')
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['npm', 'pnpm', 'Yarn']);
    expect(selected('a')).toBe('npm');
    expect(shown('a')).toBe('npm install');
    expect(screen.getByRole('region', { name: 'a' }).querySelectorAll('pre')).toHaveLength(3);
  });

  it("keeps its tabs' names out of a search index, as a search leaves code blocks out", () => {
    render(<Block name="a" labels={['npm', 'pnpm']} />);

    expect(block('a').getByRole('tablist', { name: '«gestionnaire»' }).getAttribute('data-pagefind-ignore')).toBe(
      'all',
    );
  });

  it.each([
    { storage: 'allowed', prepare: () => undefined },
    { storage: 'refused', prepare: denyStorage },
  ])(
    'a choice in one block chooses it in every block that has it, and is remembered: storage $storage',
    async ({ storage, prepare }) => {
      const user = userEvent.setup();
      const storageKey = `manager-${storage}`;

      prepare();

      render(
        <>
          <Block name="a" labels={['npm', 'pnpm']} storageKey={storageKey} />
          <Block name="b" labels={['npm', 'pnpm', 'Bun']} storageKey={storageKey} />
          <Block name="c" labels={['npm', 'Yarn']} storageKey={storageKey} />
        </>,
      );
      await user.click(block('a').getByRole('tab', { name: 'pnpm' }));

      expect([selected('a'), selected('b')]).toEqual(['pnpm', 'pnpm']);
      expect(shown('b')).toBe('pnpm install');
      // A block without that variant keeps its first one.
      expect(selected('c')).toBe('npm');

      cleanup();
      render(<Block name="later" labels={['npm', 'pnpm']} storageKey={storageKey} />);

      expect(selected('later')).toBe('pnpm');
    },
  );

  it('remembers the choice under the key the app gives, apart from the default one', async () => {
    const user = userEvent.setup();

    render(<Block name="a" labels={['npm', 'pnpm']} storageKey="docs-manager" />);
    await user.click(block('a').getByRole('tab', { name: 'pnpm' }));

    expect(window.localStorage.getItem('docs-manager')).toBe('pnpm');
    expect(window.localStorage.getItem(CODE_TABS_STORAGE_KEY)).toBeNull();
  });

  it('translates labels for display while remembering their stable markers', async () => {
    const user = userEvent.setup();

    render(
      <CodeTabs
        labels={{
          list: 'Organisation des routes',
          tabs: { 'route-per-base': 'Une route par base' },
        }}
        storageKey="routes"
      >
        <div data-label="one-route">One route</div>
        <div data-label="route-per-base">Route per base</div>
      </CodeTabs>,
    );
    await user.click(screen.getByRole('tab', { name: 'Une route par base' }));

    expect(window.localStorage.getItem('routes')).toBe('route-per-base');
  });

  it('without a key, keeps the choice to its own block and forgets it', async () => {
    const user = userEvent.setup();

    render(
      <>
        <Block name="a" labels={['One route', 'Per base']} storageKey={null} />
        <Block name="b" labels={['One route', 'Per base']} storageKey={null} />
      </>,
    );
    await user.click(block('a').getByRole('tab', { name: 'Per base' }));

    expect([selected('a'), selected('b')]).toEqual(['Per base', 'One route']);
    expect(shown('a')).toBe('Per base install');
    expect(window.localStorage.length).toBe(0);

    cleanup();
    render(<Block name="later" labels={['One route', 'Per base']} storageKey={null} />);

    expect(selected('later')).toBe('One route');
  });

  it('moves through the tabs the reading way: in a right-to-left page, ← goes to the next one', async () => {
    const user = userEvent.setup();

    // Three tabs: left to right, ← from the first would loop to the last (Yarn), never to the second.
    render(<Block name="a" labels={['npm', 'pnpm', 'Yarn']} dir="rtl" />);
    await user.tab();
    // Precondition: the first tab has the focus, so that a move shows.
    expect(document.activeElement?.textContent).toBe('npm');
    await user.keyboard('{ArrowLeft}');

    expect(document.activeElement?.textContent).toBe('pnpm');
  });

  it('moves through the tabs with the arrows, and passes axe @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(<Block name="a" labels={['npm', 'pnpm']} />);
    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(document.activeElement?.textContent).toBe('pnpm');

    await user.keyboard('{Enter}');

    expect(selected('a')).toBe('pnpm');

    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
