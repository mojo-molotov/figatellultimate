/**
 * The command line's surface, as a user meets it: the built `figatellultimate` binary run in a real process, on a
 * disposable project, its output and exit code read as a terminal would show them (cli-testing-library).
 *
 *     pnpm build ──> node packages/cli/dist/bin.js <args> (cwd: a disposable project)
 *                        └──> output (plain: not a TTY) + exit code, asserted here
 *
 * Key design decisions:
 *     - The CLI is a user interface, not a function: help, usage errors, exit codes, what a command prints and
 *       writes, and how `watch` and `dev` stop are checked here only, against the real binary. In-process tests keep
 *       what needs state or precise data: argument parsing (`args.test.ts`), the typed output, the atomic writes, the
 *       watch's serialized runs.
 *     - cli-testing-library over a cram tool (prysk): the same "a command, then what it prints" tests, without a
 *       Python toolchain in a Node project, run by vitest on every OS, Windows included; and it waits for the output
 *       of a long-running process (`watch`) and sends it signals.
 *     - The built binary and the packages' `dist`, as an installed CLI resolves them: `pnpm build` first
 *       (`pnpm test:cli`, and in CI after the build).
 *     - The help is not compared whole: a change of wording would fail it for nothing. Each command must be listed,
 *       and a usage error must print its problem first, then the help.
 *
 * Limitations: only the plain output of a non-TTY is covered, not the terminal UI (colors, spinners). Stopping `watch`
 * and `dev` by a signal is not checked on Windows, which has no POSIX signals.
 */
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { cleanup, render, type RenderResult } from 'cli-testing-library';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { ASYNC_TIMEOUT } from '../../../../tooling/timeouts.js';

const PACKAGE = join(import.meta.dirname, '..', '..');
const OFFLINE = new URL('../../../../tooling/__tests__/fixtures/offline.mjs', import.meta.url).href;
const BIN = ['--import', OFFLINE, join(PACKAGE, 'dist', 'bin.js')];
const manifest: unknown = JSON.parse(readFileSync(join(PACKAGE, 'package.json'), 'utf8'));

const version =
  typeof manifest === 'object' && manifest !== null && 'version' in manifest ? manifest.version : undefined;

const project = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

/** Sample pages: French by default, English under `en/`, `about` in French only. */
const CONTENT: Readonly<Record<string, string>> = {
  'content/pages/index.mdx': '---\ntitle: Accueil\n---\nAccueil.\n',
  'content/pages/en/index.mdx': '---\ntitle: Home\n---\nHome.\n',
  'content/pages/about.mdx': '---\ntitle: À propos\n---\nÀ propos.\n',
};

const CONTENT_COLLECTIONS_CONFIG = `
import { defineCollection, defineConfig } from '@content-collections/core';
import { withFigatellultimate } from '@figatellultimate/content-collections/config';
import * as v from 'valibot';

const pages = withFigatellultimate(
  defineCollection({ name: 'pages', directory: 'content/pages', include: '**/*.mdx', schema: v.object({ title: v.string(), content: v.string(), cycle: v.optional(v.string()) }) }),
);
export default defineConfig({ content: [pages] });
`;

const FIGATELLULTIMATE_CONFIG = `
import { join } from 'node:path';
import { createContentCollectionsSource } from '@figatellultimate/content-collections';
import { defineCollection, defineConfig, defineLocales, locale, rest, slug } from '@figatellultimate/core';

export default defineConfig({
  locales: defineLocales({ list: ['fr', 'en'], default: 'fr' }),
  splitRoutes: false,
  collections: {
    pages: defineCollection({ entry: 'page', base: '', grammar: [locale(), rest('path'), slug()] }),
  },
  source: createContentCollectionsSource({
    configPath: join(import.meta.dirname, 'content-collections.ts'),
    projectRoot: import.meta.dirname,
  }),
});
`;

/** Starts the binary in the project, as a user would type `figatellultimate <args>`. */
const start = (...args: string[]): Promise<RenderResult> =>
  render(process.execPath, [...BIN, ...args], {
    cwd: project.basePath,
    spawnOpts: { env: { ...process.env, NO_COLOR: '1' } },
  });

