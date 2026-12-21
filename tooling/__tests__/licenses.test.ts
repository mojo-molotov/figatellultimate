import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { checkLicenses } from '../license-check.ts';
import { DEFAULT_ALLOWED_LICENSES, formatLicenseReportMarkdown, readWorkspaceLicenses } from '../licenses.ts';

describe('workspace licenses CLI', () => {
  it('passes for every workspace package in this repository', () => {
    const root = join(import.meta.dirname, '..', '..');
    const packages = readWorkspaceLicenses(root);
    const report = checkLicenses(packages, DEFAULT_ALLOWED_LICENSES);

    expect(packages.length).toBeGreaterThan(10);
    expect(report.ok).toBe(true);
    expect(formatLicenseReportMarkdown(report)).toContain('All workspace packages declare an allowed SPDX license.');
  });

  it('formats missing and disallowed license findings cleanly', () => {
    const markdown = formatLicenseReportMarkdown({
      missing: ['@scope/missing'],
      disallowed: [{ name: '@scope/copyleft', license: 'GPL-3.0-only' }],
      ok: false,
    });

    expect(markdown).toContain('## Missing licenses');
    expect(markdown).toContain('- @scope/missing');
    expect(markdown).toContain('## Disallowed licenses');
    expect(markdown).toContain('- @scope/copyleft: GPL-3.0-only');
  });
});
