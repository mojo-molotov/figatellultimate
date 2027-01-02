/**
 * Diagnostic reports: one English template per code, saying where, why and how to fix; a problem repeated in many
 * files is summarized once (`report.test.ts`). Article length stays with each file even when several lengths match
 * so that authors can act on each suggestion separately (`surface.cli.test.ts`).
 */
import {
  CODE_GROUP_MESSAGES,
  diagnosticDocUrl,
  type Diagnostic,
  type OwnRootDiagnostic,
  type RouteShadowedDiagnostic,
} from '@figatellultimate/core';
import type { MessageDiagnostic } from '@figatellultimate/messages';

/** Text styling: colors in a terminal, identity in plain output. */
export interface Styler {
  readonly bold: (text: string) => string;
  readonly dim: (text: string) => string;
  readonly red: (text: string) => string;
  readonly yellow: (text: string) => string;
  readonly cyan: (text: string) => string;
  readonly green: (text: string) => string;
}

const identity = (text: string): string => text;

/**
 * No styling: plain output (CI, pipes, `NO_COLOR`, tests).
 *
 */
export const PLAIN: Styler = {
  bold: identity,
  dim: identity,
  red: identity,
  yellow: identity,
  cyan: identity,
  green: identity,
};

/** What the diagnostic says (`message`) and how to fix it (`hint`): English only, one template per code. */
export interface Explanation {
  readonly message: string;
  readonly hint?: string | undefined;
}

const quote = (value: unknown): string => `"${String(value)}"`;

const fileNameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

/** `docs/tailwind.md` and `docs/tailwind.mdx` are both `docs/tailwind`: one page in two formats. */
const withoutExtension = (path: string): string => path.replace(/\.[a-z0-9]+$/, '');

const didYouMean = (suggestions: readonly string[]): string | undefined =>
  suggestions.length === 0 ? undefined : `did you mean ${suggestions.map(quote).join(' or ')}?`;

/**
 * Plain-language explanation of every diagnostic code: where, why, how to fix.
 *
 * @param diagnostic - A content diagnostic.
 * @returns Its message and how to fix it, in English.
 */
