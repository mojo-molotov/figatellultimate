import { describe, expect, it } from 'vitest';

import { parseCli } from '../args.js';

describe('parseCli', () => {
  it.each([
    [
      ['build'],
      { kind: 'command', command: { name: 'build', config: 'figatellultimate.config.ts', mode: 'production' } },
    ],
    [
      ['check', '--json'],
      {
        kind: 'command',
        command: { name: 'check', config: 'figatellultimate.config.ts', mode: 'production', json: true },
      },
    ],
    [['check', '-c', 'x.ts'], { kind: 'command', command: { name: 'check', config: 'x.ts', mode: 'production' } }],
    [
      ['watch'],
      { kind: 'command', command: { name: 'watch', config: 'figatellultimate.config.ts', mode: 'development' } },
    ],
    [
      ['build', '--mode', 'development'],
      { kind: 'command', command: { name: 'build', config: 'figatellultimate.config.ts', mode: 'development' } },
    ],
    [
      ['search', '--site', '.next/server/app'],
      {
        kind: 'command',
        command: {
          name: 'search',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          search: { sites: ['.next/server/app'], out: 'public/pagefind', localeFolders: false },
        },
      },
    ],
    [
      ['search', '--site', 'out', '--out', 'dist/pagefind', '--locale-folders'],
      {
        kind: 'command',
        command: {
          name: 'search',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          search: { sites: ['out'], out: 'dist/pagefind', localeFolders: true },
        },
      },
    ],
    [
      ['search', '--site', 'pages', '--site', 'blog'],
      {
        kind: 'command',
        command: {
          name: 'search',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          search: { sites: ['pages', 'blog'], out: 'public/pagefind', localeFolders: false },
        },
      },
    ],
    [
      ['migrate', 'default-locale', 'en'],
      {
        kind: 'command',
        command: {
          name: 'migrate',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          migration: { target: { kind: 'default-locale', locale: 'en' }, write: false },
        },
      },
    ],
    [
      ['migrate', 'notation', 'explicit', '--write'],
      {
        kind: 'command',
        command: {
          name: 'migrate',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          migration: { target: { kind: 'notation', notation: 'explicit' }, write: true },
        },
      },
    ],
    [
      ['build', '--no-unused'],
      {
        kind: 'command',
        command: { name: 'build', config: 'figatellultimate.config.ts', mode: 'production', unused: false },
      },
    ],
    [
      ['build', '--workers', '3'],
      {
        kind: 'command',
        command: { name: 'build', config: 'figatellultimate.config.ts', mode: 'production', workers: 3 },
      },
    ],
    [
      ['check', '--no-workers'],
      {
        kind: 'command',
        command: { name: 'check', config: 'figatellultimate.config.ts', mode: 'production', workers: 0 },
      },
    ],
    [
      ['check', '--no-unused'],
      {
        kind: 'command',
        command: { name: 'check', config: 'figatellultimate.config.ts', mode: 'production', unused: false },
      },
    ],
    [
      ['add', 'blog', 'search'],
      {
        kind: 'command',
        command: {
          name: 'add',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          add: { target: { kind: 'features', features: ['blog', 'search'] }, dryRun: false },
        },
      },
    ],
    [
      ['add', 'locale', 'de', '--dry-run'],
      {
        kind: 'command',
        command: {
          name: 'add',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          add: { target: { kind: 'locale', locale: 'de' }, dryRun: true },
        },
      },
    ],
    [
      ['add'],
      {
        kind: 'command',
        command: {
          name: 'add',
          config: 'figatellultimate.config.ts',
          mode: 'production',
          add: { target: { kind: 'menu' }, dryRun: false },
        },
      },
    ],
    [
      ['dev', '--', 'next', 'dev'],
      {
        kind: 'command',
        command: { name: 'dev', config: 'figatellultimate.config.ts', mode: 'development', run: ['next', 'dev'] },
      },
    ],
    [
      ['dev', '-c', 'x.ts', '--', 'next', 'dev', '--port', '4000', '-h'],
      {
        kind: 'command',
        command: { name: 'dev', config: 'x.ts', mode: 'development', run: ['next', 'dev', '--port', '4000', '-h'] },
      },
    ],
    [['--help'], { kind: 'help' }],
    [['build', '-h'], { kind: 'help' }],
    [['add', '--help'], { kind: 'help', command: 'add' }],
    [['add', 'blog', '-h'], { kind: 'help', command: 'add' }],
    [['--version'], { kind: 'version' }],
  ])('%j', (argv, expected) => {
    expect(parseCli(argv)).toEqual(expected);
  });

  it.each([
    [[], 'Missing command.', ['build', 'check', 'inspect', 'watch', 'dev', 'search', 'migrate', 'add', 'completions']],
    [['dev'], 'The dev command needs the command it starts after --, e.g. dev -- next dev.', []],
    [['dev', '--'], 'The dev command needs the command it starts after --, e.g. dev -- next dev.', []],
    [['dev', 'next', 'dev'], 'Unexpected argument "next dev": the command dev starts goes after --.', []],
    [['build', '--', 'next', 'dev'], 'Only dev starts a command, written after --.', []],
    [['dev', '--no-unused', '--', 'next'], 'The --no-unused option only applies to build and check.', []],
    [
      ['search', '--site', 'x', '--workers', '2'],
      'The --workers and --no-workers options only apply to build, check, watch and dev.',
      [],
    ],
    [['build', '--workers', '2', '--no-workers'], 'Choose --workers or --no-workers, not both.', []],
    ...['0', '1.5', 'many'].map((value): [string[], string, string[]] => [
      ['build', '--workers', value],
      `The --workers option needs a number of threads, 1 or more, e.g. --workers 2 (received "${value}"); --no-workers compiles without any.`,
      [],
    ]),
    [['add', 'locale'], 'The locale to add is missing, e.g. add locale de.', []],
    [['add', 'locale', 'de', 'it'], 'Unexpected argument "it": one locale at a time.', []],
    [['build', '--dry-run'], 'The --dry-run option only applies to add.', []],
    [
      ['migrate'],
      'Missing migration: default-locale <locale> or notation <implicit|explicit>.',
      ['default-locale', 'notation'],
    ],
    [['migrate', 'default-locle', 'en'], 'Unknown migration "default-locle".', ['default-locale']],
    [['migrate', 'default-locale'], 'The default-locale migration needs a locale, e.g. en.', []],
    [['migrate', 'notation', 'explict'], 'Unknown notation "explict".', ['explicit']],
    [['migrate', 'notation', 'explicit', 'more'], 'Unexpected argument "more".', []],
    [['build', '--write'], 'The --write option only applies to migrate.', []],
    [['watch', '--no-unused'], 'The --no-unused option only applies to build and check.', []],
    [['search', '--site', 'x', '--no-unused'], 'The --no-unused option only applies to build and check.', []],
    [['migrate', 'notation', 'explicit', '--no-unused'], 'The --no-unused option only applies to build and check.', []],
    [['search'], 'The search command needs --site <built HTML directory>, e.g. .next/server/app.', []],
    [['search', '--site', 'x', '--out', ''], 'The --out option needs a path.', []],
    [
      ['search', '--site', 'x', '--site', ' '],
      'The search command needs --site <built HTML directory>, e.g. .next/server/app.',
      [],
    ],
    [['build', '--site', 'x'], 'The --site option only applies to search.', []],
    [['check', '--out', 'x'], 'The --out option only applies to search.', []],
    [['build', '--locale-folders'], 'The --locale-folders option only applies to search.', []],
    [['biuld'], 'Unknown command "biuld".', ['build']],
    [['build', 'extra'], 'Unexpected argument "extra".', []],
    [['build', '--mode', 'prod'], 'Unknown mode "prod".', ['production']],
    [['build', '--confg', 'x.ts'], 'Unknown or malformed option --confg.', ['--config']],
    [['build', '--config', ' '], 'The --config option needs a path.', []],
  ])('%j is a usage error with suggestions, never a crash', (argv, message, suggestions) => {
    expect(parseCli(argv)).toMatchObject({ kind: 'usage-error', message, suggestions, json: false });
    // A program that asked for JSON reads its mistakes in JSON too.
    expect(parseCli(['--json', ...argv])).toMatchObject({ kind: 'usage-error', json: true });
    expect(parseCli(['--json=true', ...argv])).toMatchObject({ kind: 'usage-error', json: true });
    expect(parseCli(['--json=false', ...argv])).toMatchObject({ kind: 'usage-error', json: false });
  });

  it('an option missing its value is a usage error too, which still names its command', () => {
    expect(parseCli(['build', '--config'])).toMatchObject({ kind: 'usage-error', command: 'build' });
    expect(parseCli(['biuld', '--config'])).not.toHaveProperty('command');
  });
});
