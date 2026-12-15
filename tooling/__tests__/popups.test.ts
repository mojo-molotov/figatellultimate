/**
 * Every popup of the packages holds its open state through `usePopupState` (`@figatellultimate/dismiss/react`): a page
 * React keeps hidden (`<Activity>`, Next.js under Cache Components) comes back with its popups closed. A Radix root
 * left to its own state would be open again. The behavior itself is checked where the popups are: `components.test.tsx`
 * in `facets`, `popups-activity.test.tsx` in `ui`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const POPUP = /<(?:Dialog|DropdownMenu|HoverCard|Popover|Select)\.Root\b/g;

const components = readdirSync(join(ROOT, 'packages')).flatMap((name) => {
  const folder = join('packages', name, 'src');

  return readdirSync(join(ROOT, 'packages', name), { withFileTypes: true }).some(
    (entry) => entry.isDirectory() && entry.name === 'src',
  )
    ? readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
        .filter((path) => path.endsWith('.tsx') && !path.includes('__tests__'))
        .map((path) => join(folder, path))
    : [];
});

/** How many popups a component renders, its comments left out, and how many states it holds for them. */
function counted(path: string): { readonly popups: number; readonly states: number } {
  const code = readFileSync(join(ROOT, path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  return { popups: code.match(POPUP)?.length ?? 0, states: code.match(/\busePopupState\(/g)?.length ?? 0 };
}

const popups = components.filter((path) => counted(path).popups > 0);

describe('popups', () => {
  it('finds the packages’ popups', () => {
    expect(popups.length).toBeGreaterThan(8);
  });

  it.each(popups)('%s holds the open state of each of its popups', (path) => {
    const { popups: rendered, states } = counted(path);

    expect(states).toBeGreaterThanOrEqual(rendered);
  });
});