export function explain(diagnostic: Diagnostic): Explanation {
  const d = diagnostic;

  switch (d.code) {
    case 'invalid-name':
      return {
        message: `${d.data.part === 'slug' ? 'file name' : `${d.data.part} folder`} ${quote(d.data.name)} ${/^-[-a-z0-9]*$/.test(d.data.name) ? 'starts with a dash: a letter or a digit comes first' : 'breaks the naming rule (lowercase letters, digits and dashes)'}`,
        hint: d.suggestions[0] === undefined ? undefined : `rename it to ${quote(d.suggestions[0])}`,
      };
    case 'name-too-long':
      return {
        message: `${quote(d.data.name)} is ${String(d.data.length)} characters long`,
        hint: `shorten it to ${String(d.data.max)} characters at most`,
      };
    case 'long-article':
      return {
        message: `this article has ${String(d.data.length)} characters, above the ${String(d.data.threshold)}-character threshold`,
        hint: d.data.inSeries
          ? 'split it into shorter parts within this series'
          : 'split it into shorter articles and optionally group them into a series',
      };
    case 'empty-metadata-field':
      return {
        message: `field ${quote(d.data.field)} is empty: the page is built without it`,
        hint: 'fill it in, or remove the line',
      };
    case 'unexpected-depth':
      return {
        message: `this file is not where the collection expects it (${String(d.data.folders)} folders)`,
        hint: `expected shape: ${d.data.expected}`,
      };
    case 'unknown-locale':
      return {
        message: `folder ${quote(d.data.folder)} is not a declared locale (${d.data.locales.join(', ')})`,
        hint:
          didYouMean(d.suggestions) ??
          'move the file out of it; drafts are marked with `draft: true`, not with a folder',
      };
    case 'missing-locale':
      return {
        message: 'this file is not in a locale folder (explicit notation)',
        hint: didYouMean(d.suggestions) ?? `put it under one of: ${d.data.locales.join(', ')}`,
      };
    case 'index-forbidden':
      return {
        message: `index.mdx is not allowed ${d.data.under === null ? 'at the collection root' : `directly under a ${d.data.under}`}`,
        hint: 'give the file a regular name',
      };
    case 'duplicate-default-locale':
      return {
        message: `the default locale ${quote(d.data.locale)} has two versions of this entry`,
        hint: `keep only one of this file and ${d.data.others.join(', ')}`,
      };
    case 'missing-translation':
      return {
        message: `this entry has no ${quote(d.data.locale)} version, and translations are strict`,
        hint: `write ${d.data.expected}, or set \`strict: false\` on the collection`,
      };
    case 'key-collision':
      if (d.data.others.every((other) => withoutExtension(other) === withoutExtension(d.sourcePath)))
        return {
          message: `this page is written twice, side by side: ${[d.sourcePath, ...d.data.others].map(fileNameOf).join(' and ')}`,
          hint: 'choose one of the two formats and remove the other file, or rename it if it is another page',
        };

      return {
        message: `this file and ${d.data.others.join(', ')} are the same entry`,
        hint: 'rename or remove one of them',
      };
    case 'url-collision':
      return {
        message: `this file has the same URL (${d.data.url}) as ${d.data.others.map((o) => `${o.collection}/${o.sourcePath}`).join(', ')}`,
        hint: 'rename one of them',
      };
    case 'folder-page-collision':
      return {
        message: `this file has the URL of a folder page (${d.data.url}${d.data.level === null ? ', the collection’s own page' : `, a ${d.data.level} page`})`,
        hint:
          d.data.level === null
            ? 'remove this file, or `root` from the collection’s folderPages'
            : `remove this file, or "${d.data.level}" from the collection’s folderPages levels`,
      };
    case 'listing-index-collision':
      return {
        message: `this file's listing has its index at ${d.data.url}, the URL of a batch of ${d.data.folder}`,
        hint: 'rename its folders: `pages` followed by a number is where folder pages keep their batches',
      };
    case 'term-page-collision':
      return {
        message: `${d.sourcePath === null ? 'a folder page' : 'this file'} has the URL of the ${d.data.taxonomy} page of "${d.data.term}" (${d.data.url})`,
        hint: `move ${d.sourcePath === null ? 'the folder' : 'this file'}, or change \`pages.base\` of the ${d.data.taxonomy} taxonomy`,
      };
    case 'route-shadowed':
      if (d.data.folder !== undefined) return hiddenRootText(d, d.data.folder);

      return {
        message: `${d.sourcePath === null ? 'a page' : 'this file'} is served at ${d.data.url}, under the prefix of the ${quote(d.data.shadowedBy)} route: that route answers it, and does not know it (a 404)`,
        hint: `move ${d.sourcePath === null ? 'its folder' : 'this file'} out of ${quote(`/${d.data.shadowedBy}`)}, or give its collection another base; with one route serving every page, set \`splitRoutes: false\`${d.data.shadowedBy === 'tags' ? "; for the blog's tag pages: `pages: { base: '…' }` in `blogPreset`'s `tags` moves them, `pages: false` serves none" : ''}`,
      };
    case 'own-root':
      return ownRootText(d);
    case 'migration-identity':
      return {
        message: `the migrated file reparses as ${quote(`${d.data.found.locale}/${d.data.found.key}`)} instead of ${quote(`${d.data.expected.locale}/${d.data.expected.key}`)}`,
        hint: 'rename the file or adjust the locale notation so migration preserves its identity',
      };
    case 'case-collision':
      return {
        message: `this file and ${d.data.others.join(', ')} only differ by case`,
        hint: "a case-insensitive file system (Windows' among them) sees them as one file: rename one",
      };
    case 'ugly-index':
      return {
        message: `a ${quote(d.data.folder)} folder sits next to this file`,
        hint: d.suggestions[0] === undefined ? undefined : `move the file to ${quote(d.suggestions[0])}`,
      };
    case 'untidy-name':
      return {
        message: `${d.data.part === 'slug' ? 'file name' : 'folder'} ${quote(d.data.name)} has a dash too many: two in a row, or one at its end`,
        hint: `rename it to ${quote(d.suggestions[0] ?? '')}, and redirect the old address if it was published`,
      };
    case 'unused-folder-image':
      return {
        message: `an image is declared for the folder "${d.data.path}", which holds no entry`,
        hint: didYouMean(d.suggestions) ?? 'fix the folder path in folderPages.images, or remove it',
      };
    case 'folder-image-fallback':
      return {
        message:
          d.data.fallback === 'newest-entry'
            ? `the folder "${d.data.path}" shows its newest entry's image: none declared in folderPages.images`
            : `the folder "${d.data.path}" shows no image: none declared in folderPages.images, and its entries have no image field`,
      };
    case 'shallow-git-history':
      return {
        message: `${String(d.data.entries)} ${d.data.entries === 1 ? 'entry gets' : 'entries get'} no modification date from git: this clone is shallow, and git does not know when ${d.data.entries === 1 ? 'it' : 'they'} last changed, so ${d.data.entries === 1 ? 'its' : 'their'} publication date stands in, if any`,
        hint: `fetch the whole history before building (\`fetch-depth: 0\` in actions/checkout, \`GIT_DEPTH: 0\` on GitLab, \`git fetch --unshallow || true\` elsewhere)${d.data.field === null ? '' : `, or write \`${d.data.field}:\` in the frontmatter`}`,
      };
    case 'unused-reservation':
      return {
        message: `the reservation ${quote(d.data.pattern)} matches no entry`,
        hint: didYouMean(d.suggestions) ?? 'remove it from `reserved`',
      };
    case 'unused-test-only':
      return {
        message: `the test-only pattern ${quote(d.data.pattern)} matches no entry`,
        hint: didYouMean(d.suggestions) ?? 'remove it from `testOnly`',
      };
    case 'missing-frontmatter-field':
      return {
        message: `required frontmatter field ${quote(d.data.field)} is missing`,
        hint: `add \`${d.data.field}:\` to the frontmatter`,
      };
    case 'invalid-frontmatter-field':
      return { message: `frontmatter field ${quote(d.data.field)}: ${d.data.message}` };
    case 'invalid-frontmatter':
      return { message: `invalid frontmatter: ${d.data.message}` };
    case 'unknown-inherit-locale':
      return {
        message: `\`inherit: ${d.data.locale}\` names a locale the site does not declare`,
        hint: didYouMean(d.suggestions) ?? 'name one of the declared locales, or remove `inherit:`',
      };
    case 'missing-inherit-source':
      return {
        message: `\`inherit: ${d.data.locale}\` has no version to take its fields from: no ${d.data.locale} version of ${quote(d.data.key)}`,
        hint: `add the ${d.data.locale} version, or write the fields in this file and remove \`inherit:\``,
      };
    case 'inherit-cycle':
      return {
        message: `the versions inherit from each other in a loop (${d.data.locales.join(' → ')}): no field to start from`,
        hint: 'remove `inherit:` from one of them',
      };
    case 'missing-shared-field':
      return {
        message: `required field ${quote(d.data.field)} is shared, but there is no ${d.data.locale} version of ${quote(d.data.key)} to take it from`,
        hint: `add the ${d.data.locale} version, or write \`${d.data.field}:\` in this file`,
      };
    case 'unreadable-source':
      return { message: `the content source cannot read this file: ${d.data.message}` };
    case 'missing-document':
      return {
        message: 'the content source produced no document for this file',
        hint: d.data.selected
          ? 'check its frontmatter syntax (an unclosed YAML value drops the file silently)'
          : 'the collection leaves it out: check `include` and `exclude` in content-collections.ts',
      };
    case 'extension-mismatch': {
      const { extension, missingFrom, extensions } = d.data;
      const files = `${String(d.data.files)} ${extension} ${d.data.files === 1 ? 'file is' : 'files are'} left out of the site`;

      return missingFrom === 'config'
        ? {
            message: `${files}: content-collections.ts reads ${extension}, figatellultimate.config.ts does not`,
            hint: `in figatellultimate.config.ts, write extensions: [${[...extensions, extension].map((e) => `'${e}'`).join(', ')}], or remove ${extension} from \`include\` in content-collections.ts`,
          }
        : {
            message: `${files}: figatellultimate.config.ts lists ${extension}, content-collections.ts does not read it`,
            hint: `in content-collections.ts, add ${extension} to the collection's \`include\`, or remove it from \`extensions\` in figatellultimate.config.ts`,
          };
    }
    case 'unwritten-field':
      return {
        message: `\`${d.data.option}\` names the field ${quote(d.data.field)}, which no file writes${d.data.option === 'draft' ? ': drafts are published' : ''}`,
        hint: didYouMean(d.suggestions),
      };
    case 'stripped-field':
      return {
        message: `\`${d.data.option}\` names the field ${quote(d.data.field)}, which files write and the schema leaves out${d.data.option === 'draft' ? ': drafts are published' : ''}`,
        hint: `declare ${quote(d.data.field)} in the collection's schema, in content-collections.ts`,
      };
    case 'unknown-taxonomy-term':
      return {
        message: `${quote(d.data.term)} is not a known ${d.data.taxonomy} term (field ${quote(d.data.field)})`,
        hint: didYouMean(d.suggestions) ?? `declare it in the ${quote(d.data.taxonomy)} taxonomy`,
      };
    case 'duplicate-taxonomy-term':
      return { message: `${quote(d.data.term)} appears twice in ${quote(d.data.field)}`, hint: 'remove the duplicate' };
    case 'invalid-taxonomy-reference':
      return {
        message: `field ${quote(d.data.field)} must be a ${d.data.taxonomy} term or a list of them`,
        hint: `e.g. \`${d.data.field}: [a, b]\``,
      };
    case 'invalid-taxonomy-order':
      return {
        message: `field ${quote(d.data.field)} orders ${d.data.taxonomy} entries and must be a positive whole number`,
        hint: `e.g. \`${d.data.field}: 1\``,
      };
    case 'orphan-taxonomy-order':
      return {
        message: `field ${quote(d.data.field)} sets a ${d.data.taxonomy} order, but this entry belongs to no ${d.data.taxonomy}`,
        hint: `add a ${d.data.taxonomy} reference, or remove \`${d.data.field}\``,
      };
    case 'duplicate-taxonomy-order':
      return {
        message: `${d.data.taxonomy} ${quote(d.data.term)} already has an entry at position ${String(d.data.order)} (${d.data.others.join(', ')})`,
        hint: `give each entry in ${quote(d.data.term)} its own \`${d.data.field}\` number`,
      };
    case 'unknown-term-content':
      return {
        message: `${quote(d.data.term)} is not a ${d.data.taxonomy} term: this file is a term's content, named after it`,
        hint:
          didYouMean(d.suggestions) ??
          `rename it after a term, or declare ${quote(d.data.term)} in the ${quote(d.data.taxonomy)} taxonomy`,
      };
    case 'invalid-draft-flag':
      return { message: `field ${quote(d.data.field)} must be true or false` };
    case 'invalid-metadata-field':
      return {
        message: `field ${quote(d.data.field)} is read as site metadata and must be ${METADATA_EXPECTATIONS[d.data.expected]}`,
        hint: 'fix the frontmatter, or change `metadata` in the collection',
      };
    case 'invalid-related-field':
      return {
        message: `field ${quote(d.data.field)} must be a list of entry keys`,
        hint: `e.g. \`${d.data.field}: [news/launch, guides/setup]\``,
      };
    case 'duplicate-related-entry':
      return {
        message: `${quote(d.data.key)} appears twice in ${quote(d.data.field)}`,
        hint: 'remove the duplicate',
      };
    case 'self-related-entry':
      return {
        message: `this entry lists itself in ${quote(d.data.field)}`,
        hint: 'remove its own key from the list',
      };
    case 'unknown-related-entry':
      return {
        message: {
          'unknown-collection': `${quote(d.data.key)} names no declared collection (field ${quote(d.data.field)})`,
          'unknown-entry': `${quote(d.data.key)} is not an entry of collection ${quote(d.data.target)} (field ${quote(d.data.field)})`,
          untranslated: `related entry ${quote(d.data.key)} has no ${quote(d.data.locale)} version in this build`,
          unmounted: `${quote(d.data.key)} has no page to link to: collection ${quote(d.data.target)} is not mounted`,
        }[d.data.reason],
        hint:
          didYouMean(d.suggestions) ??
          {
            'unknown-collection': 'write <collection>:<key>, with a collection of figatellultimate.config.ts',
            'unknown-entry': 'choose an entry key of this collection, or <collection>:<key> for another one',
            untranslated: `add its ${d.data.locale} version, or choose another key`,
            unmounted: 'choose an entry that has a page',
          }[d.data.reason],
      };
    case 'missing-mdx-component':
      return {
        message: `MDX component ${quote(d.data.component)} points to missing module ${quote(d.data.from)}`,
        hint: `create the module, or fix \`mdx.clientComponents.${d.data.component}\` in figatellultimate.config.ts`,
      };
    case 'unsupported-mdx-esm':
      return {
        message: `MDX ${d.data.kind}s are not supported: content must stay static`,
        hint:
          d.data.kind === 'import'
            ? 'declare components in `mdx.clientComponents` and use their tags directly'
            : 'move metadata to the frontmatter',
      };
    case 'unsupported-mdx-expression':
      return {
        message: 'The MDX expression must evaluate to text, a finite number or an empty value',
        hint: 'check the expression and its build limits, or move the logic into a declared component',
      };
    case 'unsupported-mdx-prop':
      return {
        message: `prop ${quote(d.data.property)} of <${d.data.component}> must evaluate to JSON data or undefined`,
        hint: 'pass each prop by name and move values that require execution at render time into the component',
      };
    case 'cannot-list-directory':
      return {
        message: `cannot list ${quote(d.data.directory)} (${d.data.reason})`,
        hint: 'check the collection directory in the content source config',
      };
    case 'nested-directories': {
      const { directory, other, otherDirectory } = d.data;
      const name = directory.slice(directory.lastIndexOf('/') + 1);
      const parent = otherDirectory.includes('/') ? otherDirectory.slice(0, otherDirectory.lastIndexOf('/') + 1) : '';

      const beside = `${parent}${name}`;

      return {
        message:
          directory === otherDirectory
            ? `the collections ${quote(d.collection)} and ${quote(other)} read the same folder, ${quote(directory)}`
            : `the folder of the collection ${quote(d.collection)}, ${quote(directory)}, is inside the one of ${quote(other)}, ${quote(otherDirectory)}: its files would belong to both`,
        hint:
          directory === otherDirectory || otherDirectory === '' || beside === otherDirectory
            ? 'give each collection its own folder, side by side, in content-collections.ts'
            : `put them side by side, e.g. ${quote(beside)} next to ${quote(otherDirectory)}, in content-collections.ts: the address comes from the collection’s \`base\`, not from its folder`,
      };
    }
    case 'missing-image':
      if (d.data.bareSpace)
        return {
          message: `${quote(d.data.image)} contains a space, so Markdown displays the image markup as text`,
          hint: `use ${quote(d.data.image.replaceAll(' ', '%20'))} or enclose the path in angle brackets`,
        };

      return {
        message: `${quote(d.data.image)}${d.data.field === null ? ', an image of the text,' : ` (${d.data.field})`} is not in ${quote(d.data.publicDirectory)}: the page would show a broken image`,
        hint:
          didYouMean(d.suggestions) ??
          `add the file to ${quote(d.data.publicDirectory)}, or fix the path (from the site's root, e.g. /covers/news.jpeg)`,
      };
    case 'collection-noindex': {
      const optIn = d.data.optedIn > 0 ? ` (${String(d.data.optedIn)} indexed all the same, with noindex: false)` : '';

      return {
        message: `${quote(d.collection)} has indexed: false: search engines are asked not to index ${String(d.data.entries)} of its entries, left out of the sitemap and llms.txt${optIn}`,
        hint: 'to have an entry indexed, write noindex: false in its frontmatter (the field the collection declares in metadata.noindex)',
      };
    }
    case 'taxonomy-noindex':
      return {
        message: `taxonomy pages under /${d.data.base} have indexed: false — marked noindex and omitted from sitemap`,
      };
    case 'indexing-mismatch':
      return {
        message: `search engines may index this page in ${d.data.indexed.join(', ')}, but not in ${d.data.noindex.join(', ')}`,
        hint: 'give every language the same noindex, or the same robots',
      };
    case 'dead-link':
      if (d.data.fragment !== undefined)
        return {
          message: `the link to ${quote(d.data.link)} points to a missing anchor`,
          hint: didYouMean(d.suggestions) ?? 'use an existing heading or add an id to the destination',
        };

      return {
        message: `the link to ${quote(d.data.link)} leads to no page of this site`,
        hint: didYouMean(d.suggestions) ?? 'write the address of a page as its readers see it, its language included',
      };
    case 'invalid-redirects-file':
      return {
        message: `the redirect table is not a list of ${d.data.expected}`,
        hint: 'fix the file, or remove it',
      };
    case 'invalid-redirect': {
      const redirect = `the redirect from ${quote(d.data.from)} to ${quote(d.data.to)}`;

      return {
        invalid: /^\/.*[?#]/.test(d.data.from)
          ? {
              message: `${redirect} never applies: an old address is matched without what follows "?" or "#"`,
              hint: 'write the path alone; to redirect by query, use `has` in the redirects of next.config',
            }
          : {
              message: `${redirect} is not one of an address of this site`,
              hint: 'start both with "/"; only the target may be a full address, https:// included',
            },
        duplicate: {
          message: `${quote(d.data.from)} is redirected twice: only the first redirect counts`,
          hint: 'keep one of them',
        },
        loop: {
          message: `${redirect} comes back to where it started: the page never opens`,
          hint: 'remove it, or point it at the page that exists',
        },
        chain: {
          message: `${redirect} leads to another redirect`,
          hint: `point it at the last address: ${quote(d.data.end ?? d.data.to)}`,
        },
        'missing-target': {
          message: `${redirect} leads to no page of this site`,
          hint: didYouMean(d.suggestions) ?? 'write the address of a page as its readers see it, its language included',
        },
      }[d.data.problem];
    }
    case 'doubtful-redirect': {
      const redirect = `the redirect from ${quote(d.data.from)} to ${quote(d.data.to)}`;

      return {
        chain: {
          message: `${redirect} leads to another writing of the page's address, redirected once more`,
          hint: `point it at the page's own address: ${quote(d.data.end ?? d.data.to)}`,
        },
        'hidden-page': {
          message: `${redirect} hides a page: ${quote(d.data.from)} is the address of one, which nobody can open`,
          hint: 'remove the redirect, or the page',
        },
        'missing-target': {
          message: `${redirect} leads to no page of the content: only the app can tell whether it answers`,
          hint: didYouMean(d.suggestions) ?? 'open the address; if it is right, write it in full, https:// included',
        },
      }[d.data.problem];
    }
    case 'missing-redirect':
      return {
        message: `a page moved from ${quote(d.data.from)} to ${quote(d.data.to)}, and its old address is not redirected`,
        hint: `if it was published, add { "from": "${d.data.from}", "to": "${d.data.to}" }`,
      };
    case 'unknown-canonical':
      return {
        message: `field ${quote(d.data.field)} names ${quote(d.data.url)} as the original, but no page of this site has this address`,
        hint: didYouMean(d.suggestions) ?? 'write the path of a page as its readers see it, its language included',
      };
    case 'canonical-elsewhere':
      return {
        canonical: {
          message: 'names another address as its original — search engines are sent there, the sitemap leaves it out',
          hint: 'they may ignore this hint: to keep the page out of their results for certain, mark it noindex',
        },
        noindex: {
          message: 'names another address as its original — hidden by noindex, so its canonical is not announced',
          hint: 'to send search engines to the original instead, remove noindex',
        },
      }[d.data.treatment];
    case 'entry-noindex':
      return {
        message: `marked ${quote(d.data.directives)} — omitted from sitemap, llms.txt, feeds and local search`,
        hint: 'use own() or metadataOf() when rendering this entry via a typed getter so the robots meta tag is emitted',
      };
  }
}

