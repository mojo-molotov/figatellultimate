import { describe, expect, it } from 'vitest';

import { oEmbedOf, type Site } from '../index.js';

const site: Site = { origin: 'https://example.com', name: 'Figatellultimate', defaultLocale: 'fr' };

describe('oEmbedOf', () => {
  it("describes an entry as a link: its title, the site, and its author linked to the author's page", () => {
    expect(
      oEmbedOf(
        { title: 'La règle écrite puis vérifiée', locale: 'fr', authors: [{ name: 'Igor', url: '/authors/igor' }] },
        site,
      ),
    ).toEqual({
      version: '1.0',
      type: 'link',
      title: 'La règle écrite puis vérifiée',
      provider_name: 'Figatellultimate',
      provider_url: 'https://example.com/',
      author_name: 'Igor',
      author_url: 'https://example.com/authors/igor',
    });
  });

  it.each([
    ['fr', 'Igor et Napoléon'],
    ['en', 'Igor and Napoléon'],
  ])(
    'names every author in the entry’s language (%s), linked to the first one’s page: one link only',
    (locale, names) => {
      const embed = oEmbedOf(
        {
          title: 'Two hands',
          locale,
          authors: [
            { name: 'Igor', url: `${locale === 'fr' ? '' : '/en'}/authors/igor` },
            { name: 'Napoléon', url: `${locale === 'fr' ? '' : '/en'}/authors/napoleon` },
          ],
        },
        site,
      );

      expect([embed.author_name, embed.author_url]).toEqual([
        names,
        `https://example.com${locale === 'fr' ? '' : '/en'}/authors/igor`,
      ]);
    },
  );

  it('leaves the author out of an entry without one, and a missing page out of its link', () => {
    const none = oEmbedOf({ title: 'Alone', locale: 'en', authors: [] }, site);
    const unlinked = oEmbedOf({ title: 'Alone', locale: 'en', authors: [{ name: 'Igor', url: undefined }] }, site);

    expect(['author_name' in none, 'author_url' in none]).toEqual([false, false]);
    expect([unlinked.author_name, 'author_url' in unlinked]).toEqual(['Igor', false]);
  });

  it('reads with plain spaces, as every text a machine reads, and is frozen', () => {
    const embed = oEmbedOf({ title: 'Une règle : écrite', locale: 'fr', authors: [] }, site);

    expect(embed.title).toBe('Une règle : écrite');
    expect(Object.isFrozen(embed)).toBe(true);
  });
});
