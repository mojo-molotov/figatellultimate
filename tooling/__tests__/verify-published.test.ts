import { describe, expect, it } from 'vitest';

import {
  formatPublishedReport,
  readPublicWorkspacePackages,
  verifyPublishedPackages,
  type DistTagLookup,
  type ExpectedPackage,
  type PackageVerificationResult,
  type PublishedVerificationReport,
} from '../release/verify-published.mts';

describe('verify-published CLI helpers', () => {
  it('reads public workspace packages sorted by name and excludes private ones', () => {
    const pkgs: readonly ExpectedPackage[] = readPublicWorkspacePackages('packages');

    expect(pkgs.length).toBeGreaterThan(5);
    expect(pkgs.map((p) => p.name)).toEqual([...pkgs.map((p) => p.name)].sort((a, b) => a.localeCompare(b)));
  });

  it('reports matches, version mismatches, missing tags and lookup errors', () => {
    const expected: readonly ExpectedPackage[] = [
      { name: '@scope/ok', version: '1.0.0' },
      { name: '@scope/stale', version: '2.0.0' },
      { name: '@scope/missing', version: '1.0.0' },
      { name: '@scope/boom', version: '1.0.0' },
    ];

    const lookup: DistTagLookup = (name) => {
      if (name === '@scope/ok') return '1.0.0';

      if (name === '@scope/stale') return '1.9.0';

      if (name === '@scope/missing') return undefined;

      throw new Error('404 Not Found');
    };

    const report: PublishedVerificationReport = verifyPublishedPackages(expected, 'latest', lookup);
    const byName = new Map<string, PackageVerificationResult>(report.results.map((r) => [r.name, r]));

    expect(report.ok).toBe(false);
    expect(byName.get('@scope/ok')?.ok).toBe(true);
    expect(byName.get('@scope/stale')?.actual).toBe('1.9.0');
    expect(byName.get('@scope/missing')?.error).toContain('dist-tag "latest" not found');
    expect(byName.get('@scope/boom')?.error).toBe('404 Not Found');

    const md = formatPublishedReport(report);

    expect(md).toContain('- OK @scope/ok@1.0.0');
    expect(md).toContain('- FAIL @scope/stale: expected 2.0.0, found 1.9.0');
    expect(md).toContain('404 Not Found');
  });
});