const CONTENT_ROOTS = ['content', 'taxonomies', CODE_GROUP_MESSAGES.root] as const;

const isContentKey = (key: string): boolean => CONTENT_ROOTS.some((root) => key === root || key.startsWith(`${root}.`));

/**
 * Plain-language explanation of every message diagnostic code.
 *
 * @param diagnostic - A message diagnostic.
 * @returns Its message and how to fix it, in English.
 */
export function explainMessage(diagnostic: MessageDiagnostic): Explanation {
  const d = diagnostic;
  const key = quote(d.key ?? '');

  switch (d.code) {
    case 'missing-message-module':
      return {
        message: `no messages for the locale ${quote(d.data.locale)}`,
        hint: `create ${d.file} with the default locale's keys`,
      };
    case 'unknown-message-module':
      return {
        message: `${quote(d.data.name)} is not a declared locale (${d.data.locales.join(', ')})`,
        hint: didYouMean(d.suggestions) ?? 'declare the locale in defineLocales, or remove the file',
      };
    case 'unreadable-message-module':
      return {
        message: `this module cannot be loaded: ${d.data.message}`,
        hint: 'message modules run in Node, like the config: erasable TypeScript only (no enum, no namespace)',
      };
    case 'unreadable-messages-folder':
      return {
        message: `the messages folder cannot be listed (${d.data.reason})`,
        hint: 'check its permissions, or `messages.directory` in the config: it must name a folder',
      };
    case 'invalid-message-module':
      return d.key === null
        ? { message: `the default export must be an object of messages (found ${d.data.found})` }
        : { message: `${key} must be a text or a group of messages (found ${d.data.found})` };
    case 'missing-message':
      return {
        message: `${key} is missing (${d.data.expected === 'text' ? 'a text' : 'a group of messages'})`,
        hint: isContentKey(d.key ?? '')
          ? 'the content requires it in every locale: translate the folder or term'
          : 'every locale needs the keys of the default locale',
      };
    case 'unknown-message':
      return {
        message: `${key} is ${d.data.against === 'content' ? 'not required by the content' : 'not in the default locale'}`,
        hint:
          didYouMean(d.suggestions) ??
          (d.data.against === 'content'
            ? 'remove it (no such folder or term)'
            : 'add it to the default locale first, or remove it'),
      };
    case 'unused-message':
      return {
        message: `${key} is not used by the app`,
        hint: 'remove it from the schema and every locale, or keep it: // figatellultimate-keep: <why>, above it in the schema',
      };
    case 'invalid-message-syntax':
      return { message: `${key} is not valid ICU (${d.data.problem} at character ${String(d.data.offset)})` };
    case 'message-arguments-mismatch':
      return {
        message: `${key} takes ${d.data.found.join(', ') || 'no argument'} instead of ${d.data.expected.join(', ') || 'no argument'}`,
        hint: 'use the same arguments as the default locale',
      };
    case 'message-argument-conflict':
      return {
        message: `${key} uses {${d.data.argument}} as ${d.data.kinds.map((kind) => ARGUMENT_USES[kind]).join(' and as ')}: no value makes sense as both`,
        hint:
          d.data.kinds.includes('date') || !d.data.kinds.includes('number')
            ? 'give each use an argument of its own, such as {day} and {dayText}'
            : 'add `other {…}` to the choice, which then takes any number, or give each use an argument of its own',
      };
    case 'missing-plural-other':
      return {
        message: `${key}: the plural of {${d.data.argument}} has no \`other\` case`,
        hint: 'add `other {…}`: ICU requires it',
      };
    case 'missing-plural-category':
      return {
        message: `${key}: the plural of {${d.data.argument}} lacks ${d.data.categories.join(', ')} for this locale`,
        hint: 'add these cases, unless such numbers cannot occur here',
      };
    case 'unknown-navigation-label':
      return {
        message: `the navigation label ${key} of ${quote(d.data.collection)} is not a message of this locale`,
        hint: didYouMean(d.suggestions) ?? 'add it to the messages, or change the label in figatellultimate.config.ts',
      };
    case 'unknown-term-list-message':
      return {
        message: `the ${d.data.field} ${key} of the list of the ${d.data.taxonomy} is not a message of this locale`,
        hint:
          didYouMean(d.suggestions) ??
          `add it to the messages, or change \`root.${d.data.field}\` in the pages of the ${d.data.taxonomy} taxonomy`,
      };
  }
}

