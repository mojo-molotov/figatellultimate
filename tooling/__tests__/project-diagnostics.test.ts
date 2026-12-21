import { describe, expect, it } from 'vitest';

import { collectProjectDiagnostics } from '../project-diagnostics.ts';

describe('collectProjectDiagnostics', () => {
  it('returns ok with zero findings for a clean environment and valid Markdown', () => {
    const report = collectProjectDiagnostics({
      requirements: { nodeMinMajor: 24, pnpmVersion: '12.18.0' },
      probe: { nodeVersion: 'v26.1.0', pnpmVersion: '12.18.0', gitVersion: '2.45.0', ghVersion: '2.60.0' },
      documents: [{ path: 'docs/guide.md', content: '# Title\n\n## Section\n\n![Diagram](./d.png)\n' }],
    });

    expect(report.ok).toBe(true);
    expect(report.findings).toEqual([]);
  });

  it('aggregates environment errors and content warnings with stable codes and fixes', () => {
    const report = collectProjectDiagnostics({
      requirements: { nodeMinMajor: 24, pnpmVersion: '12.18.0' },
      probe: { nodeVersion: 'v20.0.0', pnpmVersion: '12.18.0', gitVersion: '2.45.0', ghVersion: undefined },
      documents: [{ path: 'docs/bad.md', content: '# Title\n\n### Skipped\n' }],
    });

    expect(report.ok).toBe(false);
    expect(report.errorCount).toBe(1);
    expect(report.warningCount).toBe(2);
    expect(report.findings.map((finding) => finding.code)).toEqual(['env-node-js', 'content-heading-skip', 'env-gh']);
    expect(report.findings[1]?.location).toBe('docs/bad.md:3');
    expect(report.findings[0]?.fix.length).toBeGreaterThan(0);
  });

  it('fails ok on warnings only when strict mode is enabled', () => {
    const input = {
      documents: [{ path: 'docs/warn.md', content: '# Title\n\n### Skipped\n' }],
    };

    expect(collectProjectDiagnostics({ ...input, strict: false }).ok).toBe(true);
    expect(collectProjectDiagnostics({ ...input, strict: true }).ok).toBe(false);
  });
});
