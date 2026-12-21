import { describe, expect, it } from 'vitest';

import { auditMessageCatalogs, flattenMessageKeys, formatTranslationsMarkdown } from '../translations-report.ts';

describe('translations-report', () => {
  it('flattens nested catalogs and reports zero findings when locales match', () => {
    const en = { nav: { home: 'Home', docs: 'Docs' }, footer: 'Copyright' };
    const fr = { nav: { home: 'Accueil', docs: 'Documentation' }, footer: 'Droits' };

    expect(flattenMessageKeys(en)).toEqual(['footer', 'nav.docs', 'nav.home']);

    const findings = auditMessageCatalogs({ en, fr });

    expect(findings).toEqual([]);
    expect(formatTranslationsMarkdown(findings)).toContain('All message keys are present');
  });

  it('lists missing keys across locales in deterministic order', () => {
    const findings = auditMessageCatalogs({
      en: { nav: { home: 'Home', blog: 'Blog' } },
      fr: { nav: { home: 'Accueil' } },
    });

    expect(findings).toEqual([
      {
        key: 'nav.blog',
        presentLocales: ['en'],
        missingLocales: ['fr'],
      },
    ]);
    expect(formatTranslationsMarkdown(findings)).toContain('`nav.blog`: missing fr');
  });
});