/** How each use of a message's argument is described to the author. */
const ARGUMENT_USES = {
  text: 'a plain text',
  number: 'a number',
  date: 'a date',
  select: 'a choice (select)',
} as const satisfies Readonly<Record<string, string>>;

/** How each kind of metadata field is described to the author. */
const METADATA_EXPECTATIONS = {
  text: 'a text',
  'list of texts': 'a list of texts',
  boolean: 'a boolean, true or false',
  number: 'a number, e.g. 2',
  date: 'a real date, e.g. "2026-11-04" or "2026-11-04 21:00"',
  'robots directives': 'robots directives, e.g. "noindex" or "noindex, nofollow"',
  'canonical URL':
    'an absolute URL or a path of this site, without "#", e.g. "https://example.com/page" or "/blog/news/launch"',
} as const;

/** A page of the content at the root of a taxonomy's pages, which a folder of the app answers first. */
function hiddenRootText(
  d: RouteShadowedDiagnostic,
  folder: string,
): { readonly message: string; readonly hint: string } {
  const last = folder.split('/').at(-1) ?? '';
  const page = d.sourcePath === null ? 'a page' : 'this file';

  return last.startsWith('[[')
    ? {
        message: `${page} is served at ${d.data.url}, which the app's \`${folder}\` answers first, and does not know (a 404)`,
        hint: `rename that folder's \`${last}\` to \`${last.slice(1, -1)}\`: it then answers what is under ${quote(`/${d.data.shadowedBy}`)}, and leaves that address to your page`,
      }
    : {
        message: `${page} is served at ${d.data.url}, where the app's \`${folder}/page\` lists the terms: that page answers first, without a list to show (a 404)`,
        hint: `keep one: remove that page of the app and set \`root: 'own'\` in the pages of the taxonomy, or remove yours`,
      };
}

