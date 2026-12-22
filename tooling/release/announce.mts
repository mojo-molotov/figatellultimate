/**
 * The announcement of a release in GitHub Discussions, short, once npm serves every package:
 *
 *     git tags on this commit ──> the packages released ──┐
 *     their CHANGELOG.md ──> each change once ────────────┴──> title and body ──> printed, or posted with `--post`
 *
 *     node tooling/release/announce.mts [--post]
 *
 * Key design decisions:
 *     - One announcement for a release, not one per package as GitHub's releases are: eighteen would bury the news.
 *     - Written from the changesets, which are for users already. A few changes, the breaking ones first; the
 *       releases have the rest.
 *     - Printed unless asked otherwise: a post is public, and its subscribers are notified at once.
 *
 * Invariants, checked by `tooling/release/__tests__/announce.test.ts`:
 *     - A breaking change is always listed, whatever the number of changes.
 *     - A change shared by several packages is told once.
 *
 * Limitations:
 *     - The same announcement is looked for among the last fifty of the category.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as v from 'valibot';

const REPOSITORY = { owner: 'mojo-molotov', name: 'figatellultimate' } as const;
const SITE = `https://github.com/${REPOSITORY.owner}/${REPOSITORY.name}`;
const LEVELS = ['Major', 'Minor', 'Patch'] as const;

/** Changes listed at most, the breaking ones aside. */
const MAX_CHANGES = 5;

/** A package released, with its whole changelog. */
export interface ReleasedPackage {
  readonly name: string;
  readonly version: string;
  readonly changelog: string;
}

interface Change {
  readonly level: (typeof LEVELS)[number];
  readonly text: string;
}

