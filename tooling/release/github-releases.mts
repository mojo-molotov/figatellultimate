/**
 * Creates immutable-release-compatible GitHub Releases with CycloneDX SBOM assets attached before publication.
 *
 *     PUBLISHED_PACKAGES + packages/*\/CHANGELOG.md + sbomDir/*.cdx.json
 *         └──> validate all release plans up front
 *         └──> gh release view <tag>
 *                 ├── not found      ──> gh release create <tag> <sbom> (draft -> upload -> publish)
 *                 ├── draft          ──> gh release upload --clobber -> gh release edit --draft=false
 *                 └── published      ──> skip when SBOM is attached, fail if SBOM is missing
 *
 *     PUBLISHED_PACKAGES='[{"name":"@figatellultimate/core","version":"0.1.0"}]' \
 *       node tooling/release/github-releases.mts <sbomDir>
 *
 * Key design decisions:
 *     - Zero third-party runtime dependencies so the `releases` job in `.github/workflows/release.yml` needs no
 *       `pnpm install` beside `contents: write`.
 *     - Passing the SBOM asset to `gh release create` lets `gh` create a draft, upload the asset by upload URL, and
 *       publish by release ID in one flow (required when GitHub Immutable Releases are enabled, and immune to draft
 *       tag-lookup lag).
 *     - Validates every published package's directory, changelog entry, and SBOM file before touching GitHub so a
 *       missing input aborts before publishing partial releases.
 *
 * Invariants, checked by `tooling/release/__tests__/github-releases.test.ts`:
 *     - Never attempts to upload an asset to an already-published release; skips when the expected SBOM is present and
 *       throws when it is missing.
 *     - Recovers leftover draft releases by uploading the SBOM with `--clobber` and publishing with `--draft=false`.
 *     - Distinguishes `release not found` from API/auth errors instead of masking failures.
 *     - Extracts exact `## <version>` changelog entries while ignoring headings inside fenced code blocks.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';

/** One published npm package reported by `changesets/action/publish`. */
export interface PublishedPackage {
  readonly name: string;
  readonly version: string;
}

