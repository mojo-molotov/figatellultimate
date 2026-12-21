/**
 * Generates deterministic CycloneDX 1.5 JSON SBOM documents for every published workspace package manifest without
 * external dependencies or network access.
 *
 *     packages/<name>/package.json ──> buildPackageSbom ──> <outDir>/<slug>.cdx.json
 *
 * Invariants, checked by `tooling/__tests__/sbom.test.ts`:
 *     - Identical manifests produce byte-identical JSON output (sorted components, no timestamps or random UUIDs).
 *     - Scoped and unscoped npm packages produce valid `pkg:npm/...` package URLs (`purl`).
 *     - Manifests missing `name` or `version` throw a `RangeError`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Minimal workspace `package.json` shape read by the SBOM generator. */
export interface PackageManifest {
  readonly name?: string;
  readonly version?: string;
  readonly private?: boolean;
  readonly license?: string;
  readonly description?: string;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
}

/** A CycloneDX 1.5 license entry. */
export interface SbomLicense {
  readonly license: { readonly id: string };
}

/** A CycloneDX 1.5 software component entry. */
export interface SbomComponent {
  readonly type: 'library';
  readonly name: string;
  readonly version: string;
  readonly purl: string;
  readonly scope?: 'required' | 'optional';
  readonly description?: string;
  readonly licenses?: readonly SbomLicense[];
}

/** A deterministic CycloneDX 1.5 JSON Bill of Materials. */
export interface CycloneDxSbom {
  readonly bomFormat: 'CycloneDX';
  readonly specVersion: '1.5';
  readonly version: 1;
  readonly metadata: {
    readonly component: SbomComponent;
  };
  readonly components: readonly SbomComponent[];
}

/** Options controlling which workspace packages are included when writing SBOM files. */
export interface WriteSbomsOptions {
  readonly packagesDir?: string;
  readonly includePrivate?: boolean;
}

/** Builds a valid npm Package URL (`purl`) for an unscoped or scoped package name and version. */
export function packageUrlOf(name: string, version: string): string {
  const slash = name.indexOf('/');

  const encodedName =
    name.startsWith('@') && slash > 0
      ? `%40${encodeURIComponent(name.slice(1, slash))}/${encodeURIComponent(name.slice(slash + 1))}`
      : encodeURIComponent(name);

  return `pkg:npm/${encodedName}@${encodeURIComponent(version)}`;
}

function componentOf(
  name: string,
  version: string,
  extra?: {
    readonly scope?: 'required' | 'optional';
    readonly description?: string;
    readonly license?: string;
  },
): SbomComponent {
  return {
    type: 'library',
    name,
    version,
    purl: packageUrlOf(name, version),
    ...(extra?.scope === undefined ? {} : { scope: extra.scope }),
    ...(extra?.description === undefined ? {} : { description: extra.description }),
    ...(extra?.license === undefined ? {} : { licenses: [{ license: { id: extra.license } }] }),
  };
}

/** Builds a deterministic CycloneDX 1.5 SBOM object from a single package manifest. */
export function buildPackageSbom(manifest: PackageManifest): CycloneDxSbom {
  if (typeof manifest.name !== 'string' || manifest.name.trim().length === 0) {
    throw new RangeError('Expected package manifest to declare a non-empty "name".');
  }

  if (typeof manifest.version !== 'string' || manifest.version.trim().length === 0) {
    throw new RangeError(`Expected package "${manifest.name}" to declare a non-empty "version".`);
  }

  const components: SbomComponent[] = [];
  const seen = new Set<string>();

  const addDeps = (deps: Readonly<Record<string, string>> | undefined, scope: 'required' | 'optional'): void => {
    if (deps === undefined) return;

    for (const [depName, depVersion] of Object.entries(deps)) {
      const key = `${depName}@${depVersion}`;

      if (seen.has(key)) continue;
      seen.add(key);
      components.push(componentOf(depName, depVersion, { scope }));
    }
  };

  addDeps(manifest.dependencies, 'required');
  addDeps(manifest.peerDependencies, 'optional');
  components.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.5',
    version: 1,
    metadata: {
      component: componentOf(manifest.name, manifest.version, {
        ...(manifest.description === undefined ? {} : { description: manifest.description }),
        ...(manifest.license === undefined ? {} : { license: manifest.license }),
      }),
    },
    components,
  };
}

function fileSlugOf(name: string): string {
  return name.replace(/^@/, '').replaceAll('/', '__');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readStringMap(value: unknown): Readonly<Record<string, string>> | undefined {
  if (!isRecord(value)) return undefined;

  const out: Record<string, string> = {};

  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'string') out[k] = v;
  }

  return out;
}

function parseManifest(raw: string): PackageManifest | undefined {
  const parsed: unknown = JSON.parse(raw);

  if (!isRecord(parsed)) return undefined;

  const name = typeof parsed['name'] === 'string' ? parsed['name'] : undefined;
  const version = typeof parsed['version'] === 'string' ? parsed['version'] : undefined;
  const isPrivate = parsed['private'] === true ? true : undefined;
  const license = typeof parsed['license'] === 'string' ? parsed['license'] : undefined;
  const description = typeof parsed['description'] === 'string' ? parsed['description'] : undefined;
  const dependencies = readStringMap(parsed['dependencies']);
  const peerDependencies = readStringMap(parsed['peerDependencies']);

  return {
    ...(name === undefined ? {} : { name }),
    ...(version === undefined ? {} : { version }),
    ...(isPrivate === undefined ? {} : { private: isPrivate }),
    ...(license === undefined ? {} : { license }),
    ...(description === undefined ? {} : { description }),
    ...(dependencies === undefined ? {} : { dependencies }),
    ...(peerDependencies === undefined ? {} : { peerDependencies }),
  };
}

/** Writes CycloneDX SBOM JSON files for every matching workspace package under `packagesDir`. */
export function writeWorkspaceSboms(outDir: string, options: WriteSbomsOptions = {}): readonly string[] {
  const packagesDir = resolve(options.packagesDir ?? 'packages');
  const targetDir = resolve(outDir);
  mkdirSync(targetDir, { recursive: true });

  const entries = readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const written: string[] = [];

  for (const entry of entries) {
    const manifestPath = join(packagesDir, entry.name, 'package.json');
    let manifest: PackageManifest | undefined;

    try {
      manifest = parseManifest(readFileSync(manifestPath, 'utf8'));
    } catch {
      continue;
    }

    if (manifest === undefined) continue;
    if (options.includePrivate !== true && manifest.private === true) continue;

    const sbom = buildPackageSbom(manifest);
    const filePath = join(targetDir, `${fileSlugOf(sbom.metadata.component.name)}.cdx.json`);
    writeFileSync(filePath, `${JSON.stringify(sbom, null, 2)}\n`, 'utf8');
    written.push(filePath);
  }

  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const outDir = process.argv[2] ?? '.sbom';
  const written = writeWorkspaceSboms(outDir);
  process.stdout.write(`Wrote ${String(written.length)} CycloneDX 1.5 SBOM file(s) to ${resolve(outDir)}.\n`);
}
