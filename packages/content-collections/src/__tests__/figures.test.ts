import { describe, expect, it } from 'vitest';

import { rehypeFigures, type FigureNode } from '../figures.js';

const text = (value: string): FigureNode => ({ type: 'text', value });
const img = (properties: Record<string, unknown>): FigureNode => ({ type: 'element', tagName: 'img', properties });
const element = (tagName: string, children: FigureNode[]): FigureNode => ({ type: 'element', tagName, children });

/** The tree after the plugin, as tags, attributes and texts. */
const shape = (node: FigureNode): unknown =>
  node.type === 'text'
    ? (node.value ?? '').trim() || undefined
    : {
        [node.tagName ?? node.type]: (node.children ?? []).map(shape).filter((child) => child !== undefined),
        ...(node.properties === undefined ? {} : { properties: node.properties }),
      };

const run = (...children: FigureNode[]): unknown => {
  const tree: FigureNode = { type: 'root', children };

  rehypeFigures()(tree);

  return shape(tree);
};

describe('rehypeFigures', () => {
  it('turns an image alone in its paragraph into a figure, its title its caption and off the image', () => {
    expect(
      run(
        element('p', [text('\n'), img({ src: '/harbor.jpeg', alt: 'A harbor at dawn', title: ' Bastia, at dawn ' })]),
      ),
    ).toEqual({
      root: [
        {
          figure: [
            { img: [], properties: { src: '/harbor.jpeg', alt: 'A harbor at dawn' } },
            { figcaption: ['Bastia, at dawn'], properties: { dataSlot: 'figure-caption' } },
          ],
          properties: { dataSlot: 'figure' },
        },
      ],
    });
  });

  it.each([
    ['an image without a title', element('p', [img({ src: '/a.png', alt: 'A' })])],
    ['an image with an empty title', element('p', [img({ src: '/a.png', alt: 'A', title: ' ' })])],
    ['an image within a sentence', element('p', [text('See '), img({ src: '/a.png', alt: 'A', title: 'Caption' })])],
    [
      'two images in a paragraph',
      element('p', [img({ src: '/a.png', alt: 'A', title: 'One' }), img({ src: '/b.png', alt: 'B', title: 'Two' })]),
    ],
  ])('leaves %s as written', (_, node) => {
    const before = shape(node);

    expect(run(node)).toEqual({ root: [before] });
  });

  it('finds figures inside any element, a list’s item included', () => {
    expect(run(element('li', [element('p', [img({ src: '/a.png', alt: 'A', title: 'One' })])]))).toEqual({
      root: [
        {
          li: [
            {
              figure: [
                { img: [], properties: { src: '/a.png', alt: 'A' } },
                { figcaption: ['One'], properties: { dataSlot: 'figure-caption' } },
              ],
              properties: { dataSlot: 'figure' },
            },
          ],
        },
      ],
    });
  });
});
