import { describe, expect, it } from 'vitest';

import type { ApplyConflict } from '../apply/conflicts.js';
import { describeConflict, describeDiagnostic } from '../describe.js';
import type { ScaffoldDiagnostic } from '../plan/diagnostics.js';

const DIAGNOSTICS: readonly [ScaffoldDiagnostic, readonly string[]][] = [
  [{ code: 'invalid-project-name', data: { name: 'My Site' }, suggestions: ['my-site'] }, ['"My Site"', 'my-site?']],
  [{ code: 'unknown-feature', data: { feature: 'blgo', known: ['blog'] }, suggestions: ['blog'] }, ['"blgo"']],
  [{ code: 'no-section', data: { sections: ['pages', 'blog'] }, suggestions: [] }, ['pages, blog']],
  [{ code: 'conflicting-features', data: { feature: 'a', other: 'b' }, suggestions: [] }, ['"a"', '"b"']],
  [{ code: 'no-locale', data: {}, suggestions: [] }, ['locale']],
  [{ code: 'invalid-locale', data: { locale: 'EN' }, suggestions: ['en'] }, ['"EN"', 'en?']],
  [{ code: 'unknown-default-locale', data: { locale: 'de', locales: ['fr'] }, suggestions: [] }, ['"de"', '(fr)']],
  [{ code: 'invalid-origin', data: { origin: 'site.dev' }, suggestions: ['https://site.dev'] }, ['"site.dev"']],
  [{ code: 'unknown-theme', data: { theme: 'x', known: ['maquis'] }, suggestions: [] }, ['"x"', 'maquis']],
  [{ code: 'unknown-palette', data: { palette: 'y', known: ['calanque'] }, suggestions: [] }, ['"y"', 'calanque']],
  [{ code: 'unknown-notation', data: { notation: 'z', known: ['implicit'] }, suggestions: [] }, ['"z"', 'implicit']],
  [{ code: 'existing-locale', data: { locale: 'en', locales: ['fr', 'en'] }, suggestions: [] }, ['"en"', 'fr, en']],
];

const CONFLICTS: readonly [ApplyConflict, readonly string[]][] = [
  [{ code: 'file-exists', data: { feature: 'blog', file: 'lib/blog.ts' }, fragment: '' }, ['blog', 'lib/blog.ts']],
  [{ code: 'missing-file', data: { feature: 'blog', file: 'proxy.ts' }, fragment: '' }, ['proxy.ts']],
  [
    { code: 'missing-root', data: { feature: 'blog', file: 'a.ts', root: 'const config' }, fragment: '' },
    ['const config'],
  ],
  [
    {
      code: 'unexpected-shape',
      data: { feature: 'blog', file: 'a.ts', root: 'export default', path: ['collections'], expected: 'object' },
      fragment: '',
    },
    ['export default.collections', 'object'],
  ],
  [
    {
      code: 'entry-differs',
      data: { feature: 'blog', file: 'a.ts', root: 'const ui', path: ['sort'], key: 'k', found: 'k: 1' },
      fragment: '',
    },
    ['const ui.sort', 'k: 1'],
  ],
  [
    { code: 'import-clash', data: { feature: 'blog', file: 'a.ts', name: 'blogPreset', from: 'x' }, fragment: '' },
    ['blogPreset', 'x'],
  ],
  [
    { code: 'script-differs', data: { feature: 'search', script: 'search', found: 'pagefind' }, fragment: '' },
    ['"pagefind"'],
  ],
  [{ code: 'unreadable-package-json', data: { file: 'package.json' }, fragment: '' }, ['package.json']],
  [
    { code: 'unreadable-locales', data: { file: 'figatellultimate.config.ts' }, fragment: '' },
    ['figatellultimate.config.ts'],
  ],
];

describe('the problems in words', () => {
  it.each(DIAGNOSTICS)('names what a diagnostic is about (%o)', (diagnostic, words) => {
    const text = describeDiagnostic(diagnostic);

    expect(words.filter((word) => !text.includes(word))).toEqual([]);
  });

  it.each(CONFLICTS)('names what a conflict is about (%o)', (conflict, words) => {
    const text = describeConflict(conflict);

    expect(words.filter((word) => !text.includes(word))).toEqual([]);
  });
});
