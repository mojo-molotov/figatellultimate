import { describe, expect, it } from 'vitest';

import { renderExampleReport } from '../../examples/next/scripts/report.ts';

describe('the Example app report', () => {
  it('renders its step results, content, rendering, artifacts, failures and console output', () => {
    const markdown = renderExampleReport({
      os: 'Linux',
      node: 'v26.0.0',
      steps: [
        { name: 'Build the app', command: 'pnpm example:build', outcome: 'success', log: '> build\n✓ built' },
        { name: 'Verify the generated site', command: 'pnpm example:verify', outcome: 'failure', log: 'bad metadata' },
        { name: 'Run the browser acceptance suite', command: 'pnpm example:browse', outcome: 'skipped', log: '' },
      ],
      locales: [
        { locale: 'fr', mounted: 120, posts: 80 },
        { locale: 'en', mounted: 118, posts: 79 },
      ],
      routes: { mounted: 238, prerendered: 240, static: 239, other: ['/drafts (PARTIAL)'] },
      checks: { total: 654, problems: ['/docs: wrong | canonical\nretry'] },
      artifacts: [{ name: 'Prerendered HTML', files: 240, bytes: 2_048_000, gzip: 512_000 }],
    });

    expect(markdown).toContain('- results: 1 passed, 1 failed, 1 skipped');
    expect(markdown).toContain('| fr | 120 | 80 |');
    expect(markdown).toContain('| Fully static routes | 239 |');
    expect(markdown).toContain('| Static acceptance checks | 654 |');
    expect(markdown).toContain('| Prerendered HTML | 240 | 2000.0 KiB | 500.0 KiB |');
    expect(markdown).toContain('| /drafts (PARTIAL) |');
    expect(markdown).toContain('| 1 | /docs: wrong ｜ canonical retry |');
    expect(markdown).toContain('<details><summary>Build the app</summary><pre>\n> build\n✓ built\n</pre></details>');
    expect(markdown).toContain('No console output — step did not run.');
  });
});
