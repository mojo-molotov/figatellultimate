/** The button that stops what moves on the reports (`../report-motion.ts`), on each page that has some. */
import { Window } from 'happy-dom';
import { describe, expect, it } from 'vitest';

import { renderGitflowDashboard } from '../dashboards/gitflow.ts';
import { renderIndex } from '../reports-index.ts';

const step = (number: number, kind: string, more: object = {}) => ({
  number,
  title: `Change ${String(number)}`,
  head: 'feature/x',
  base: 'dev',
  kind,
  state: 'open',
  openedAt: '2026-12-20T10:00:00Z',
  mergedAt: '',
  ...more,
});

const PAGES = [
  [
    'the Gitflow dashboard',
    renderGitflowDashboard({ steps: [step(1, 'change'), step(2, 'train'), step(3, 'batch')] }) ?? '',
    3,
  ],
  ['the reports’ home page', renderIndex([{ family: 'ci', title: 'CI', frequency: 'push' }]), 1],
] as const;

describe('the button of the animations', () => {
  it.each(PAGES)('stops and starts %s, and is remembered', async (_, html, count) => {
    const window = new Window({
      url: 'https://reports.test/',
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    const { document, localStorage } = window;

    const said = () => [...document.querySelectorAll('[data-report-motion]')].map(({ textContent }) => textContent);

    const names = () =>
      [...document.querySelectorAll('[data-report-motion]')].map((button) => button.getAttribute('aria-label'));

    const isStill = () => document.documentElement.hasAttribute('data-still');

    document.write(html);
    await window.happyDOM.waitUntilComplete();
    expect(said()).toEqual(Array.from({ length: count }, () => 'Pause animations'));
    expect(names()).toEqual(said());
    expect(isStill()).toBe(false);

    document.querySelector('[data-report-motion]')?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    expect(said()).toEqual(Array.from({ length: count }, () => 'Play animations'));
    expect(names()).toEqual(said());
    expect([isStill(), localStorage.getItem('fig-report-motion')]).toEqual([true, 'still']);

    await window.happyDOM.close();
  });

  it('keeps the name of each Gitflow list visible after a choice', async () => {
    const window = new Window({
      settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
    });

    window.document.write(PAGES[0][1]);
    await window.happyDOM.waitUntilComplete();

    for (const select of window.document.querySelectorAll('select')) {
      if (select.hasAttribute('data-dash-switch')) continue;

      expect(select.options.length).toBeGreaterThan(1);
      select.selectedIndex = select.options.length - 1;
      select.dispatchEvent(new window.Event('change', { bubbles: true }));
    }

    const labels = [...window.document.querySelectorAll('select')].map(
      (select) => select.closest('label')?.firstChild?.textContent,
    );

    expect(labels).toEqual(['Switch report', 'Pull requests shown', 'Go to train', 'Go to batch']);
    await window.happyDOM.close();
  });

  it.each(PAGES)('pauses every loop of %s', (_, html) => {
    const style = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? '';
    const [paused = ''] = /[^}]*(?=\{animation-play-state:paused!important\})/.exec(style) ?? [];

    // What each selector that loops ends with: the rule that pauses names it too.
    const loops = [...style.matchAll(/([^{}]+)\{[^{}]*animation:[^;}]*infinite/g)].flatMap(([, selectors = '']) =>
      selectors.split(',').map((one) => /[^ ]+$/.exec(one.trim().replace(/:not\(.*\)| \.rollers$/, ''))?.[0] ?? ''),
    );

    expect(loops.length).toBeGreaterThan(0);
    expect(loops.filter((loop) => loop === '' || !paused.includes(loop))).toEqual([]);
  });
});
