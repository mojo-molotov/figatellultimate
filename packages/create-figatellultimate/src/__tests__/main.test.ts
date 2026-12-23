import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { Writable } from 'node:stream';

import { FileSystem } from '@japa/file-system';
import { catalog } from '@figatellultimate/scaffold';
import { afterEach, describe, expect, it } from 'vitest';

import { CANCELLED } from '../questions.js';
import { EXIT, main, type CreateIo } from '../main.js';

import { scriptedPrompts } from './scripted-prompts.js';

const VERSIONS = Object.fromEntries(
  catalog.list
    .flatMap((feature) => [...feature.dependencies, ...feature.devDependencies])
    .map((name) => [name, '1.0.0']),
);

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

afterEach(() => folder.cleanup());

/** Runs the command in the disposable folder: its exit code, what it printed, and the installs it ran. */
async function create(
  argv: readonly string[],
  io: Partial<CreateIo> = {},
): Promise<{ code: number; output: string; installs: string[] }> {
  let output = '';
  const installs: string[] = [];

  const stdout = new Writable({
    write: (chunk: Buffer, _, done) => {
      output += chunk.toString();
      done();
    },
  });

  await folder.create('.keep', '');

  const code = await main(argv, {
    stdout,
    cwd: folder.basePath,
    env: {},
    versions: VERSIONS,
    run: (command, args, cwd) => {
      installs.push(`${command} ${args.join(' ')} in ${cwd}`);

      return Promise.resolve(0);
    },
    ...io,
  });

  return { code, output, installs };
}