/** The changes a changelog gives to a version: the first paragraph of each, the updates of dependencies aside. */
function changesOf({ version, changelog }: ReleasedPackage): readonly Change[] {
  const section = changelog.split(/^## /m).find((part) => part.split(/\r?\n/)[0]?.trim() === version) ?? '';

  return LEVELS.flatMap((level) => {
    const list = section.split(/^### /m).find((part) => part.startsWith(`${level} Changes`)) ?? '';

    return list
      .split(/^- /m)
      .slice(1)
      .filter((entry) => !entry.startsWith('Updated dependencies'))
      .map((entry) => ({
        level,
        text: (entry.split(/\r?\n\s*\r?\n/)[0] ?? '')
          .replace(/^[\da-f]{7,40}: /, '')
          .replace(/\s+/g, ' ')
          .trim(),
      }));
  });
}

/**
 * The announcement of a release.
 *
 * @param packages - The packages released together, at least one.
 * @returns Its title and its body, in Markdown.
 *
 * @example
 * announcementOf([{ name: '@figatellultimate/cli', version: '0.2.0', changelog }]).title; // 'figatellultimate 0.2.0'
 */
export function announcementOf(packages: readonly ReleasedPackage[]): {
  readonly title: string;
  readonly body: string;
} {
  const versions = [...new Set(packages.map(({ version }) => version))];
  const named = packages.map(({ name, version }) => `${name.replace('@figatellultimate/', '')} ${version}`);
  const others = named.length - 3;

  const title =
    versions.length === 1
      ? `figatellultimate ${versions[0] ?? ''}`
      : `New versions: ${named.slice(0, 3).join(', ')}${others > 0 ? ` and ${String(others)} more` : ''}`;

  const all = packages.flatMap(changesOf);
  const changes = LEVELS.flatMap((level) => all.filter((change) => change.level === level)).filter(
    ({ text }, index, sorted) => sorted.findIndex((change) => change.text === text) === index,
  );

  const breaking = changes.filter(({ level }) => level === 'Major');
  const listed = [...breaking, ...changes.slice(breaking.length, breaking.length + MAX_CHANGES)];
  const left = changes.length - listed.length;
  const count = packages.length === 1 ? 'One package is' : `${String(packages.length)} packages are`;

  const body = [
    `${count} out on npm.`,
    listed.map(({ level, text }) => `- ${level === 'Major' ? '**Breaking:** ' : ''}${text}`).join('\n'),
    left > 0
      ? `And ${String(left)} more in the [releases](${SITE}/releases).`
      : `Details in the [releases](${SITE}/releases).`,
    `To update: \`pnpm update --latest "@figatellultimate/*"\`. A question? Ask it in [Q&A](${SITE}/discussions/categories/q-a).`,
  ];

  return { title, body: body.filter((part) => part !== '').join('\n\n') };
}

const manifest = v.object({ name: v.string(), version: v.string(), private: v.optional(v.boolean()) });

/** The public packages whose tag is on the current commit, `core` and the command line first. */
function releasedHere(): readonly ReleasedPackage[] {
  const tags = new Set(execFileSync('git', ['tag', '--points-at', 'HEAD'], { encoding: 'utf8' }).split(/\r?\n/));
  const first = ['@figatellultimate/core', '@figatellultimate/cli', 'create-figatellultimate'];
  const rank = (name: string): number => (first.includes(name) ? first.indexOf(name) : first.length);

  return readdirSync('packages')
    .filter((folder) => existsSync(join('packages', folder, 'package.json')))
    .map((folder) => {
      const {
        name,
        version,
        private: hidden,
      } = v.parse(manifest, JSON.parse(readFileSync(join('packages', folder, 'package.json'), 'utf8')));
      const path = join('packages', folder, 'CHANGELOG.md');

      return { name, version, hidden, changelog: existsSync(path) ? readFileSync(path, 'utf8') : '' };
    })
    .filter(({ name, version, hidden }) => hidden !== true && tags.has(`${name}@${version}`))
    .sort((a, b) => rank(a.name) - rank(b.name));
}

function graphql(query: string, variables: Readonly<Record<string, string>>): unknown {
  const fields = Object.entries(variables).flatMap(([name, value]) => ['-f', `${name}=${value}`]);

  return JSON.parse(execFileSync('gh', ['api', 'graphql', '-f', `query=${query}`, ...fields], { encoding: 'utf8' }));
}

const category = v.object({ id: v.string(), slug: v.string() });

const found = v.object({
  data: v.object({
    repository: v.object({ id: v.string(), discussionCategories: v.object({ nodes: v.array(category) }) }),
  }),
});

const recent = v.object({
  data: v.object({
    repository: v.object({
      discussions: v.object({ nodes: v.array(v.object({ title: v.string(), url: v.string() })) }),
    }),
  }),
});

/** Posts the announcement, unless one with its title is there already. */
function post(title: string, body: string): string {
  const { repository } = v.parse(
    found,
    graphql(
      'query($owner:String!,$name:String!){repository(owner:$owner,name:$name){id discussionCategories(first:25){nodes{id slug}}}}',
      REPOSITORY,
    ),
  ).data;

  const id = repository.discussionCategories.nodes.find(({ slug }) => slug === 'announcements')?.id;

  if (id === undefined) throw new Error('GitHub Discussions has no "announcements" category.');

  const { nodes } = v.parse(
    recent,
    graphql(
      'query($owner:String!,$name:String!,$category:ID!){repository(owner:$owner,name:$name){discussions(first:50,categoryId:$category,orderBy:{field:CREATED_AT,direction:DESC}){nodes{title url}}}}',
      { ...REPOSITORY, category: id },
    ),
  ).data.repository.discussions;

  const already = nodes.find((discussion) => discussion.title === title);

  if (already !== undefined) return `Already announced: ${already.url}`;

  const created = v.parse(
    v.object({ data: v.object({ createDiscussion: v.object({ discussion: v.object({ url: v.string() }) }) }) }),
    graphql(
      'mutation($repository:ID!,$category:ID!,$title:String!,$body:String!){createDiscussion(input:{repositoryId:$repository,categoryId:$category,title:$title,body:$body}){discussion{url}}}',
      { repository: repository.id, category: id, title, body },
    ),
  );

  return `Announced: ${created.data.createDiscussion.discussion.url}`;
}

if (import.meta.main) {
  const packages = releasedHere();

  if (packages.length === 0) {
    process.stderr.write('No package was released from this commit: none of its tags names one.\n');
    process.exitCode = 1;
  } else {
    const { title, body } = announcementOf(packages);

    process.stdout.write(`${title}\n\n${body}\n`);

    if (process.argv.includes('--post')) process.stdout.write(`\n${post(title, body)}\n`);
  }
}