/** What is at the root of a taxonomy's pages, when the config says otherwise. */
function ownRootText(d: OwnRootDiagnostic): { readonly message: string; readonly hint: string } {
  const { url, taxonomy, base, declared, found } = d.data;

  if (found === 'list')
    return {
      message: `the app's page at ${url} lists the ${taxonomy}, and \`root: '${declared}'\` leaves it no list to show (a 404)`,
      hint: `for the list, set \`root: 'list'\` in the pages of the ${taxonomy} taxonomy; otherwise, ${declared === 'own' ? 'write yours in its place' : 'remove that page'}`,
    };

  if (found === 'own')
    return {
      message: `${d.sourcePath === null ? 'the site has' : 'this file is'} a page of yours at ${url}, ${declared === 'list' ? `where the list of the ${taxonomy} would be` : 'where the config announces none'}`,
      hint: `to keep yours, set \`root: 'own'\` in the pages of the ${taxonomy} taxonomy; ${declared === 'list' ? 'for the list, remove yours' : 'otherwise, remove it'}`,
    };

  return declared === 'list'
    ? {
        message: `the list of the ${taxonomy} has no page: nothing serves ${url}`,
        hint: `write \`app/[locale]/${base}/page.tsx\` with the blog kit's \`tagListRoute\`, or a page of yours for another taxonomy; for no list, set \`root: 'none'\` in the pages of the ${taxonomy} taxonomy`,
      }
    : {
        message: `\`root: 'own'\` announces a page of yours at ${url}, and nothing serves one`,
        hint: `write it, in the content or in \`app/\`, or set \`root: 'none'\` in the pages of the ${taxonomy} taxonomy`,
      };
}

