import { describe, expect, it } from 'vitest';

import { oEmbedOf, type OEmbed, type Site } from '../index.js';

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
    'names every author in the entry’s language (%s), linked to their common page, else to the first one’s',
    (locale, names) => {
      const prefix = locale === 'fr' ? '' : '/en';

      const entry = {
        title: 'Two hands',
        locale,
        authors: [
          { name: 'Igor', url: `${prefix}/authors/igor` },
          { name: 'Napoléon', url: `${prefix}/authors/napoleon` },
        ],
      };

      const authorsUrl = `${prefix}/blog?authors=igor&authors=napoleon`;
      const linksOf = (embed: OEmbed) => [embed.author_name, embed.author_url];

      expect(linksOf(oEmbedOf({ ...entry, authorsUrl }, site))).toEqual([names, `https://example.com${authorsUrl}`]);
      expect(linksOf(oEmbedOf(entry, site))).toEqual([names, `https://example.com${prefix}/authors/igor`]);
      // One author alone keeps their own page.
      expect(oEmbedOf({ ...entry, authors: entry.authors.slice(1), authorsUrl }, site).author_url).toBe(
        `https://example.com${prefix}/authors/napoleon`,
      );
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
