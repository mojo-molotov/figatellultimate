// @vitest-environment happy-dom
/// <reference lib="dom" />
import { afterEach, describe, expect, it, vi } from 'vitest';

import { lighthouseHistoryTooltips, renderLighthouseHistory } from '../lighthouse-history.ts';

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('the Lighthouse history tooltips', () => {
  it('shows the exact value at the pointer on a computer and hides it on leave', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    document.body.innerHTML = '<svg><rect class="history-bar" data-tooltip="#38 · /docs · LCP: 0.5 s"></rect></svg>';
    lighthouseHistoryTooltips(document);

    const bar = document.querySelector('rect');
    const tooltip = document.querySelector<HTMLDivElement>('.history-tooltip');

    if (bar === null || tooltip === null) throw new Error('a bar and tooltip expected');

    expect(tooltip.hidden).toBe(true);

    bar.dispatchEvent(new MouseEvent('pointerenter', { clientX: 120, clientY: 80 }));
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toBe('#38 · /docs · LCP: 0.5 s');
    expect(tooltip.style.left).toBe('120px');
    expect(tooltip.style.top).toBe('80px');

    bar.dispatchEvent(new MouseEvent('pointerleave'));
    expect(tooltip.hidden).toBe(true);
  });

  it('keeps the tooltip hidden on a touch screen', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    document.body.innerHTML = '<svg><rect class="history-bar" data-tooltip="99"></rect></svg>';
    lighthouseHistoryTooltips(document);

    document.querySelector('rect')?.dispatchEvent(new MouseEvent('pointerenter'));
    expect(document.querySelector<HTMLDivElement>('.history-tooltip')?.hidden).toBe(true);
  });
});

describe('renderLighthouseHistory', () => {
  it('does not read mobile table rows when the desktop section has no page table', () => {
    const markdown = [
      '## Desktop',
      '',
      'Desktop audit did not complete.',
      '',
      '## Mobile',
      '',
      '| Page | Perf | LCP | TBT | CLS | imgWasted |',
      '| --- | ---: | ---: | ---: | ---: | ---: |',
      '| `/docs` | 91 | 1.2 s | 50 ms | 0.01 | 0 KiB |',
    ].join('\n');

    expect(renderLighthouseHistory([{ name: '42', markdown }], 'desktop')).toBe('');
    expect(renderLighthouseHistory([{ name: '42', markdown }], 'mobile')).toContain('/docs');
  });

  it('renders an accessible data-table alternative inside every chart exposing exact values without hover', () => {
    const markdown = [
      '## Desktop',
      '',
      '| Page | Perf | LCP | TBT | CLS | imgWasted |',
      '| --- | ---: | ---: | ---: | ---: | ---: |',
      '| `/docs` | 91 | 1.2 s | 50 ms | 0.0100 | 0 KiB |',
      '| `/blog` | 88 | — | 120 ms | 0.0200 | 12 KiB |',
    ].join('\n');

    const html = renderLighthouseHistory([{ name: '42', markdown }], 'desktop');

    expect(html).toContain('<details class="history-data"><summary>Data table</summary>');
    expect(html).toContain('<th class="num">#42</th>');
    expect(html).toContain('<td><code>/docs</code></td><td class="num">91</td>');
    expect(html).toContain('<td><code>/blog</code></td><td class="num">88</td>');
    expect(html).toContain('<td class="num">—</td>');
  });
});