/** Whether a diagnostic is about the redirect table, which belongs to no collection: at the project's root. */
const isAboutRedirects = (d: Diagnostic): boolean =>
  d.code === 'invalid-redirects-file' ||
  d.code === 'invalid-redirect' ||
  d.code === 'doubtful-redirect' ||
  d.code === 'missing-redirect';

/** What a content diagnostic is about: `collection` names a taxonomy in some, and nothing declared in others. */
function subjectOf(d: Diagnostic): { readonly collection?: string; readonly taxonomy?: string } {
  if (isAboutRedirects(d) || d.code === 'missing-mdx-component') return {};

  // A taxonomy's pages, unless a content file is at fault.
  const isAboutTaxonomy =
    d.code === 'taxonomy-noindex' ||
    (d.sourcePath === null &&
      (d.code === 'own-root' || (d.code === 'route-shadowed' && d.data.taxonomy !== undefined)));

  return isAboutTaxonomy ? { taxonomy: d.collection } : { collection: d.collection };
}

/** The file a content diagnostic is about, from the project's root; `null` when it is about the declaration itself. */
function fileOf(d: Diagnostic, directories: Readonly<Record<string, string>>): string | null {
  if (isAboutRedirects(d)) return d.sourcePath;

  return d.sourcePath === null ? null : `${directories[d.collection] ?? d.collection}/${d.sourcePath}`;
}

