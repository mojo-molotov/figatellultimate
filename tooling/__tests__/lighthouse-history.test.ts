// @vitest-environment happy-dom
/// <reference lib="dom" />
import { afterEach, describe, expect, it, vi } from 'vitest';

import { lighthouseHistoryTooltips, renderLighthouseHistory } from '../lighthouse-history.ts';
import { stripLighthouseScreenshots } from '../lighthouse-run.mts';

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('the Lighthouse history tooltips', () => {
  it('shows the exact value at the pointer on a computer and hides it on leave', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    document.body.innerHTML = '<svg><rect class="history-bar" data-tooltip="#38, /docs, LCP: 0.5 s"></rect></svg>';
    lighthouseHistoryTooltips(document);

    const bar = document.querySelector('rect');
    const tooltip = document.querySelector<HTMLDivElement>('.history-tooltip');

    if (bar === null || tooltip === null) throw new Error('a bar and tooltip expected');

    expect(tooltip.hidden).toBe(true);

    bar.dispatchEvent(new MouseEvent('pointerenter', { clientX: 120, clientY: 80 }));
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toBe('#38, /docs, LCP: 0.5 s');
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
      '| `/blog` | 88 | \u2014 | 120 ms | 0.0200 | 12 KiB |',
    ].join('\n');

    const html = renderLighthouseHistory([{ name: '42', markdown }], 'desktop');

    expect(html).toContain('<details class="history-data"><summary>Data table</summary>');
    expect(html).toContain('<th class="num">#42</th>');
    expect(html).toContain('<td><code>/docs</code></td><td class="num">91</td>');
    expect(html).toContain('<td><code>/blog</code></td><td class="num">88</td>');
    expect(html).toContain('<td class="num">n/a</td>');
  });
});

describe('stripLighthouseScreenshots', () => {
  it('removes embedded base64 screenshot payloads while preserving scores and non-screenshot audits', () => {
    const fakeShot = `data:image/jpeg;base64,${'A'.repeat(4000)}`;

    const report = {
      lighthouseVersion: '13.7.0',
      fullPageScreenshot: { screenshot: { data: fakeShot, width: 1200, height: 2400 } },
      categories: {
        performance: { score: 0.99, auditRefs: [{ id: 'largest-contentful-paint', weight: 25 }] },
        accessibility: { score: 1, auditRefs: [] },
      },
      audits: {
        'largest-contentful-paint': { title: 'LCP', score: 0.99, displayValue: '0.8 s' },
        'screenshot-thumbnails': { details: { items: [{ data: fakeShot }, { data: fakeShot }] } },
        'final-screenshot': { details: { data: fakeShot } },
      },
    };

    const beforeBytes = Buffer.byteLength(JSON.stringify(report), 'utf8');
    const stripped = stripLighthouseScreenshots(report);
    const afterBytes = Buffer.byteLength(JSON.stringify(stripped), 'utf8');

    expect(afterBytes).toBeLessThan(beforeBytes * 0.6);
    expect(stripped).not.toHaveProperty('fullPageScreenshot');
    expect(stripped).toMatchObject({
      lighthouseVersion: '13.7.0',
      categories: report.categories,
      audits: { 'largest-contentful-paint': report.audits['largest-contentful-paint'] },
    });
    expect(stripped['audits']).not.toHaveProperty('screenshot-thumbnails');
    expect(stripped['audits']).not.toHaveProperty('final-screenshot');
  });
});
