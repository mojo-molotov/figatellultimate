import { homedir } from 'node:os';

import { describe, expect, it } from 'vitest';

import { CANCELLED, gather } from '../questions.js';

import { scriptedPrompts } from './scripted-prompts.js';

const CWD = '/home/me/projects';

describe('gather', () => {
  it('asks the essentials left out, then keeps the defaults when the rest is not customized', async () => {
    const prompts = scriptedPrompts(['mon-site', ['blog'], 'fr, en', 'en', false]);

    expect(await gather({ yes: false }, prompts, CWD)).toEqual({
      kind: 'answers',
      directory: 'mon-site',
      input: {
        name: 'mon-site',
        features: ['pages', 'blog', 'search', 'llms', 'tailwind'],
        locales: ['fr', 'en'],
        defaultLocale: 'en',
        origin: undefined,
        theme: undefined,
        palette: undefined,
        notation: undefined,
      },
    });
    expect(prompts.asked).toHaveLength(5);
  });

  it('asks the rest when it is customized, never a question a flag answered nor a choice among one locale', async () => {
    const prompts = scriptedPrompts([true, '', 'full', 'calanque', ['search'], 'explicit']);

    const gathered = await gather(
      { directory: 'site', sections: [], locales: ['de', 'de'], tailwind: false, yes: false },
      prompts,
      CWD,
    );

    expect(gathered).toEqual({
      kind: 'answers',
      directory: 'site',
      input: {
        name: 'site',
        features: ['pages', 'search'],
        locales: ['de', 'de'],
        defaultLocale: undefined,
        origin: undefined,
        theme: 'full',
        palette: 'calanque',
        notation: 'explicit',
      },
    });
    expect(prompts.asked).toContain('Which layout should the site use by default?');
    expect(prompts.asked).toContain('Which color palette should the site use by default?');
    expect(prompts.asked).not.toContain('Which locales? (comma-separated codes)');
    expect(prompts.asked).not.toContain('Which locale is served at the root?');
  });

  // Every flag of the rest, one left out at a time.
  it.each(['origin', 'theme', 'palette', 'notation', 'search', 'llms', 'tailwind', undefined])(
    'offers to customize the rest as long as a flag of it is missing: %s',
    async (missing) => {
      const flags = {
        origin: 'https://my-site.dev',
        theme: 'full',
        palette: 'calanque',
        notation: 'explicit',
        search: true,
        llms: false,
        tailwind: false,
      };

      const given = Object.fromEntries(Object.entries(flags).filter(([flag]) => flag !== missing));
      const prompts = scriptedPrompts([false]);

      const gathered = await gather(
        { directory: 'site', sections: [], locales: ['fr'], yes: false, ...given },
        prompts,
        CWD,
      );

      expect(gathered.kind).toBe('answers');
      expect(prompts.asked).toEqual(missing === undefined ? [] : ['Customize the rest? (address, layout, bricks…)']);
    },
  );

  it('names the flags missing outside a terminal', async () => {
    expect(await gather({ locales: ['fr'], yes: false }, undefined, CWD)).toEqual({
      kind: 'missing',
      flags: ['[folder]', '--sections'],
    });
  });

  it.each([
    ['.', 'projects'],
    ['./', 'projects'],
    ['../site', 'site'],
    ['..', 'me'],
  ])(
    'takes every default with --yes, asking nothing, and names a project in %j after its folder',
    async (directory, name) => {
      const prompts = scriptedPrompts([]);
      const gathered = await gather({ directory, yes: true }, prompts, CWD);

      expect(gathered.kind === 'answers' ? gathered.input : undefined).toMatchObject({
        name,
        features: ['pages', 'blog', 'landing', 'search', 'llms', 'tailwind'],
        locales: ['fr', 'en'],
      });
    },
  );

  it('stops at a cancelled question', async () => {
    expect(await gather({ yes: false }, scriptedPrompts(['site', CANCELLED]), CWD)).toEqual({ kind: 'cancelled' });
  });

  it('reads ~ as the home folder, which no shell expands in an answer', async () => {
    const prompts = scriptedPrompts(['~/no-such-folder/blog', [], 'en', false]);

    expect(await gather({ yes: false }, prompts, CWD)).toMatchObject({
      directory: `${homedir()}/no-such-folder/blog`,
      input: { name: 'blog' },
    });
  });

  it('takes the default it shows for an answer of blanks, never the working folder', async () => {
    expect(await gather({ yes: false }, scriptedPrompts([' ', [], ' ', 'fr', false]), CWD)).toMatchObject({
      directory: 'my-site',
      input: { name: 'my-site', locales: ['fr', 'en'] },
    });
  });
});
