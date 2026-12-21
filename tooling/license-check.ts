/**
 * Pure SPDX license compatibility checker: verifies dependency license declarations against an explicit allowlist
 * so incompatible or missing licenses are flagged before release.
 *
 *     packages + allowlist ──> checkLicenses ──> frozen LicenseCheckReport
 *
 * Key design decisions:
 *     - Framework-free and pure: operates on plain metadata snapshots so it is deterministic and testable offline.
 *     - Supports exact SPDX identifier matching (`MIT`, `Apache-2.0`, `ISC`, etc.) and flags missing/empty licenses
 *       separately from disallowed licenses.
 *
 * Invariants, checked by `license-check.test.ts`:
 *     - Returned lists are sorted by package name and frozen; inputs are never mutated.
 *     - `ok` is true if and only if both `missing` and `disallowed` are empty.
 */

/** Minimal package license record consumed by `checkLicenses`. */
export interface PackageLicense {
  readonly name: string;
  readonly license?: string | undefined;
}

/** One package whose license violates the configured allowlist. */
export interface DisallowedLicenseFinding {
  readonly name: string;
  readonly license: string;
}

/** Frozen report returned by `checkLicenses`. */
export interface LicenseCheckReport {
  readonly missing: readonly string[];
  readonly disallowed: readonly DisallowedLicenseFinding[];
  readonly ok: boolean;
}

/**
 * Checks package license identifiers against an allowlist.
 *
 * @param packages - Package names and optional SPDX license identifiers.
 * @param allowedLicenses - Set or array of permitted SPDX license identifiers.
 * @returns Frozen report separating missing licenses from disallowed ones.
 *
 * @example
 * const report = checkLicenses([{ name: 'pkg-a', license: 'MIT' }], ['MIT']);
 */
export function checkLicenses(
  packages: readonly PackageLicense[],
  allowedLicenses: readonly string[],
): LicenseCheckReport {
  const allowed = new Set(allowedLicenses.map((license) => license.trim()));
  const missing: string[] = [];
  const disallowed: DisallowedLicenseFinding[] = [];

  for (const pkg of packages) {
    const license = pkg.license?.trim();

    if (license === undefined || license === '') {
      missing.push(pkg.name);
      continue;
    }

    if (!allowed.has(license)) {
      disallowed.push(Object.freeze({ name: pkg.name, license }));
    }
  }

  missing.sort();
  disallowed.sort((a, b) => a.name.localeCompare(b.name));

  return Object.freeze({
    missing: Object.freeze(missing),
    disallowed: Object.freeze(disallowed),
    ok: missing.length === 0 && disallowed.length === 0,
  });
}
