import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { parseCreateArgs } from '../args.js';

describe('parseCreateArgs', () => {
  it('reads a flag per question, lists comma-separated and negations', () => {
    expect(
      parseCreateArgs([
        'my-site',
        '--sections',
        'blog, landing',
        '--locales=fr,en,',
        '--default-locale',
        'en',
        '--origin',
        'https://my-site.dev',
        '--theme',
        'full',
        '--palette',
        'calanque',
        '--notation',
        'explicit',
        '--no-tailwind',
        '--search',
        '--no-install',
        '--package-manager',
        'pnpm',
        '-y',
      ]),
    ).toEqual({
      kind: 'create',
      args: {
        directory: 'my-site',
        sections: ['blog', 'landing'],
        locales: ['fr', 'en'],
        defaultLocale: 'en',
        origin: 'https://my-site.dev',
        theme: 'full',
        palette: 'calanque',
        notation: 'explicit',
        tailwind: false,
        search: true,
        llms: undefined,
        install: false,
        packageManager: 'pnpm',
        yes: true,
      },
    });
  });

  it.each([
    [['--locale', 'fr'], 'usage-error', ['--locales']],
    [['a', 'b'], 'usage-error', []],
    [['--package-manager', 'pnmp'], 'usage-error', ['pnpm']],
    [['my-site', '--theme'], 'usage-error', []],
    [['--help'], 'help', undefined],
    [['-v'], 'version', undefined],
  ])('%j: %s', (argv, kind, suggestions) => {
    const parsed = parseCreateArgs(argv);

    expect(parsed.kind).toBe(kind);

    if (parsed.kind === 'usage-error') expect(parsed.suggestions).toEqual(suggestions);
  });

  it('answers any arguments with a value, never a throw', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(fc.constantFrom('--yes', '--sections', 'blog', '--no-llms', '-y'), fc.string())),
        (argv) => ['create', 'help', 'version', 'usage-error'].includes(parseCreateArgs(argv).kind),
      ),
    );
  });
});
