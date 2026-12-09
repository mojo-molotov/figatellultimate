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
