/**
 * Pure Markdown import planner: maps source frontmatter to a target collection schema, rewrites relative asset links
 * into `public/` paths, checks missing assets, and produces a reviewable dry-run plan without overwriting existing
 * files unless explicitly confirmed.
 *
 *     source files + mapping + existing paths ──> planMarkdownImport ──> frozen MarkdownImportPlan
 *
 * Key design decisions:
 *     - Pure and side-effect free: CLI commands, migration scripts, and future Studio import wizards share one planner.
 *     - Existing destination files are marked `status: 'conflict'` (skipped) unless `overwrite: true`.
 *     - Relative image links (`./cover.png`, `../img/a.webp`) are rewritten against `publicPrefix` and checked
 *       against `availableAssets` when supplied.
 *
 * Invariants, checked by `tooling/__tests__/markdown-import.test.ts`:
 *     - Returned plan, actions, and warnings are frozen; inputs are never mutated.
 *     - Actions are sorted deterministically by destination path.
 */
import { posix } from 'node:path';

/** One source Markdown/MDX document supplied to `planMarkdownImport`. */
export interface MarkdownImportSource {
  readonly sourcePath: string;
  readonly content: string;
}

/** Options controlling frontmatter remapping, asset rewriting, and conflict handling. */
export interface MarkdownImportOptions {
  readonly targetDirectory: string;
  readonly publicPrefix?: string | undefined;
  readonly fieldMap?: Readonly<Record<string, string>> | undefined;
  readonly existingPaths?: readonly string[] | undefined;
  readonly availableAssets?: readonly string[] | undefined;
  readonly overwrite?: boolean | undefined;
}

/** One planned file action in a dry-run Markdown import. */
interface MarkdownImportAction {
  readonly sourcePath: string;
  readonly destinationPath: string;
  readonly status: 'create' | 'overwrite' | 'conflict';
  readonly rewrittenContent: string;
  readonly missingAssets: readonly string[];
  readonly mappedFields: readonly string[];
}

/** Frozen summary returned by `planMarkdownImport`. */
export interface MarkdownImportPlan {
  readonly actions: readonly MarkdownImportAction[];
  readonly createdCount: number;
  readonly conflictCount: number;
  readonly missingAssetCount: number;
  readonly ok: boolean;
}

const IMAGE_LINK = /!\[([^\]]*)\]\(([^)\s]+)\)/g;

function remapFrontmatter(
  content: string,
  fieldMap: Readonly<Record<string, string>>,
): { readonly content: string; readonly mappedFields: readonly string[] } {
  const lines = content.split(/\r?\n/);

  if (lines[0]?.trim() !== '---') {
    return { content, mappedFields: Object.freeze([]) };
  }

  let endIndex = -1;

  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index]?.trim() === '---') {
      endIndex = index;
      break;
    }
  }

  if (endIndex === -1) {
    return { content, mappedFields: Object.freeze([]) };
  }

  const mapped: string[] = [];

  for (let index = 1; index < endIndex; index += 1) {
    const line = lines[index] ?? '';
    const match = /^([A-Za-z0-9_-]+):(.*)$/.exec(line);

    if (match === null) continue;

    const key = match[1] ?? '';
    const rest = match[2] ?? '';
    const targetKey = fieldMap[key];

    if (targetKey !== undefined && targetKey !== key) {
      lines[index] = `${targetKey}:${rest}`;
      mapped.push(`${key}->${targetKey}`);
    }
  }

  return { content: lines.join('\n'), mappedFields: Object.freeze(mapped.sort()) };
}

