import { describe, expect, it } from 'vitest';

import { defineCollection } from '../../declarations/collection.js';
import { locale, segment, slug } from '../../declarations/grammar.js';
import { localImageReferences } from '../images.js';
import { processorTime } from './processor-time.js';

const blog = defineCollection({
  entry: 'blogPost',
  base: 'blog',
  grammar: [segment('category'), locale(), slug()],
  metadata: { image: 'cover' },
  folderPages: { levels: ['category'], images: { news: '/covers/news.jpeg' } },
});

const pages = defineCollection({ entry: 'page', base: '', grammar: [locale(), slug()] });

/** An entry as `localImageReferences` reads it: where it is, its frontmatter and its MDX body. */
const entry = (collection: string, sourcePath: string, data: Record<string, unknown>, body = '') => ({
  descriptor: { collection, sourcePath },
  data,
  body,
});

describe('localImageReferences', () => {
  it("lists an entry's metadata image, the local images of its body, and the folders' images", () => {
    const references = localImageReferences({ blog, pages }, [
      entry(
        'blog',
        'news/launch.mdx',
        { cover: '/covers/launch.jpeg' },
        [
          'A map: ![The map](/content/map.png "Our map") and <img src="/content/photo.webp" alt="" />.',
          '',
          '```md',
          '![In a code block, an example](/covers/example.jpeg)',
          '```',
          '',
          'Inline code: `![not an image](/covers/inline.jpeg)`.',
          '![Remote](https://cdn.example.com/a.png) ![Protocol-relative](//cdn.example.com/b.png)',
          '![Twice](/content/map.png)',
        ].join('\n'),
      ),
      // A page whose collection declares no metadata image: its frontmatter is not read for one.
      entry('pages', 'about.mdx', { cover: '/covers/not-read.jpeg' }, '![Logo](/logo.svg)'),
    ]);

    expect(references).toEqual([
      { collection: 'blog', sourcePath: null, field: 'folderPages.images["news"]', image: '/covers/news.jpeg' },
      { collection: 'blog', sourcePath: 'news/launch.mdx', field: 'cover', image: '/covers/launch.jpeg' },
      { collection: 'blog', sourcePath: 'news/launch.mdx', field: null, image: '/content/map.png' },
      { collection: 'blog', sourcePath: 'news/launch.mdx', field: null, image: '/content/photo.webp' },
      { collection: 'pages', sourcePath: 'about.mdx', field: null, image: '/logo.svg' },
    ]);
  });

  it('flags only bare spaces even when the same path also appears in a valid image', () => {
    const body =
      '![Map](</a b.png>) ![Map](/a b.png) ![Map](/a.png "a b") ![Other](/gone photo.png) ![City](/World Map_(1).png) ![Map](/maps/[draft] Map.png) ![Map](/Map copy.png "Atlas")';

    const found = localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, body)]);

    expect(found.map(({ image, bareSpace }) => [image, bareSpace])).toEqual([
      ['/a b.png', undefined],
      ['/a b.png', true],
      ['/a.png', undefined],
      ['/gone photo.png', true],
      ['/World Map_(1).png', true],
      ['/maps/[draft] Map.png', true],
      ['/Map copy.png', true],
    ]);
  });

  it('stops recovering a spaced path at the next image', () => {
    const body = '![Broken](/lost file ![Map](/maps/real.png)';
    const found = localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, body)]);

    expect(found.map(({ image }) => image)).toEqual(['/maps/real.png']);
  });

  it('keeps paired parentheses in the path of a linked image', () => {
    const body = '[![Map](/img/a_(1).png "Map")](/guide) ![Next](/b_(c_(d)).svg#icon) ![Other](/c\\(2\\).png)';
    const found = localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, body)]);

    expect(found.map(({ image }) => image)).toEqual(['/img/a_(1).png', '/b_(c_(d)).svg', '/c(2).png']);
  });

  it('reads the path alone, without its query or fragment', () => {
    const [reference] = localImageReferences({ pages }, [
      entry('pages', 'about.mdx', {}, '![Sprite](/img/sprite.svg#icon) ![Versioned](/img/a.png?v=2)'),
    ]);

    expect(reference?.image).toBe('/img/sprite.svg');
    expect(
      localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, '![Versioned](/img/a.png?v=2)')])[0]?.image,
    ).toBe('/img/a.png');
  });

  it.each([
    ['a pair of brackets', '![Figure [2]: a map](/img/a.png)'],
    ['a pair of brackets at its end', '![Figure [2]](/img/a.png)'],
    ['a link', '![A [map](/map) of it](/img/a.png)'],
    ['escaped brackets', String.raw`![a \[b\] c](/img/a.png)`],
    ['an image never closed before it', '![never closed ![b](/img/a.png)'],
  ])('reads an image whose text holds %s, whatever follows it', (_, body) => {
    for (const after of ['', ' then [a link](/page) and prose']) {
      const found = localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, body + after)]);

      expect(found.map(({ image }) => image)).toEqual(['/img/a.png']);
    }
  });

  // Markdown pairs the brackets: what follows the opening left alone is a link, and the page shows no image.
  it.each(['![Range [0, 1)](/a.png) then [a link](/page) end', 'Wow![ one [a](/x) two [b](/y) three'])(
    'takes no later link for an image in “%s”',
    (body) => {
      expect(localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, body)])).toEqual([]);
    },
  );

  // From two seconds to over forty when each opening was read to the end of the text; some thirty milliseconds now.
  it.each(['![x](/', '![', String.raw`!\\[`, String.raw`![\\`, '<img '])(
    'reads a long text of “%s” at once',
    (opening) => {
      const text = opening.repeat(400_000 / opening.length);

      const time = processorTime(() => {
        expect(localImageReferences({ pages }, [entry('pages', 'about.mdx', {}, text)])).toEqual([]);
      });

      expect(time).toBeLessThan(1_000);
    },
  );
});