describe('npm create figatellultimate', () => {
  it('creates the site with the defaults, installs it, and says what next @allure.label.severity:critical', async () => {
    const { code, output, installs } = await create(['my-site', '--yes'], {
      env: { npm_config_user_agent: 'pnpm/10.0.0 npm/? node/v24.0.0' },
    });

    const site = join(folder.basePath, 'my-site');

    expect(code).toBe(EXIT.ok);
    expect(
      ['package.json', 'figatellultimate.config.ts', 'postcss.config.mjs'].filter(
        (file) => !existsSync(join(site, file)),
      ),
    ).toEqual([]);
    expect(installs).toEqual([`pnpm install in ${site}`]);
    expect(output).toContain('Next steps:\n  cd my-site\n  pnpm dev\n');
    expect(output).toContain('set yours in site-origin.ts');
  });

  it.each([
    ['pnpm', true],
    ['npm', false],
  ])(
    'with %s, pnpm settings reviewing the build scripts are written: %s @allure.label.severity:critical',
    async (manager, written) => {
      await create(['site', '--yes', '--package-manager', manager, '--no-install']);

      const settings = join(folder.basePath, 'site', 'pnpm-workspace.yaml');

      expect(existsSync(settings)).toBe(written);

      if (written) expect(readFileSync(settings, 'utf8')).toMatch(/^allowBuilds:\n(?: .*\n)*? {2}isolated-vm: true$/m);
    },
  );

  it('leaves the install to the user with --no-install, and the placeholder note out with an origin', async () => {
    const { code, output, installs } = await create([
      'site',
      '--yes',
      '--no-install',
      '--origin',
      'https://my-site.dev',
    ]);

    expect(code).toBe(EXIT.ok);
    expect(installs).toEqual([]);
    expect(output).toContain('Next steps:\n  cd site\n  npm install\n  npm run dev\n');
    expect(output).not.toContain('site-origin.ts');
  });

  it('creates in a folder that looks empty, a repository just made, whose path has a space', async () => {
    await folder.create('my sites/blog/.git/HEAD', 'ref: refs/heads/main');
    await folder.create('my sites/blog/.DS_Store', '');

    const { code, output } = await create(['my sites/blog', '--yes', '--no-install', '--sections', 'landing']);

    expect(code).toBe(EXIT.ok);
    expect(existsSync(join(folder.basePath, 'my sites', 'blog', 'package.json'))).toBe(true);
    // The section asked for alone.
    expect(
      ['landing-pages', 'blog'].map((name) => existsSync(join(folder.basePath, 'my sites', 'blog', 'content', name))),
    ).toEqual([true, false]);
    expect(output).toMatch(/ {2}cd "my sites[/\\]blog"\n/);
  });

  it('asks in a terminal, and creates what was answered', async () => {
    const prompts = scriptedPrompts(['site', [], 'en', false]);
    const { code } = await create([], { prompts });

    expect(code).toBe(EXIT.ok);
    expect(existsSync(join(folder.basePath, 'site', 'app', '[locale]', 'blog'))).toBe(false);
    expect(existsSync(join(folder.basePath, 'site', 'content', 'pages', 'index.mdx'))).toBe(true);
  });

  it.each([
    ['a folder not empty', ['.', '--yes'], EXIT.failed, 'The folder . is not empty'],
    ['a repository that holds a file', ['.', '--yes'], EXIT.failed, 'The folder . is not empty', '.git'],
    ['an invalid answer', ['site', '--yes', '--locales', 'fr,EN'], EXIT.usage, 'Did you mean en?'],
    [
      'an unknown section',
      ['site', '--yes', '--sections', 'blgo'],
      EXIT.usage,
      'Unknown section "blgo": blog, landing.',
    ],
    ['missing flags outside a terminal', ['site'], EXIT.usage, 'give --sections, --locales, or --yes'],
    ['a folder that is a dangling link', ['site', '--yes'], EXIT.failed, 'The folder site is not empty', 'site'],
  ])('writes nothing for %s @allure.label.severity:critical', async (_, argv, exit, message, there = '') => {
    // The folder first, then the link in it: a junction on Windows, which needs no privilege; the type is ignored
    // elsewhere.
    if (there !== '') await folder.create('.keep', '');

    if (there === '.git') await folder.create('.git/HEAD', 'ref: refs/heads/main');

    if (there === 'site') {
      symlinkSync(join(folder.basePath, 'gone'), join(folder.basePath, 'site'), 'junction');
    }

    const { code, output } = await create(argv);

    expect([code, output.includes(message)]).toEqual([exit, true]);
    expect(readdirSync(folder.basePath).sort()).toEqual(['.keep', there].filter((name) => name !== '').sort());
  });

  it.each([
    ['My Site', 'my-site'],
    ['_drafts', 'drafts'],
    ['сайт', 'my-site'],
  ])('creates in the folder "%s", and says that the package is named %s', async (name, expected) => {
    const { code, output } = await create([name, '--yes', '--no-install']);
    const manifest: unknown = JSON.parse(readFileSync(join(folder.basePath, name, 'package.json'), 'utf8'));

    expect(code).toBe(EXIT.ok);
    expect(manifest).toMatchObject({ name: expected });
    expect(output).toContain(`The package is named ${expected}`);
  });

  it('asks again, at its question, for a folder taken, a wrong locale or a wrong address', async () => {
    await folder.create('taken/file.txt', 'mine');

    const prompts = scriptedPrompts([
      ' taken ',
      'free',
      ['blog'],
      'FR',
      'fr',
      true,
      'my-site.dev',
      'https://my-site.dev',
      'full',
      'maquis',
      [],
      'implicit',
    ]);

    const { code } = await create(['--no-install'], { prompts });

    expect(code).toBe(EXIT.ok);
    expect(prompts.asked.filter((asked) => !asked.endsWith('?') && !asked.includes('? ('))).toEqual([
      'The folder taken is not empty: choose another, or empty it first.',
      expect.stringContaining('"FR" is not a locale code'),
    ]);
    expect(prompts.asked).toContainEqual(expect.stringContaining('"my-site.dev" is not a site address'));
    expect(readdirSync(join(folder.basePath, 'taken'))).toEqual(['file.txt']);
    expect(readFileSync(join(folder.basePath, 'free', 'site-origin.ts'), 'utf8')).toContain('https://my-site.dev');
  });

  it('asks nothing when the folder given is taken', async () => {
    const prompts = scriptedPrompts([]);
    const { code, output } = await create(['.'], { prompts });

    expect([code, prompts.asked]).toEqual([EXIT.failed, []]);
    expect(output).toContain('The folder . is not empty');
  });

  it('writes nothing when a question is cancelled @allure.label.severity:critical', async () => {
    const { code, output } = await create([], { prompts: scriptedPrompts(['site', CANCELLED]) });

    expect([code, output.includes('Cancelled: nothing was written.')]).toEqual([EXIT.failed, true]);
    expect(readdirSync(folder.basePath)).toEqual(['.keep']);
  });

  it('says to run the install again when it fails', async () => {
    const { code, output } = await create(['site', '--yes'], { run: () => Promise.resolve(1) });

    expect(code).toBe(EXIT.failed);
    expect(output).toContain('npm install failed: run it again in site.');
    expect(output).toContain('Next steps:\n  cd site\n  npm install\n  npm run dev\n');
  });
});
