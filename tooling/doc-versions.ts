/**
 * Pure versioned-documentation URL and banner resolver: maps a documentation version manifest onto canonical paths,
 * resolves the latest unprefixed alias, and marks older or deprecated releases with clear upgrade links.
 *
 *     DocVersion[] + slug ──> resolveDocVersionLinks ──> frozen DocVersionLink[]
 *
 * Invariants, checked by `tooling/__tests__/doc-versions.test.ts`:
 *     - Exactly one latest version maps to the unprefixed canonical path when `unprefixedLatest` is enabled.
 *     - Older or deprecated versions always point their upgrade banner back to the latest release URL.
 */

/** One declared documentation release entry. */
export interface DocVersion {
  readonly id: string;
  readonly label: string;
  readonly latest?: boolean | undefined;
  readonly deprecated?: boolean | undefined;
}

/** Resolved navigation link and banner state for one doc version. */
export interface DocVersionLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly isLatest: boolean;
  readonly isDeprecated: boolean;
  readonly bannerTargetHref?: string | undefined;
}

const normalizeSlug = (slug: string): string => slug.replace(/^\/+/, '').replace(/\/+$/, '');

/** Builds canonical versioned links and upgrade banner targets for a page slug. */
export function resolveDocVersionLinks(
  versions: readonly DocVersion[],
  slug: string,
  basePath = '/docs',
  unprefixedLatest = true,
): readonly DocVersionLink[] {
  const cleanBase = `/${normalizeSlug(basePath)}`;
  const cleanSlug = normalizeSlug(slug);
  const suffix = cleanSlug === '' ? '' : `/${cleanSlug}`;
  const latest = versions.find((version) => version.latest === true) ?? versions[0];

  const latestHref =
    latest === undefined
      ? cleanBase
      : unprefixedLatest
        ? `${cleanBase}${suffix}`
        : `${cleanBase}/${latest.id}${suffix}`;

  return Object.freeze(
    versions.map((version) => {
      const isLatest = latest !== undefined && version.id === latest.id;
      const href = isLatest && unprefixedLatest ? `${cleanBase}${suffix}` : `${cleanBase}/${version.id}${suffix}`;
      const isDeprecated = version.deprecated === true;

      return Object.freeze({
        id: version.id,
        label: version.label,
        href,
        isLatest,
        isDeprecated,
        ...(!isLatest ? { bannerTargetHref: latestHref } : {}),
      });
    }),
  );
}