/** Result returned by invoking the GitHub CLI (`gh`). */
export interface GhResult {
  readonly status: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** Injectable runner for `gh` invocations (defaults to `spawnSync('gh', ...)` without a shell). */
export type GhRunner = (args: readonly string[], input?: string) => GhResult;

/** Action taken for one published package release. */
export interface ReleaseOutcome {
  readonly tag: string;
  readonly action: 'created' | 'published-draft' | 'skipped-published';
}

/** Options for publishing GitHub Releases with CycloneDX SBOM assets. */
export interface PublishGitHubReleasesOptions {
  readonly sbomDir: string;
  readonly publishedPackages: readonly PublishedPackage[];
  readonly packagesDir?: string;
  readonly runGh?: GhRunner;
}

interface ReleasePlan {
  readonly tag: string;
  readonly sbomPath: string;
  readonly sbomName: string;
  readonly notes: string;
  readonly prerelease: boolean;
}

interface ExistingRelease {
  readonly isDraft: boolean;
  readonly assets: readonly { readonly name: string }[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates the JSON array emitted by `changesets/action/publish`'s `published-packages` output. */
export function parsePublishedPackages(raw: string): readonly PublishedPackage[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new SyntaxError(
      `Invalid PUBLISHED_PACKAGES JSON: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }

  if (!Array.isArray(parsed)) {
    throw new TypeError('Expected PUBLISHED_PACKAGES to be a JSON array.');
  }

  return parsed.map((entry: unknown, index) => {
    if (!isRecord(entry)) {
      throw new TypeError(`Expected PUBLISHED_PACKAGES[${String(index)}] to be an object.`);
    }

    const { name, version } = entry;

    if (typeof name !== 'string' || name.trim() === '') {
      throw new TypeError(`Expected PUBLISHED_PACKAGES[${String(index)}].name to be a non-empty string.`);
    }

    if (typeof version !== 'string' || version.trim() === '') {
      throw new TypeError(`Expected PUBLISHED_PACKAGES[${String(index)}].version to be a non-empty string.`);
    }

    return { name: name.trim(), version: version.trim() };
  });
}

/** Extracts the Markdown body under `## <version>` from a Changesets `CHANGELOG.md`, ignoring fenced code blocks. */
export function changelogEntryOf(changelog: string, version: string): string | undefined {
  const lines = changelog.split(/\r?\n/);
  let fence: { readonly char: '`' | '~'; readonly length: number } | undefined;
  let collecting = false;
  const collected: string[] = [];

  for (const line of lines) {
    if (fence !== undefined) {
      if (collecting) collected.push(line);

      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
      const marker = close?.[1];

      if (marker !== undefined && marker[0] === fence.char && marker.length >= fence.length) {
        fence = undefined;
      }

      continue;
    }

    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    const openMarker = open?.[1];
    const info = open?.[2] ?? '';

    if (openMarker !== undefined && (openMarker[0] === '~' || !info.includes('`'))) {
      fence = { char: openMarker[0] === '~' ? '~' : '`', length: openMarker.length };

      if (collecting) collected.push(line);

      continue;
    }

    const heading = /^(#{1,2})\s+(.+?)\s*$/.exec(line);

    if (heading !== null) {
      const depth = heading[1]?.length ?? 0;
      const text = heading[2] ?? '';

      if (collecting) break;

      if (depth === 2 && text === version) {
        collecting = true;
      }

      continue;
    }

    if (collecting) collected.push(line);
  }

  return collecting ? collected.join('\n').trim() : undefined;
}

/** Maps `<name>@<version>` tags to their verified CycloneDX `.cdx.json` file paths inside `sbomDir`. */
export function indexSboms(sbomDir: string): ReadonlyMap<string, string> {
  const dir = resolve(sbomDir);
  const files = readdirSync(dir)
    .filter((file) => file.endsWith('.cdx.json'))
    .sort();
  const byTag = new Map<string, string>();

  for (const file of files) {
    const filePath = join(dir, file);
    const doc: unknown = JSON.parse(readFileSync(filePath, 'utf8'));

    if (!isRecord(doc) || doc['bomFormat'] !== 'CycloneDX' || !isRecord(doc['metadata'])) {
      throw new Error(`Invalid CycloneDX SBOM file: ${filePath}`);
    }

    const component = doc['metadata']['component'];

    if (
      !isRecord(component) ||
      typeof component['name'] !== 'string' ||
      component['name'].trim() === '' ||
      typeof component['version'] !== 'string' ||
      component['version'].trim() === ''
    ) {
      throw new Error(`CycloneDX SBOM is missing metadata.component name or version: ${filePath}`);
    }

    const tag = `${component['name']}@${component['version']}`;

    if (byTag.has(tag)) {
      throw new Error(`Duplicate CycloneDX SBOM for ${tag}: ${filePath}`);
    }

    byTag.set(tag, filePath);
  }

  return byTag;
}

function indexPackageDirs(packagesDir: string): ReadonlyMap<string, string> {
  const dir = resolve(packagesDir);
  const byName = new Map<string, string>();

  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;

    const packageDir = join(dir, entry.name);
    const manifestPath = join(packageDir, 'package.json');

    if (!existsSync(manifestPath)) continue;

    const parsed: unknown = JSON.parse(readFileSync(manifestPath, 'utf8'));

    if (isRecord(parsed) && typeof parsed['name'] === 'string' && parsed['name'].trim() !== '') {
      byName.set(parsed['name'], packageDir);
    }
  }

  return byName;
}

function defaultRunGh(args: readonly string[], input?: string): GhResult {
  const result = spawnSync('gh', args, { encoding: 'utf8', input });

  if (result.error !== undefined) {
    throw result.error;
  }

  return {
    status: result.status ?? 1,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

function parseExistingRelease(raw: string, tag: string): ExistingRelease {
  const parsed: unknown = JSON.parse(raw);

  if (!isRecord(parsed) || typeof parsed['isDraft'] !== 'boolean' || !Array.isArray(parsed['assets'])) {
    throw new Error(`Unexpected response from gh release view ${tag}: ${raw.trim()}`);
  }

  const assets = parsed['assets'].map((entry: unknown) => {
    if (!isRecord(entry) || typeof entry['name'] !== 'string') {
      throw new Error(`Unexpected asset entry in gh release view ${tag}: ${raw.trim()}`);
    }

    return { name: entry['name'] };
  });

  return { isDraft: parsed['isDraft'], assets };
}

function assertGhOk(result: GhResult, action: string): void {
  if (result.status !== 0) {
    const detail = result.stderr.trim() || result.stdout.trim() || `exit status ${String(result.status)}`;

    throw new Error(`gh ${action} failed: ${detail}`);
  }
}

function planReleases(
  publishedPackages: readonly PublishedPackage[],
  sbomDir: string,
  packagesDir: string,
): readonly ReleasePlan[] {
  const sboms = indexSboms(sbomDir);
  const pkgDirs = indexPackageDirs(packagesDir);

  return publishedPackages.map(({ name, version }) => {
    const tag = `${name}@${version}`;
    const pkgDir = pkgDirs.get(name);

    if (pkgDir === undefined) {
      throw new Error(`No workspace package directory found for ${tag} under ${resolve(packagesDir)}.`);
    }

    const changelogPath = join(pkgDir, 'CHANGELOG.md');

    if (!existsSync(changelogPath)) {
      throw new Error(`Missing CHANGELOG.md for ${tag} at ${changelogPath}.`);
    }

    const notes = changelogEntryOf(readFileSync(changelogPath, 'utf8'), version);

    if (notes === undefined) {
      throw new Error(`Could not find changelog entry "## ${version}" for ${tag} in ${changelogPath}.`);
    }

    const sbomPath = sboms.get(tag);

    if (sbomPath === undefined) {
      throw new Error(`No CycloneDX SBOM matching ${tag} found in ${resolve(sbomDir)}.`);
    }

    return {
      tag,
      sbomPath,
      sbomName: basename(sbomPath),
      notes,
      prerelease: version.includes('-'),
    };
  });
}

/** Creates and publishes immutable GitHub Releases with their CycloneDX SBOMs for every published package. */
export function publishGitHubReleases(options: PublishGitHubReleasesOptions): readonly ReleaseOutcome[] {
  const runGh = options.runGh ?? defaultRunGh;
  const packagesDir = options.packagesDir ?? 'packages';
  const plans = planReleases(options.publishedPackages, options.sbomDir, packagesDir);
  const outcomes: ReleaseOutcome[] = [];

  for (const plan of plans) {
    const view = runGh(['release', 'view', '--json', 'isDraft,assets', '--', plan.tag]);

    if (view.status === 0) {
      const existing = parseExistingRelease(view.stdout, plan.tag);

      if (!existing.isDraft) {
        const hasSbom = existing.assets.some((asset) => asset.name === plan.sbomName);

        if (!hasSbom) {
          throw new Error(
            `Release ${plan.tag} is already published without ${plan.sbomName}; immutable releases cannot accept assets after publication.`,
          );
        }

        outcomes.push({ tag: plan.tag, action: 'skipped-published' });
        continue;
      }

      assertGhOk(
        runGh(['release', 'upload', '--clobber', '--', plan.tag, plan.sbomPath]),
        `release upload ${plan.tag}`,
      );
      assertGhOk(
        runGh(
          [
            'release',
            'edit',
            '--title',
            plan.tag,
            '--notes-file',
            '-',
            '--draft=false',
            ...(plan.prerelease ? ['--prerelease'] : []),
            '--',
            plan.tag,
          ],
          plan.notes,
        ),
        `release edit ${plan.tag}`,
      );
      outcomes.push({ tag: plan.tag, action: 'published-draft' });
      continue;
    }

    if (!/release not found/i.test(view.stderr)) {
      assertGhOk(view, `release view ${plan.tag}`);
    }

    assertGhOk(
      runGh(
        [
          'release',
          'create',
          '--verify-tag',
          '--title',
          plan.tag,
          '--notes-file',
          '-',
          ...(plan.prerelease ? ['--prerelease'] : []),
          '--',
          plan.tag,
          plan.sbomPath,
        ],
        plan.notes,
      ),
      `release create ${plan.tag}`,
    );
    outcomes.push({ tag: plan.tag, action: 'created' });
  }

  return outcomes;
}

if (import.meta.main) {
  const sbomDir = process.argv[2];

  if (sbomDir === undefined || sbomDir.trim() === '') {
    process.stderr.write('Usage: node tooling/release/github-releases.mts <sbom-dir>\n');
    process.exitCode = 2;
  } else {
    const rawPackages = process.env['PUBLISHED_PACKAGES'] ?? '[]';
    const publishedPackages = parsePublishedPackages(rawPackages);

    if (publishedPackages.length === 0) {
      process.stdout.write('No published packages reported; skipping GitHub release creation.\n');
    } else {
      const outcomes = publishGitHubReleases({ sbomDir, publishedPackages });

      for (const outcome of outcomes) {
        process.stdout.write(`${outcome.action}: ${outcome.tag}\n`);
      }
    }
  }
}
