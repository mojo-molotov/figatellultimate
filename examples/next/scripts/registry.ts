/**
 * Writes the great registry (`content/blog/empire/registry`): a subcategory of several hundred posts in French and
 * English, the example's large listing, whose index is split by volume (`indexStrategyOf` of
 * `@figatellultimate/facets`) and whose pages, filters and sorts are tried on it by hand and by `browse.ts`.
 *
 *     SUBJECTS × PLACES ──> one post each, in French and its English translation (which inherits the frontmatter)
 *         seeded draw   ──> its date, authors, tags, cover and sentences: the same files on every run
 *
 * Key design decisions:
 *     - Generated, then committed: the registry is content like any other, read by the build, the search and the
 *       checks without a step of its own; this script rewrites it whole (`pnpm --filter figatellultimate-example-next
 *       example:registry`), never by hand.
 *     - Every title distinct (a subject and a place), so that a sort by title has an order to check, and every date
 *       drawn over years, some shared, so that ties are met too.
 *     - Each post has two `##` sections: the table of contents shows on every post, as `browse.ts` expects.
 *     - French typography as everywhere in the example: `’` apostrophes, no punctuation needing a no-break space.
 *     - Its covers drawn from the example's placeholders, shared with other posts: `verify.ts` checks the other
 *       categories' images are each their own, never the registry's, which outnumbers them.
 *
 * Limitation: the sentences are drawn from a small pool; the registry is there for its volume, not its prose.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', 'content', 'blog', 'empire', 'registry');

/** What the registry records, in French and English, with its slug. */
const SUBJECTS: readonly (readonly [string, string, string])[] = [
  ['census-donkeys', 'Le recensement des ânes', 'The census of the donkeys'],
  ['inventory-figatelli', 'L’inventaire des figatelli', 'The inventory of the figatelli'],
  ['blessed-commits', 'Le registre des commits bénis', 'The register of blessed commits'],
  ['chestnut-survey', 'Le cadastre des châtaigniers', 'The land survey of the chestnut trees'],
  ['green-tests', 'La liste des tests verts', 'The list of green tests'],
  ['forgotten-logs', 'Le relevé des journaux oubliés', 'The record of forgotten logs'],
  ['goat-count', 'Le compte des chèvres', 'The count of the goats'],
  ['invalidated-caches', 'L’état des caches invalidés', 'The state of the invalidated caches'],
  ['nap-minutes', 'Le procès-verbal des siestes', 'The minutes of the naps'],
  ['nightly-builds', 'Le journal des builds nocturnes', 'The log of the nightly builds'],
  ['validated-schemas', 'La table des schémas validés', 'The table of validated schemas'],
  ['shepherd-roll', 'Le rôle des bergers', 'The roll of the shepherds'],
  ['tramontane-almanac', 'L’almanach des tramontanes', 'The almanac of the tramontane winds'],
  ['kvass-book', 'Le livre des kvas servis', 'The book of kvass served'],
  ['corsicamon-directory', 'L’annuaire des Corsicamons', 'The directory of the Corsicamons'],
  ['reviewed-requests', 'Le registre des pull requests relues', 'The register of reviewed pull requests'],
  ['brocciu-catalog', 'Le catalogue des brocciu', 'The catalog of the brocciu'],
  ['strict-types', 'L’index des types stricts', 'The index of strict types'],
  ['friday-deployments', 'La chronique des déploiements du vendredi', 'The chronicle of Friday deployments'],
  ['mouflon-tally', 'Le dénombrement des mouflons', 'The tally of the mouflons'],
  ['diagnostics', 'Le recueil des diagnostics', 'The collection of diagnostics'],
  ['summer-pastures', 'Le carnet des estives', 'The notebook of the summer pastures'],
  ['vigils', 'Le bilan des veillées', 'The review of the vigils'],
  ['trails', 'L’arpentage des sentiers', 'The surveying of the trails'],
];

/** Where it was recorded, in French and English, with its slug. */
const PLACES: readonly (readonly [string, string, string])[] = [
  ['corte', 'de Corte', 'of Corte'],
  ['ajaccio', 'd’Ajaccio', 'of Ajaccio'],
  ['bastia', 'de Bastia', 'of Bastia'],
  ['calvi', 'de Calvi', 'of Calvi'],
  ['bonifacio', 'de Bonifacio', 'of Bonifacio'],
  ['porto-vecchio', 'de Porto-Vecchio', 'of Porto-Vecchio'],
  ['sartene', 'de Sartène', 'of Sartène'],
  ['ile-rousse', 'de L’Île-Rousse', 'of L’Île-Rousse'],
  ['cap-corse', 'du cap Corse', 'of Cap Corse'],
  ['balagne', 'de la Balagne', 'of the Balagne'],
  ['niolo', 'du Niolo', 'of the Niolo'],
  ['castagniccia', 'de la Castagniccia', 'of the Castagniccia'],
  ['monte-cinto', 'du Monte Cinto', 'of Monte Cinto'],
  ['scandola', 'de Scandola', 'of Scandola'],
  ['piana', 'de Piana', 'of Piana'],
  ['zonza', 'de Zonza', 'of Zonza'],
  ['propriano', 'de Propriano', 'of Propriano'],
  ['saint-florent', 'de Saint-Florent', 'of Saint-Florent'],
  ['cargese', 'de Cargèse', 'of Cargèse'],
  ['venaco', 'de Venaco', 'of Venaco'],
];

