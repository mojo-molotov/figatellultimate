import { describe, expect, it } from 'vitest';

import { CALLOUT_KINDS, rehypeCallouts, type CalloutNode } from '../callouts.js';

const text = (value: string): CalloutNode => ({ type: 'text', value });
const element = (tagName: string, children: CalloutNode[]): CalloutNode => ({ type: 'element', tagName, children });

/** A quotation as MDX gives it: its paragraphs between line breaks. */
const quote = (...paragraphs: CalloutNode[][]): CalloutNode =>
  element(
    'blockquote',
    paragraphs.flatMap((children) => [text('\n'), element('p', children)]),
  );

/** The tree after the plugin, as tags, attributes and texts: what a reader of the HTML sees. */
const shape = (node: CalloutNode): unknown =>
  node.type === 'text'
    ? (node.value ?? '').trim() || undefined
    : {
        [node.tagName ?? node.type]: (node.children ?? []).map(shape).filter((child) => child !== undefined),
        ...(node.properties === undefined ? {} : { properties: node.properties }),
      };

const run = (...children: CalloutNode[]): unknown => {
  const tree: CalloutNode = { type: 'root', children };

  rehypeCallouts()(tree);

  return shape(tree);
};

describe('rehypeCallouts', () => {
  it.each(CALLOUT_KINDS.flatMap((kind) => [kind, kind.toUpperCase()]))(
    'turns a quotation opening with [!%s] into a callout of its kind, its marker out of its body',
    (marker) => {
      expect(run(quote([text(`[!${marker}]\nKeep your content backed up.`)]))).toEqual({
        root: [
          {
            aside: [{ p: ['Keep your content backed up.'] }],
            properties: { dataCallout: marker.toLowerCase() },
          },
        ],
      });
    },
  );

  it.each([
    ['-', 'closed'],
    ['+', 'open'],
  ])('reads its own title and its fold (%s, %s) from the marker’s line, an emptied paragraph removed', (sign, fold) => {
    expect(
      run(
        quote([text(`[!WARNING]${sign} Before you migrate`)], [element('strong', [text('Back up')]), text(' first.')]),
      ),
    ).toEqual({
      root: [
        {
          aside: [{ p: [{ strong: ['Back up'] }, 'first.'] }],
          properties: { dataCallout: 'warning', dataCalloutFold: fold, dataCalloutTitle: 'Before you migrate' },
        },
      ],
    });
  });

  const footnote: CalloutNode = { ...element('a', [text('1')]), properties: { href: '#fn-1' } };
  const link: CalloutNode = { ...element('a', [text('le lire')]), properties: { href: '/guide' } };
  const over = (start: number, end: number) => ({ start: { line: start }, end: { line: end } });

  // The marker's line is the title, whatever it is written with; the attribute that carries it holds text.
  it.each([
    [
      'code in it',
      [
        text('[!NOTE] Lire '),
        { ...element('code', [text('le guide')]), position: over(1, 1) },
        text(' avant\nLe corps.'),
      ],
      'Lire le guide avant',
      ['Le corps.'],
    ],
    [
      'emphasis first',
      [text('[!NOTE] '), element('strong', [text('Un '), element('em', [text('mot')])]), text('\nLe corps.')],
      'Un mot',
      ['Le corps.'],
    ],
    [
      'a hard break at its end',
      [text('[!NOTE] Titre'), element('br', []), text('\n'), text('Le corps.')],
      'Titre',
      ['Le corps.'],
    ],
    ['nothing after it', [text('[!NOTE] Voir '), element('em', [text('ici')])], 'Voir ici', undefined],
    [
      'a link, which stays one in the body',
      [text('[!NOTE] Guide : '), link],
      'Guide :',
      [{ a: ['le lire'], properties: { href: '/guide' } }],
    ],
    [
      'code that goes on after it, kept whole in the body',
      [text('[!NOTE] Lancer '), { ...element('code', [text('pnpm install')]), position: over(1, 2) }, text(' ici.')],
      'Lancer',
      [{ code: ['pnpm install'] }, 'ici.'],
    ],
    [
      'an image, which no text replaces: kept in the body',
      [text('[!NOTE] Un logo '), element('img', []), text(' ici\nLe corps.')],
      'Un logo',
      [{ img: [] }, 'ici\nLe corps.'],
    ],
    [
      'emphasis that goes on after it, cut there',
      [text('[!NOTE] Lire '), element('strong', [text('ceci\net cela')]), text(' avant.')],
      'Lire ceci',
      [{ strong: ['et cela'] }, 'avant.'],
    ],
    [
      'a hard break ending its emphasis',
      [text('[!NOTE] '), element('strong', [text('Titre'), element('br', [])]), text('\nLe corps.')],
      'Titre',
      ['Le corps.'],
    ],
    [
      'a footnote’s mark, whose link stays on the page',
      [text('[!NOTE] Migrer'), element('sup', [footnote]), text(' ici\nLe corps.')],
      'Migrer',
      [shape(element('sup', [footnote])), 'ici\nLe corps.'],
    ],
    [
      'no title, the body opening with code',
      [text('[!NOTE]\n'), element('code', [text('a')]), text(' fin')],
      undefined,
      [{ code: ['a'] }, 'fin'],
    ],
  ])('reads the whole line of the marker as its title: %s', (_, line, title, body) => {
    expect(run(quote(line))).toEqual({
      root: [
        {
          aside: body === undefined ? [] : [{ p: body }],
          properties: { dataCallout: 'note', ...(title === undefined ? {} : { dataCalloutTitle: title }) },
        },
      ],
    });
  });

  it.each([
    ['an unknown kind', quote([text('[!DANGER]\nCareful.')])],
    ['a marker that is not first', quote([text('Read this: [!NOTE]')])],
    ['a quotation without a marker', quote([text('Ce que l’on conçoit bien s’énonce clairement.')])],
    ['a marker after an element', quote([element('em', [text('So')]), text(' [!NOTE]')])],
  ])('leaves %s a plain quotation', (_, node) => {
    const before = shape(node);

    expect(run(node)).toEqual({ root: [before] });
  });

  it('finds callouts inside any element, a list’s item included', () => {
    expect(run(element('ul', [element('li', [quote([text('[!TIP]\nUse pnpm.')])])]))).toEqual({
      root: [{ ul: [{ li: [{ aside: [{ p: ['Use pnpm.'] }], properties: { dataCallout: 'tip' } }] }] }],
    });
  });
});
