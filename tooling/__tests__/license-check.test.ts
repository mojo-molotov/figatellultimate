import { describe, expect, it } from 'vitest';

import { checkLicenses } from '../license-check.ts';
import type { DisallowedLicenseFinding, LicenseCheckReport, PackageLicense } from '../license-check.ts';

describe('checkLicenses', () => {
  it('approves packages whose licenses are in the allowlist and freezes the report', () => {
    const packages: readonly PackageLicense[] = [
      { name: 'alpha', license: 'MIT' },
      { name: 'beta', license: 'Apache-2.0' },
    ];

    const report: LicenseCheckReport = checkLicenses(packages, ['MIT', 'Apache-2.0']);

    expect(report).toEqual({
      missing: [],
      disallowed: [],
      ok: true,
    });
    expect(Object.isFrozen(report)).toBe(true);
    expect(Object.isFrozen(report.missing)).toBe(true);
  });

  it('separates missing licenses from disallowed licenses and sorts findings', () => {
    const report = checkLicenses(
      [
        { name: 'zeta', license: 'GPL-3.0-only' },
        { name: 'beta' },
        { name: 'alpha', license: '   ' },
        { name: 'gamma', license: 'BSD-3-Clause' },
      ],
      ['MIT', 'Apache-2.0'],
    );

    const expectedDisallowed: readonly DisallowedLicenseFinding[] = [
      { name: 'gamma', license: 'BSD-3-Clause' },
      { name: 'zeta', license: 'GPL-3.0-only' },
    ];

    expect(report).toEqual({
      missing: ['alpha', 'beta'],
      disallowed: expectedDisallowed,
      ok: false,
    });
  });
});