/** A problem as data, for a program: what the text report says, its fields apart. */
export interface Problem extends Explanation {
  readonly severity: Diagnostic['severity'];
  readonly code: string;
  /** Published documentation URL for this diagnostic or error code. */
  readonly docsUrl?: string | undefined;
  /** The file to fix, from the project's root; `null` or left out when the problem is in no file. */
  readonly file?: string | null | undefined;
  /** The collection it is about; left out for a taxonomy, the configuration and the redirect table. */
  readonly collection?: string | undefined;
  /** The taxonomy it is about, for a problem of its pages. */
  readonly taxonomy?: string | undefined;
  /** The URL that cannot be served or indexed. */
  readonly url?: string | undefined;
  /** The message's key, in the locale's file; `null` for the whole file. */
  readonly key?: string | null | undefined;
  /** The facts the message is written from, by code. */
  readonly data?: unknown;
  readonly suggestions?: readonly string[] | undefined;
}

/**
 * The diagnostics of a run as data.
 *
 * @param diagnostics - The content diagnostics.
 * @param directories - Each collection's directory.
 * @param messages - The message diagnostics and the messages folder.
 * @returns A problem per diagnostic, in their order, the content's first.
 */
export function problemsOf(
  diagnostics: readonly Diagnostic[],
  directories: Readonly<Record<string, string>>,
  messages?: MessagesReport,
): Problem[] {
  return [
    ...diagnostics.map((d) => ({
      severity: d.severity,
      code: d.code,
      docsUrl: diagnosticDocUrl(d.code),
      file: fileOf(d, directories),
      ...subjectOf(d),
      ...explain(d),
      data: d.data,
      suggestions: d.suggestions,
    })),
    ...(messages?.diagnostics ?? []).map((d) => ({
      severity: d.severity,
      code: d.code,
      docsUrl: diagnosticDocUrl(d.code),
      file: `${messages?.directory ?? 'messages'}/${d.file}`,
      key: d.key,
      ...explainMessage(d),
      data: d.data,
      suggestions: d.suggestions,
    })),
  ];
}

function locationOf(d: Diagnostic, directories: Readonly<Record<string, string>>): string {
  const file = fileOf(d, directories);

  if (file !== null) return file;

  const { collection, taxonomy } = subjectOf(d);

  if (taxonomy !== undefined) return `${taxonomy} (taxonomy)`;

  return collection === undefined ? 'the configuration' : `${collection} (collection)`;
}

/** The message diagnostics of a run, and the folder of the files they name. */
export interface MessagesReport {
  readonly diagnostics: readonly MessageDiagnostic[];
  readonly directory: string;
}

/** What the report reads of any diagnostic, content or message. */
type Reported = Pick<Diagnostic | MessageDiagnostic, 'code' | 'severity'>;

/** Minimum number of files sharing the same problem for it to be summarized once. */
const GROUPING_THRESHOLD = 3;

/**
 * Report lines: identical problems found in many files are summarized once with the list of files; the others are
 * grouped by file. Deterministic (input order).
 *
 * @param diagnostics - The content diagnostics.
 * @param directories - Each collection's directory, to show project-relative paths.
 * @param style - Colors in a terminal, none otherwise.
 * @param messages - The message diagnostics and the messages folder.
 * @returns The report's lines.
 */