/** Runs the binary to its end: its exit code and everything it printed. */
async function figatellultimate(
  ...args: string[]
): Promise<{ readonly code: number; readonly output: string; readonly stdout: string }> {
  const instance = await start(...args);

  const code = await vi.waitFor(
    () => {
      const exit = instance.hasExit();

      if (exit === null) throw new Error('still running');

      return exit.exitCode;
    },
    { timeout: 60_000, interval: 50 },
  );

  return {
    code,
    output: instance.getStdallStr(),
    stdout: instance.stdoutArr.map(({ contents }) => contents.toString()).join(''),
  };
}

/** The help's first line: what a usage error must end with. */
const USAGE = 'Usage: figatellultimate <command> [options]';

beforeAll(async () => {
  await project.create('package.json', JSON.stringify({ type: 'module' }));

  for (const [path, contents] of Object.entries(CONTENT)) await project.create(path, contents);

  await project.create('content-collections.ts', CONTENT_COLLECTIONS_CONFIG);
  await project.create('figatellultimate.config.ts', FIGATELLULTIMATE_CONFIG);
});
afterEach(() => cleanup());
afterAll(() => project.cleanup());

describe('figatellultimate: help and usage', () => {
  it('--help lists every command and exits 0 @allure.label.severity:minor', async () => {
    const { code, output } = await figatellultimate('--help');

    expect(code).toBe(0);
    expect(output).toContain(USAGE);

    for (const command of ['build', 'check', 'inspect', 'watch', 'dev', 'search', 'migrate', 'add', 'completions'])
      expect(output).toMatch(`\n  ${command} `);
  });

  it('add --help lists the features and tells the reader how to install dependencies @allure.label.severity:minor', async () => {
    const { code, output } = await figatellultimate('add', '--help');

    expect(code).toBe(0);
    expect(output).toContain('Usage: figatellultimate add');
    expect(output).toContain('run the install command shown under Next steps');

    for (const line of [
      '\n  blog ',
      '\n  landing ',
      '\n  search ',
      '\n  llms ',
      '\n  tailwind ',
      'locale <code>',
      '--dry-run',
    ])
      expect(output).toContain(line);

    expect(output).not.toMatch('\n  migrate ');
  });

  it('--version prints the package version and exits 0 @allure.label.severity:minor', async () => {
    const { code, output } = await figatellultimate('--version');

    expect(code).toBe(0);
    expect(output.trim()).toBe(version);
  });

  it.each([
    [[], 'Missing command.'],
    [['biuld'], 'Unknown command "biuld".\n→ did you mean build?'],
    [['build', 'extra'], 'Unexpected argument "extra".'],
    [['search'], 'The search command needs --site <built HTML directory>'],
    [['dev'], 'The dev command needs the command it starts after --'],
  ])('%j: the problem, then the help, exit 2 @allure.label.severity:minor', async (args, problem) => {
    const { code, output } = await figatellultimate(...args);

    expect(code).toBe(2);
    expect(output).toContain(problem);
    expect(output.indexOf(problem)).toBeLessThan(output.indexOf(USAGE));
  });

  it('a missing config is a usage problem, with what to do, in JSON too', async () => {
    const { code, output } = await figatellultimate('build', '--config', 'missing.config.ts');
    const message = 'No config file at missing.config.ts.';
    const hint = 'create figatellultimate.config.ts, or pass --config <path>';

    expect(code).toBe(2);
    expect(output).toContain(message);
    expect(output).toContain(hint);

    const json = await figatellultimate('build', '--config', 'missing.config.ts', '--json');

    expect(json.code).toBe(2);
    expect(JSON.parse(json.output)).toEqual({
      command: 'build',
      ok: false,
      exitCode: 2,
      problems: [
        {
          severity: 'error',
          code: 'invalid-config',
          docsUrl: 'https://figatellultimate.vercel.app/en/docs/errors#invalid-config',
          message,
          hint,
        },
      ],
      notes: [],
      result: null,
    });
  });
});