function isExternalUrl(url: string): boolean {
  return /^(?:https?:|data:|mailto:|#)/i.test(url);
}

function rewriteAssets(
  content: string,
  sourcePath: string,
  publicPrefix: string,
  availableAssets: ReadonlySet<string> | undefined,
): { readonly content: string; readonly missingAssets: readonly string[] } {
  const sourceDir = posix.dirname(sourcePath.replaceAll('\\', '/'));
  const cleanPrefix = `/${publicPrefix.replace(/^\/+|\/+$/g, '')}`;
  const missing = new Set<string>();

  const rewritten = content.replace(IMAGE_LINK, (full, alt: string, rawUrl: string) => {
    if (isExternalUrl(rawUrl) || rawUrl.startsWith('/')) {
      return full;
    }

    const resolvedSource = posix.normalize(sourceDir === '.' ? rawUrl : posix.join(sourceDir, rawUrl));
    const fileName = posix.basename(resolvedSource);
    const nextUrl = `${cleanPrefix}/${fileName}`;

    if (availableAssets !== undefined && !availableAssets.has(resolvedSource) && !availableAssets.has(fileName)) {
      missing.add(resolvedSource);
    }

    return `![${alt}](${nextUrl})`;
  });

  return { content: rewritten, missingAssets: Object.freeze([...missing].sort()) };
}

/**
 * Builds a deterministic, read-only import plan for moving existing Markdown files into a figatellultimate collection.
 *
 * @param sources - Source Markdown/MDX files with POSIX-style relative paths and raw text.
 * @param options - Destination directory, frontmatter mapping, asset rewriting, and conflict flags.
 * @returns Frozen dry-run plan detailing every create, overwrite, conflict, and missing asset.
 *
 * @example
 * const plan = planMarkdownImport([{ sourcePath: 'blog/hello.md', content: '---\ndescription: Hi\n---\n\n# Hi\n' }], {
 *   targetDirectory: 'content/blog',
 *   fieldMap: { description: 'metadescription' },
 * });
 */
export function planMarkdownImport(
  sources: readonly MarkdownImportSource[],
  options: MarkdownImportOptions,
): MarkdownImportPlan {
  const targetDir = options.targetDirectory.replaceAll('\\', '/').replace(/\/+$/, '');
  const publicPrefix = options.publicPrefix ?? '/imported';
  const fieldMap = options.fieldMap ?? {};
  const existing = new Set((options.existingPaths ?? []).map((entry) => entry.replaceAll('\\', '/')));

  const availableAssets =
    options.availableAssets === undefined
      ? undefined
      : new Set(options.availableAssets.map((entry) => entry.replaceAll('\\', '/')));

  const overwrite = options.overwrite === true;

  const actions: MarkdownImportAction[] = sources.map((source) => {
    const normalizedSource = source.sourcePath.replaceAll('\\', '/').replace(/^\.\//, '');
    const destinationPath = `${targetDir}/${normalizedSource}`;
    const frontmatter = remapFrontmatter(source.content, fieldMap);
    const assets = rewriteAssets(frontmatter.content, normalizedSource, publicPrefix, availableAssets);
    const exists = existing.has(destinationPath);
    const status: MarkdownImportAction['status'] = exists ? (overwrite ? 'overwrite' : 'conflict') : 'create';

    return Object.freeze({
      sourcePath: normalizedSource,
      destinationPath,
      status,
      rewrittenContent: assets.content,
      missingAssets: assets.missingAssets,
      mappedFields: frontmatter.mappedFields,
    });
  });

  actions.sort((a, b) => a.destinationPath.localeCompare(b.destinationPath));

  const createdCount = actions.filter((action) => action.status === 'create').length;
  const conflictCount = actions.filter((action) => action.status === 'conflict').length;
  const missingAssetCount = actions.reduce((sum, action) => sum + action.missingAssets.length, 0);

  return Object.freeze({
    actions: Object.freeze(actions),
    createdCount,
    conflictCount,
    missingAssetCount,
    ok: conflictCount === 0 && missingAssetCount === 0,
  });
}

/**
 * Formats a `MarkdownImportPlan` as a concise human-readable dry-run report.
 *
 * @param plan - Import plan returned by `planMarkdownImport`.
 * @returns Plain-text summary showing each action, mapped fields, conflicts, and missing assets.
 *
 * @example
 * process.stdout.write(formatMarkdownImportPlan(plan));
 */
export function formatMarkdownImportPlan(plan: MarkdownImportPlan): string {
  const lines: string[] = [
    `Markdown import plan: ${String(plan.actions.length)} file(s) (${String(plan.createdCount)} create, ${String(plan.conflictCount)} conflict, ${String(plan.missingAssetCount)} missing asset(s))`,
  ];

  for (const action of plan.actions) {
    const mapped = action.mappedFields.length === 0 ? '' : ` [mapped: ${action.mappedFields.join(', ')}]`;

    lines.push(`- ${action.status.toUpperCase()} ${action.sourcePath} -> ${action.destinationPath}${mapped}`);

    for (const asset of action.missingAssets) {
      lines.push(`    missing asset: ${asset}`);
    }
  }

  return `${lines.join('\n')}\n`;
}