export function reportLines(
  diagnostics: readonly Diagnostic[],
  directories: Readonly<Record<string, string>>,
  style: Styler = PLAIN,
  messages?: MessagesReport,
): string[] {
  const keyed: { d: Reported; explanation: Explanation; location: string }[] = [
    ...diagnostics.map((d) => ({ d, explanation: explain(d), location: locationOf(d, directories) })),
    ...(messages?.diagnostics ?? []).map((d) => ({
      d,
      explanation: explainMessage(d),
      location: `${messages?.directory ?? 'messages'}/${d.file}`,
    })),
  ];

  const groups = new Map<string, typeof keyed>();

  for (const item of keyed) {
    if (item.d.code === 'long-article') continue;

    const key = `${item.d.code}\u0000${item.explanation.message}\u0000${item.explanation.hint ?? ''}`;
    const bucket = groups.get(key);

    if (bucket === undefined) groups.set(key, [item]);
    else bucket.push(item);
  }

  const summarized = new Set([...groups.values()].filter((g) => g.length >= GROUPING_THRESHOLD).flat());

  const mark = (d: Reported): string =>
    d.severity === 'error' ? style.red('✖') : d.severity === 'warning' ? style.yellow('▲') : style.cyan('ℹ');

  const lines: string[] = [];

  for (const group of groups.values()) {
    const first = group[0];

    if (first === undefined || group.length < GROUPING_THRESHOLD) continue;

    lines.push(
      `${mark(first.d)} ${style.bold(`${String(group.length)} files`)}: ${first.explanation.message}  ${style.dim(`[${first.d.code}]`)}`,
    );

    if (first.explanation.hint !== undefined) lines.push(`    ${style.cyan('→')} ${first.explanation.hint}`);

    lines.push(`    ${style.dim(diagnosticDocUrl(first.d.code))}`);

    for (const item of group) lines.push(`    ${style.dim('·')} ${item.location}`);
  }

  let previous: string | undefined;

  for (const item of keyed) {
    if (summarized.has(item)) continue;

    if (item.location !== previous) lines.push(style.bold(item.location));

    previous = item.location;
    lines.push(`  ${mark(item.d)} ${item.explanation.message}  ${style.dim(`[${item.d.code}]`)}`);

    if (item.explanation.hint !== undefined) lines.push(`    ${style.cyan('→')} ${item.explanation.hint}`);

    lines.push(`    ${style.dim(diagnosticDocUrl(item.d.code))}`);
  }

  return lines;
}

/**
 * How many errors and warnings a run found.
 *
 */
export interface Counts {
  readonly errors: number;
  readonly warnings: number;
  /** What the build chose on its own: never a problem. */
  readonly infos: number;
  readonly files: number;
}

/**
 * Counts a run's errors and warnings.
 *
 * @param diagnostics - The content diagnostics.
 * @param messageDiagnostics - The message diagnostics.
 * @returns The errors and warnings counted.
 */
export function countDiagnostics(
  diagnostics: readonly Diagnostic[],
  messageDiagnostics: readonly MessageDiagnostic[] = [],
): Counts {
  const all: readonly Reported[] = [...diagnostics, ...messageDiagnostics];

  return {
    errors: all.filter((d) => d.severity === 'error').length,
    warnings: all.filter((d) => d.severity === 'warning').length,
    infos: all.filter((d) => d.severity === 'info').length,
    files: new Set([
      ...diagnostics.map((d) => `${d.collection}\u0000${d.sourcePath ?? ''}`),
      ...messageDiagnostics.map((d) => `\u0000messages\u0000${d.file}`),
    ]).size,
  };
}

/**
 * Each warning and info of a run, as a key: what a watch remembers of a run to tell, on the next one, what is new.
 * Errors are left out: a watch shows them on every run, since they keep the generated code from being written.
 *
 * @param diagnostics - The content diagnostics.
 * @param messageDiagnostics - The message diagnostics.
 * @returns The keys of the run's warnings and infos.
 *
 * @example
 * const previous = reported(run.diagnostics, run.messageDiagnostics); // given to `fresh` on the next run
 */
export function reported(
  diagnostics: readonly Diagnostic[],
  messageDiagnostics: readonly MessageDiagnostic[],
): ReadonlySet<string> {
  const all: readonly (Diagnostic | MessageDiagnostic)[] = [...diagnostics, ...messageDiagnostics];

  return new Set(all.filter((d) => d.severity !== 'error').map((d) => JSON.stringify(d)));
}

/**
 * The diagnostics a watch shows again: every error, and the warnings and infos the previous run did not report. A
 * warning the user has already read on the previous run stays counted in the report's title, not listed again.
 *
 * @param diagnostics - The run's diagnostics, content or messages.
 * @param previous - The previous run's keys (`reported`).
 * @returns The diagnostics to list, in their order.
 *
 * @example
 * fresh(run.diagnostics, previous); // the errors, and the warnings and infos new since the previous run
 */
export function fresh<D extends Diagnostic | MessageDiagnostic>(
  diagnostics: readonly D[],
  previous: ReadonlySet<string>,
): D[] {
  return diagnostics.filter((d) => d.severity === 'error' || !previous.has(JSON.stringify(d)));
}