describe('figatellultimate: commands', () => {
  it('add names an unknown feature, writes nothing and exits 2', async () => {
    const { code, output } = await figatellultimate('add', 'blgo');

    expect([code, output.includes('Unknown feature "blgo"'), output.includes('Did you mean blog?')]).toEqual([
      2,
      true,
      true,
    ]);
  });

  it('build writes the generated modules and exits 0; a second build rewrites nothing @allure.label.severity:blocker', async () => {
    const first = await figatellultimate('build');

    expect(first.output).toContain('✓ 3 entries · 0 excluded (production)');
    expect(first.code).toBe(0);
    expect(await project.exists('.figatellultimate/pages/index.js')).toBe(true);

    const second = await figatellultimate('build');

    expect(second.code).toBe(0);
    expect(second.output).toMatch(/0 written · \d+ unchanged · 0 removed/);
  });

  it('build warns once per long article and adapts the advice to an inherited series @allure.label.tag:content', async () => {
    const config = 'series.config.ts';
    const files = ['first', 'second', 'third', 'guide', 'en/guide'];
    const body = 'a'.repeat(35_001);

    await project.create(
      config,
      `
import site from './figatellultimate.config.ts';
import { defineCollection, defineConfig, defineTaxonomy } from '@figatellultimate/core';

export default defineConfig({
  ...site,
  collections: {
    pages: defineCollection({ ...site.collections.pages, references: { cycle: 'guides' }, shared: ['cycle'] }),
  },
  taxonomies: { guides: defineTaxonomy(['install'], { ordered: 'part' }) },
});
`,
    );

    try {
      for (const file of files) {
        const cycle = file === 'guide' ? 'cycle: install\n' : '';

        await project.create(`content/pages/${file}.mdx`, `---\ntitle: Guide\n${cycle}---\n${body}\n`);
      }

      const { code, output } = await figatellultimate('build', '--config', config);

      expect(code).toBe(0);
      expect(output.match(/\[long-article\]/g)).toHaveLength(files.length);
      expect(output.match(/35001 characters.*35000/g)).toHaveLength(files.length);
      expect(output.match(/split it into shorter articles and optionally group them into a series/g)).toHaveLength(3);
      expect(output.match(/split it into shorter parts within this series/g)).toHaveLength(2);

      for (const file of files) expect(output).toContain(`content/pages/${file}.mdx`);

      const checked = await figatellultimate('check', '--config', config, '--json');

      expect(checked.code).toBe(0);
      expect(JSON.parse(checked.stdout)).toHaveProperty(
        'problems',
        expect.arrayContaining([
          expect.objectContaining({
            code: 'long-article',
            severity: 'warning',
            file: 'content/pages/en/guide.mdx',
            data: { length: 35_001, threshold: 35_000, inSeries: true },
            hint: 'split it into shorter parts within this series',
          }),
        ]),
      );
    } finally {
      for (const file of files) await project.remove(`content/pages/${file}.mdx`);

      await project.remove(config);
    }
  });

  it('check reports a content error with where, why and how to fix it, in JSON too, exits 1 and writes nothing @allure.label.severity:critical @allure.label.tag:content', async () => {
    await project.create('content/pages/Bad Name.mdx', '---\ntitle: Bad\n---\nBad.\n');
    await project.create('content/pages/Été.MDX', '---\ntitle: Été\n---\nÉté.\n');

    try {
      const { code, output } = await figatellultimate('check');

      expect(code).toBe(1);
      expect(output).toContain('content/pages/Bad Name.mdx');
      expect(output).toContain('rename it to "ete.mdx"');
      expect(output).toContain('rename it to "bad-name"');
      expect(await project.exists('.figatellultimate/pages/entries/fr/bad-name.js')).toBe(false);

      const json = await figatellultimate('check', '--json');

      expect(json.code).toBe(1);
      expect(JSON.parse(json.output)).toMatchObject({
        ok: false,
        problems: [
          {
            severity: 'error',
            code: 'invalid-name',
            file: 'content/pages/Bad Name.mdx',
            hint: 'rename it to "bad-name"',
            suggestions: ['bad-name'],
          },
          { code: 'invalid-name', file: 'content/pages/Été.MDX', suggestions: ['ete.mdx'] },
        ],
        result: { errors: 2 },
      });

      // The map comes from the configuration alone: broken content does not keep anyone from reading the rules.
      // What the project's own code prints goes to the error output: the document stays the whole of the standard one.
      await project.create(
        'talkative.config.ts',
        "console.log('a line of the config');\nexport { default } from './figatellultimate.config.ts';\n",
      );

      const map = await figatellultimate('inspect', '--json', '--config', 'talkative.config.ts');

      expect(map.code).toBe(0);
      expect(map.output).toContain('a line of the config');
      expect(JSON.parse(map.stdout)).toMatchObject({
        ok: true,
        result: {
          locales: { list: ['fr', 'en'], default: 'fr' },
          collections: { pages: { directory: 'content/pages', path: '[<locale>/]<path...>/<slug>.mdx' } },
        },
      });
    } finally {
      await project.remove('content/pages/Bad Name.mdx');
      await project.remove('content/pages/Été.MDX');
    }
  });

  it('migrate prints its plan and moves nothing without --write @allure.label.severity:critical', async () => {
    const { code, output } = await figatellultimate('migrate', 'default-locale', 'en');

    expect(code).toBe(0);
    expect(output).toContain('/about → /fr/about');
    expect(await project.exists('content/pages/about.mdx')).toBe(true);
  });

  it('dev starts its command once the content is built, its arguments as written, and exits with its code when the command stops @allure.label.severity:critical', async () => {
    // On Windows the command goes through `cmd.exe`, which would expand `%PATH%` and split on the quote.
    const { code, output } = await figatellultimate(
      'dev',
      '--',
      'node',
      '-e',
      "console.log('built:', require('fs').existsSync('.figatellultimate/pages'), JSON.stringify(process.argv[1])); process.exit(4)",
      '%PATH% "quoted" 100%',
    );

    expect(output).toContain(String.raw`built: true "%PATH% \"quoted\" 100%"`);
    expect(code).toBe(4);
  });

  it.skipIf(process.platform === 'win32')('dev stops with its command on SIGTERM, the command too', async () => {
    const dev = await start(
      'dev',
      '--',
      'node',
      '-e',
      "console.log('command', process.pid); setInterval(() => {}, 1000)",
    );

    expect(await dev.findByText(/command \d+/, {}, { timeout: 30_000 })).toBeTruthy();

    const pid = Number(/command (\d+)/.exec(dev.getStdallStr())?.[1]);

    const alive = (): boolean => {
      try {
        process.kill(pid, 0);

        return true;
      } catch {
        return false;
      }
    };

    // Precondition: the command runs, so that its end shows.
    expect(alive()).toBe(true);

    dev.process.kill('SIGTERM');

    const exit = await vi.waitFor(
      () => {
        const exited = dev.hasExit();

        if (exited === null) throw new Error('still running');

        return exited.exitCode;
      },
      { timeout: 30_000 },
    );

    expect(exit).toBe(0);
    expect(dev.getStdallStr()).toContain('Stopped watching');
    await vi.waitFor(
      () => {
        expect(alive()).toBe(false);
      },
      { timeout: 30_000 },
    );
  });

  it.skipIf(process.platform === 'win32')(
    'watch rebuilds on every content change, removes what it no longer produces, and stops cleanly on SIGTERM @allure.label.severity:critical @allure.label.tag:watch',
    async () => {
      const watch = await start('watch');

      expect(await watch.findByText('Watching for changes', {}, { timeout: 30_000 })).toBeTruthy();
      await vi.waitFor(
        async () => {
          // Written again until seen: Content Collections' watcher takes a while before it sees new files.
          await project.create('content/pages/watched.mdx', `---\ntitle: Watched\n---\n${randomUUID()}\n`);
          await new Promise((resolve) => setTimeout(resolve, 1000));
          expect(await project.exists('.figatellultimate/pages/entries/fr/watched.js')).toBe(true);
        },
        { timeout: 30_000, interval: 100 },
      );
      await project.remove('content/pages/watched.mdx');
      await vi.waitFor(
        async () => {
          expect(await project.exists('.figatellultimate/pages/entries/fr/watched.js')).toBe(false);
        },
        { timeout: 30_000, interval: 100 },
      );

      watch.process.kill('SIGTERM');

      const exit = await vi.waitFor(
        () => {
          const exited = watch.hasExit();

          if (exited === null) throw new Error('still watching');

          return exited.exitCode;
        },
        { timeout: 30_000 },
      );

      expect(exit).toBe(0);
      expect(watch.getStdallStr()).toContain('Stopped watching');
    },
  );

  it('watch refuses nested collection folders and builds after they move apart @allure.label.tag:watch', async () => {
    const site = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

    const collections = CONTENT_COLLECTIONS_CONFIG.replace(
      'content: [pages]',
      `content: [pages, withFigatellultimate(defineCollection({
        name: 'guides', directory: 'content/pages/guides', include: '**/*.mdx',
        schema: v.object({ title: v.string(), content: v.string() }),
      }))]`,
    );

    try {
      await site.create('package.json', JSON.stringify({ type: 'module' }));
      await site.mkdir('content/pages/guides');
      await site.create('content/pages/home.mdx', '---\ntitle: Home\n---\nHome.\n');
      await site.create('content/guides/start.mdx', '---\ntitle: Start\n---\nStart.\n');
      await site.create('content-collections.ts', collections);
      await site.create(
        'figatellultimate.config.ts',
        FIGATELLULTIMATE_CONFIG.replace(
          'collections: {',
          "collections: { guides: defineCollection({ entry: 'guide', base: 'guides', grammar: [locale(), slug()] }),",
        ),
      );

      const watch = await render(process.execPath, [...BIN, 'watch'], {
        cwd: site.basePath,
        spawnOpts: { env: { ...process.env, NO_COLOR: '1' } },
      });

      try {
        expect(await watch.findByText('Watching for changes', {}, { timeout: ASYNC_TIMEOUT })).toBeTruthy();
        expect(watch.getStdallStr()).toContain('"content/pages/guides", is inside the one of "pages", "content/pages"');
        expect(watch.getStdallStr()).toContain('put them side by side, e.g. "content/guides" next to "content/pages"');
        expect(await site.exists('.figatellultimate/pages/index.js')).toBe(false);

        await site.create('content-collections.ts', collections.replace('content/pages/guides', 'content/guides'));
        await vi.waitFor(
          async () => {
            expect(await site.exists('.figatellultimate/pages/entries/fr/home.js')).toBe(true);
            expect(await site.exists('.figatellultimate/guides/entries/fr/start.js')).toBe(true);
          },
          { timeout: ASYNC_TIMEOUT },
        );
      } finally {
        watch.process.kill('SIGTERM');
        await vi.waitUntil(() => watch.hasExit() !== null, { timeout: ASYNC_TIMEOUT });
      }
    } finally {
      await site.cleanup();
    }
  });

  it.skipIf(process.platform === 'win32')(
    'watch lists a warning on its first run only, then counts it as unchanged @allure.label.severity:minor @allure.label.tag:watch',
    async () => {
      // A project of its own, whose reservation matches no entry: a warning on every run.
      const reserving = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

      await reserving.create('package.json', JSON.stringify({ type: 'module' }));

      for (const [path, contents] of Object.entries(CONTENT)) await reserving.create(path, contents);

      await reserving.create('content-collections.ts', CONTENT_COLLECTIONS_CONFIG);
      await reserving.create(
        'figatellultimate.config.ts',
        FIGATELLULTIMATE_CONFIG.replace('slug()] }', "slug()], reserved: ['pricing'] }"),
      );

      try {
        const watch = await render(process.execPath, [...BIN, 'watch'], {
          cwd: reserving.basePath,
          spawnOpts: { env: { ...process.env, NO_COLOR: '1' } },
        });

        expect(await watch.findByText('Watching for changes', {}, { timeout: 30_000 })).toBeTruthy();
        // Precondition: the first run lists the warning.
        expect(watch.getStdallStr()).toContain('the reservation "pricing" matches no entry');
        await vi.waitFor(
          async () => {
            // Written again until seen: Content Collections' watcher takes a while before it sees new files.
            await reserving.create('content/pages/watched.mdx', `---\ntitle: Watched\n---\n${randomUUID()}\n`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            expect(watch.getStdallStr()).toMatch(/unchanged since the previous run/);
          },
          { timeout: 30_000, interval: 100 },
        );
        expect(watch.getStdallStr().match(/the reservation "pricing" matches no entry/g)).toHaveLength(1);

        watch.process.kill('SIGTERM');
      } finally {
        await reserving.cleanup();
      }
    },
  );
});
