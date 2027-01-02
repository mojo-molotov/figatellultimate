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
 *     - A change that can break is always listed, whatever their number: a major one, or a minor one before 1.0.0.
 *     - A change shared by several packages is told once.
 *     - Two releases never share a title, by which a post already made is known.
 *
 * Limitations:
 *     - The same announcement is looked for among the last fifty of the category.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import * as v from 'valibot';

import { creditedHandles } from '../contributor-credit.ts';

const REPOSITORY = { owner: 'mojo-molotov', name: 'figatellultimate' } as const;
const SITE = `https://github.com/${REPOSITORY.owner}/${REPOSITORY.name}`;
const LEVELS = ['Major', 'Minor', 'Patch'] as const;

/** Changes listed at most, those that can break aside. */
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
  /** Before 1.0.0, a break is a minor version, and so are some features: the reader has to look. */
  readonly mayBreak: boolean;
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
        mayBreak: level === 'Major' || (level === 'Minor' && version.startsWith('0.')),
        // Up to a blank line, a list or a block of code, which one line cannot hold.
        text: (entry.split(/\r?\n(?=\s*(?:\r?\n|[-*+]\s|\d+\.\s|```))/)[0] ?? '')
          .replace(/^[\da-f]{7,40}: /, '')
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/:$/, '.'),
      }));
  });
}

/**
 * The announcement of a release.
 *
 * @param packages - The packages released together, at least one.
 * @param all - Whether they are all the public packages: the version alone then names the release.
 * @param trailers - Git trailer lines since the previous release.
 * @returns Its title and its body, in Markdown.
 *
 * @example
 * announcementOf([{ name: '@figatellultimate/cli', version: '0.2.0', changelog }], false).title; // 'New version: cli 0.2.0'
 */
export function announcementOf(
  packages: readonly ReleasedPackage[],
  all: boolean,
  trailers = '',
): {
  readonly title: string;
  readonly body: string;
} {
  const versions = [...new Set(packages.map(({ version }) => version))];
  const named = packages.map(({ name, version }) => `${name.replace('@figatellultimate/', '')} ${version}`);
  const others = named.length - 3;

  const title =
    all && versions.length === 1
      ? `figatellultimate ${versions[0] ?? ''}`
      : `New version${named.length === 1 ? '' : 's'}: ${named.slice(0, 3).join(', ')}${others > 0 ? ` and ${String(others)} more` : ''}`;

  const told = packages.flatMap(changesOf);
  // Told once, and as one that may break as soon as it may for one of its packages.
  const changes = LEVELS.flatMap((level) => told.filter((change) => change.level === level))
    .filter(({ text }, index, sorted) => sorted.findIndex((change) => change.text === text) === index)
    .map((change) => ({ ...change, mayBreak: told.some(({ text, mayBreak }) => mayBreak && text === change.text) }));

  const listed = [
    ...changes.filter(({ mayBreak }) => mayBreak),
    ...changes.filter(({ mayBreak }) => !mayBreak).slice(0, MAX_CHANGES),
  ];
  const left = changes.length - listed.length;
  const count = packages.length === 1 ? 'One package is' : `${String(packages.length)} packages are`;

  // Older changesets may put the standard thank-you in the paragraph we publish.
  const handles = creditedHandles(trailers).filter(
    (handle) =>
      !listed.some(({ text }) => text.toLowerCase().includes(`thanks to ${handle.toLowerCase()} for the review.`)),
  );
  const body = [
    `${count} out on npm.`,
    listed
      .map(
        ({ level, text, mayBreak }) =>
          `- ${level === 'Major' ? '**Breaking:** ' : mayBreak ? '**Check before updating:** ' : ''}${text}`,
      )
      .join('\n'),
    left > 0
      ? `And ${String(left)} more in the [releases](${SITE}/releases).`
      : `Details in the [releases](${SITE}/releases).`,
    `To update: \`pnpm update --latest "@figatellultimate/*"\`. A question? Ask it in [Q&A](${SITE}/discussions/categories/q-a).`,
    handles.length ? `Thanks to ${handles.join(', ')}.` : '',
  ];

  return { title, body: body.filter((part) => part !== '').join('\n\n') };
}

const manifest = v.object({ name: v.string(), version: v.string(), private: v.optional(v.boolean()) });

/** The public packages whose tag is on the current commit, `core` and the command line first, and whether all are. */
function releasedHere(): { readonly packages: readonly ReleasedPackage[]; readonly all: boolean } {
  const tags = new Set(execFileSync('git', ['tag', '--points-at', 'HEAD'], { encoding: 'utf8' }).split(/\r?\n/));
  const first = ['@figatellultimate/core', '@figatellultimate/cli', 'create-figatellultimate'];
  const rank = (name: string): number => (first.includes(name) ? first.indexOf(name) : first.length);

  const known = readdirSync('packages')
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
    .filter(({ hidden }) => hidden !== true);

  const packages = known
    .filter(({ name, version }) => tags.has(`${name}@${version}`))
    .sort((a, b) => rank(a.name) - rank(b.name));

  return { packages, all: packages.length === known.length };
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

/** Exclude tags on the release itself. With no earlier package tag, include the entire history. */
export function releaseTrailers(cwd = process.cwd()): string {
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
  const parent = git('rev-list', '--parents', '-1', 'HEAD').split(' ')[1];
  const previous =
    parent &&
    git(
      'describe',
      '--tags',
      '--abbrev=0',
      '--always',
      '--match',
      '@figatellultimate/*@[0-9]*',
      '--match',
      'create-figatellultimate@[0-9]*',
      parent,
    );

  return git(
    '-c',
    'trailer.separators=:#',
    'log',
    '--format=%(trailers:only,unfold)',
    previous?.includes('@') ? `${previous}..HEAD` : 'HEAD',
  );
}

if (import.meta.main) {
  const { packages, all } = releasedHere();

  if (packages.length === 0) {
    process.stderr.write('No package was released from this commit: none of its tags names one.\n');
    process.exitCode = 1;
  } else {
    const { title, body } = announcementOf(packages, all, releaseTrailers());

    process.stdout.write(`${title}\n\n${body}\n`);

    if (process.argv.includes('--post')) process.stdout.write(`\n${post(title, body)}\n`);
  }
}