/** The sentences a post is written with, in French and English. */
const SENTENCES: readonly (readonly [string, string])[] = [
  [
    'Dans l’Empire d’Igoristan, rien ne se publie sans avoir été pré-rendu à la lueur d’une bougie.',
    'In the Empire of Igoristan, nothing is published without being prerendered by candlelight.',
  ],
  [
    'Le brocciu, lui, n’a jamais connu d’incident de production.',
    'Brocciu, for its part, has never had a production incident.',
  ],
  [
    'Le greffier a recopié chaque ligne deux fois, puis l’a versionnée.',
    'The clerk copied every line twice, then versioned it.',
  ],
  [
    'Sur le port, les pêcheurs parlent désormais de ports et d’adaptateurs.',
    'Down at the harbor, the fishermen now talk about ports and adapters.',
  ],
  [
    'Les voix du maquis l’ont confirmé, ce qui est pré-rendu ne peut plus être perdu.',
    'The voices of the maquis confirmed it, what is prerendered can never be lost.',
  ],
  [
    'Napoléon a relu l’entrée trois jours durant, sans manger autre chose que du figatellu.',
    'Napoléon read the entry over for three days, eating nothing but figatellu.',
  ],
  [
    'Un loader a tourné toute la nuit, par solidarité, sans que personne ne sache ce qu’il chargeait.',
    'A loader spun all night out of solidarity, without anyone knowing what it was loading.',
  ],
  [
    'L’âne de la place Paoli a observé la scène avec la sérénité de ceux qui ne déploient jamais le vendredi.',
    'The donkey of Place Paoli watched the scene with the serenity of those who never deploy on Fridays.',
  ],
  [
    'La décision a été gravée sur une plaque de granit, puis indexée.',
    'The decision was carved on a granite plaque, then indexed.',
  ],
  [
    'Les anciens racontent encore cette entrée à la veillée, entre deux verres de kvas.',
    'The elders still tell of this entry at the vigil, between two glasses of kvass.',
  ],
  [
    'Le registre ne ment jamais, car ses types ne promettent rien de plus que ce qu’il contient.',
    'The registry never lies, for its types promise nothing more than what it holds.',
  ],
  [
    'La tramontane a tourné les pages, et l’index a suivi sans broncher.',
    'The tramontane turned the pages, and the index followed without a flinch.',
  ],
];

const TAGS = [
  'accordion',
  'bagpipes',
  'balalaika',
  'banjo',
  'bassoon',
  'cajon',
  'cello',
  'clarinet',
  'didgeridoo',
  'drums',
  'flute',
  'guitar',
  'harmonica',
  'harp',
  'harpsichord',
  'horn',
  'kalimba',
  'lute',
  'mandolin',
  'marimba',
  'oboe',
  'organ',
  'piano',
  'saxophone',
  'sitar',
  'theremin',
  'trombone',
  'trumpet',
  'tuba',
  'ukulele',
  'violin',
  'xylophone',
] as const;

const AUTHORS = [['igor'], ['napoleon'], ['igor', 'napoleon']] as const;
const COVERS = 260;

/** A seeded draw (mulberry32): the same registry on every run. */
function random(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let t = Math.imul(state ^ (state >>> 15), 1 | state);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const draw = random(2026);

const pick = <T>(list: readonly T[]): T => {
  const value = list[Math.floor(draw() * list.length)];

  if (value === undefined) throw new Error('An empty list to draw from.');

  return value;
};

const lower = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);
const quote = (text: string): string => `'${text}'`;

rmSync(ROOT, { recursive: true, force: true });
mkdirSync(join(ROOT, 'en'), { recursive: true });

let day = 0;
let count = 0;

for (const [subjectSlug, subjectFr, subjectEn] of SUBJECTS)
  for (const [placeSlug, placeFr, placeEn] of PLACES) {
    const slug = `${subjectSlug}-${placeSlug}`;
    const fr = `${subjectFr} ${placeFr}`;
    const en = `${subjectEn} ${placeEn}`;

    // A day or two apart, now and then the same day: ties for the sort by date.
    day += Math.floor(draw() * 3);

    const date = new Date(Date.UTC(2021, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
    const tags = [...new Set([pick(TAGS), pick(TAGS), pick(TAGS)].slice(0, 1 + Math.floor(draw() * 3)))].sort();

    // Six distinct sentences: a shuffle of the pool, its first six.
    const sentences = SENTENCES.map((sentence) => ({ sentence, order: draw() }))
      .sort((a, b) => a.order - b.order)
      .slice(0, 6)
      .map(({ sentence }) => sentence);

    const text = (index: number, language: 0 | 1): string =>
      `${sentences[index * 2]?.[language] ?? ''} ${sentences[index * 2 + 1]?.[language] ?? ''}`;

    writeFileSync(
      join(ROOT, `${slug}.mdx`),
      [
        '---',
        `featuredPictureUrl: /covers/placeholder-${String(1 + Math.floor(draw() * COVERS))}.jpeg`,
        `title: ${quote(fr)}`,
        `metadescription: ${quote(`Ce que le grand registre consigne sur ${lower(fr)}.`)}`,
        `date: ${date}`,
        `authors: [${pick(AUTHORS).join(', ')}]`,
        `tags: [${tags.join(', ')}]`,
        '---',
        '',
        `# ${fr}`,
        '',
        text(0, 0),
        '',
        '## Ce que consigne le registre',
        '',
        text(1, 0),
        '',
        '## Ce qu’en dit Napoléon',
        '',
        text(2, 0),
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(ROOT, 'en', `${slug}.mdx`),
      [
        '---',
        `title: ${quote(en)}`,
        `metadescription: ${quote(`What the great registry records about ${lower(en)}.`)}`,
        '---',
        '',
        `# ${en}`,
        '',
        text(0, 1),
        '',
        '## What the registry records',
        '',
        text(1, 1),
        '',
        '## What Napoléon says of it',
        '',
        text(2, 1),
        '',
      ].join('\n'),
    );
    count += 1;
  }

process.stdout.write(`${String(count)} posts written in ${ROOT}\n`);
