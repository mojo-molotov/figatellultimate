'use client';

/**
 * Code tabs: variants of one code block (the same command for npm, pnpm, Yarn and Bun), one tab each.
 *
 *     <CodeTabs labels>                         Radix Tabs: role tablist, arrows, Home/End
 *       <div data-label="npm"><pre/></div>   ──> [ npm ] [ pnpm ] [ Yarn ] [ Bun ]
 *       <div data-label="pnpm"><pre/></div>       the chosen variant, the others prerendered and hidden
 *
 * Key design decisions:
 *     - The app groups its blocks (e.g. consecutive code blocks marked `npm`, `pnpm`…): this component only shows
 *       labelled panels as tabs, whatever they hold; no text of its own (the tab names are the panels' labels).
 *     - One choice for the whole site: picking "pnpm" in one block picks it in every block holding a "pnpm" tab, on
 *       this page and the next ones (remembered in `localStorage`, where it is allowed). Before hydration, and for a
 *       label a block does not have, its first tab.
 *     - A block of its own, with no key: the choice of a one-off alternative (one route or one route per base) stays
 *       on that block and is forgotten on reload, as sharing it would mean nothing elsewhere.
 *     - Every panel prerendered: the code is in the HTML without JavaScript; the hidden ones stay out of print.
 *     - The tabs' names out of a Pagefind index (`data-pagefind-ignore="all"`), as the search leaves code blocks out:
 *       an excerpt never reads « npm pnpm yarn bun » between two sentences.
 *
 * Invariants, checked by `code-tabs.test.tsx`:
 *     - The choice is synchronized between blocks and remembered; without a key, it stays on its block.
 *     - The tabs' names stay out of a search index.
 */
import { Tabs } from 'radix-ui';
import { Children, isValidElement, useCallback, useState, useSyncExternalStore, type ReactNode } from 'react';

import { store, stored } from './browser.js';
import { CODE_TABS_STORAGE_KEY } from './code-tabs-key.js';

export { CODE_TABS_STORAGE_KEY } from './code-tabs-key.js';

const listeners = new Set<() => void>();
/** The choice when `localStorage` is not allowed (private browsing, blocked storage): this page only, by key. */
const remembered = new Map<string, string>();

function read(key: string): string | undefined {
  return remembered.get(key) ?? stored(key);
}

function choose(key: string, label: string): void {
  if (store(key, label)) remembered.delete(key);
  else remembered.set(key, label);

  for (const listener of listeners) listener();
}

function subscribe(key: string, onChange: () => void): () => void {
  listeners.add(onChange);

  // Another tab or window chose: follow it.
  const onStorage = (event: StorageEvent): void => {
    if (event.key !== null && event.key !== key) return;

    if (event.key === null) remembered.clear();
    else remembered.delete(key);

    onChange();
  };

  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** Every text of the code tabs of their own. */
export interface CodeTabsLabels {
  /** The tab list's accessible name, e.g. "Package manager". */
  readonly list: string;
  /** Localized labels by stable tab value; values and remembered choices stay language-independent. */
  readonly tabs?: Readonly<Record<string, string>> | undefined;
}

/** A panel: its label (the tab's name) and what it shows. */
interface Panel {
  readonly label: string;
  readonly content: ReactNode;
}

/** The labelled children, in order: each one's `data-label`, and the child itself. */
function panelsOf(children: ReactNode): Panel[] {
  return Children.toArray(children).flatMap((child): Panel[] => {
    if (!isValidElement<{ readonly 'data-label'?: unknown }>(child)) return [];

    const label = child.props['data-label'];

    return typeof label === 'string' && label !== '' ? [{ label, content: child }] : [];
  });
}

/**
 * Variants of a code block, one tab each, the choice shared by every block of the site.
 *
 * @param props - The tab list's label, the reading direction (the arrows move the reading way: `→` to the next tab
 *   left to right, `←` right to left; Radix reads no page direction), and the variants: children carrying
 *   `data-label` (the tab's name), e.g. a `<div data-label="pnpm">` around a code block.
 * @returns The tabs, every panel prerendered; children without a label are left out.
 *
 * @example
 * <CodeTabs labels={{ list: 'Package manager' }}>
 *   <div data-label="npm"><CodeBlock …>npm install</CodeBlock></div>
 *   <div data-label="pnpm"><CodeBlock …>pnpm install</CodeBlock></div>
 * </CodeTabs>
 */
export function CodeTabs({
  labels,
  dir,
  storageKey = CODE_TABS_STORAGE_KEY,
  children,
}: {
  readonly labels: CodeTabsLabels;
  readonly dir?: 'ltr' | 'rtl' | undefined;
  /**
   * Where the choice is remembered; default `CODE_TABS_STORAGE_KEY`. Blocks sharing a key share their choice; `null`
   * keeps it to this block, forgotten on reload.
   */
  readonly storageKey?: string | null | undefined;
  readonly children: ReactNode;
}): ReactNode {
  const panels = panelsOf(children);
  const [own, setOwn] = useState<string>();

  const subscribeKey = useCallback(
    (onChange: () => void) => (storageKey === null ? () => undefined : subscribe(storageKey, onChange)),
    [storageKey],
  );

  const kept = useSyncExternalStore(
    subscribeKey,
    () => (storageKey === null ? undefined : read(storageKey)),
    () => undefined,
  );

  const chosen = storageKey === null ? own : kept;
  const first = panels[0]?.label ?? '';
  const value = panels.some((panel) => panel.label === chosen) ? (chosen ?? first) : first;

  return (
    <Tabs.Root
      data-slot="code-tabs"
      value={value}
      onValueChange={(label) => {
        if (storageKey === null) setOwn(label);
        else choose(storageKey, label);
      }}
      {...(dir === undefined ? {} : { dir })}
    >
      <Tabs.List data-slot="code-tabs-list" aria-label={labels.list} data-pagefind-ignore="all">
        {panels.map((panel) => (
          <Tabs.Trigger key={panel.label} data-slot="code-tabs-trigger" value={panel.label}>
            {labels.tabs?.[panel.label] ?? panel.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {panels.map((panel) => (
        <Tabs.Content
          key={panel.label}
          data-slot="code-tabs-content"
          value={panel.label}
          forceMount
          // No Tab stop of its own: from the tabs, Tab goes to its code's copy button (its code, when it overflows).
          tabIndex={-1}
        >
          {panel.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
