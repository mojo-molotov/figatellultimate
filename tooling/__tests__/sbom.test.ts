import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  buildPackageSbom,
  packageUrlOf,
  writeWorkspaceSboms,
  type CycloneDxSbom,
  type PackageManifest,
  type SbomComponent,
  type SbomLicense,
  type WriteSbomsOptions,
} from '../release/sbom.mts';

describe('release CycloneDX SBOM generator', () => {
  it('encodes scoped and unscoped npm purls', () => {
    expect(packageUrlOf('zod', '4.0.0')).toBe('pkg:npm/zod@4.0.0');
    expect(packageUrlOf('@figatellultimate/site', '1.2.3')).toBe('pkg:npm/%40figatellultimate/site@1.2.3');
  });

  it('produces deterministic sorted CycloneDX 1.5 output and validates manifest fields', () => {
    const manifest: PackageManifest = {
      name: '@figatellultimate/example',
      version: '0.1.0',
      license: 'MIT',
      description: 'Example package',
      dependencies: {
        zeta: '^1.0.0',
        alpha: '^2.0.0',
      },
      peerDependencies: {
        react: '>=19',
      },
    };

    const first: CycloneDxSbom = buildPackageSbom(manifest);
    const second: CycloneDxSbom = buildPackageSbom(manifest);
    const license: SbomLicense = { license: { id: 'MIT' } };

    expect(first).toEqual(second);
    expect(first.bomFormat).toBe('CycloneDX');
    expect(first.specVersion).toBe('1.5');
    expect(first.metadata.component.licenses).toEqual([license]);
    expect(first.components.map((c: SbomComponent) => `${c.name}:${c.scope ?? 'unknown'}`)).toEqual([
      'alpha:required',
      'react:optional',
      'zeta:required',
    ]);
    expect(() => buildPackageSbom({})).toThrow(RangeError);
    expect(() => buildPackageSbom({ name: 'x' })).toThrow(RangeError);
  });

  it('writes SBOM files for every published workspace package', () => {
    const outDir = mkdtempSync(join(tmpdir(), 'fig-sbom-'));

    try {
      const options: WriteSbomsOptions = { packagesDir: 'packages' };
      const files = writeWorkspaceSboms(outDir, options);

      expect(files.length).toBeGreaterThan(5);

      const parsed: unknown = JSON.parse(readFileSync(files[0] ?? '', 'utf8'));

      expect(typeof parsed).toBe('object');
      expect(parsed).not.toBeNull();
      expect(parsed).toHaveProperty('bomFormat', 'CycloneDX');
      expect(parsed).toHaveProperty('specVersion', '1.5');
      expect(readFileSync(files[0] ?? '', 'utf8')).toContain('"purl": "pkg:npm/');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
