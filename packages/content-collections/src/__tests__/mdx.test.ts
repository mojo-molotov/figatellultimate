import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

import { rehypeCallouts } from '../callouts.js';
import { rehypeCodeGroups } from '../code-groups.js';
import { rehypeExternalLinks } from '../external-links.js';
import { rehypeFigures } from '../figures.js';
import { rehypeHeadings, type HastNode } from '../headings.js';
import { rehypeImageSizes } from '../image-sizes.js';
import { rehypeLlmExclude } from '../llm-exclude.js';
import {
  compileWithHeadings,
  compileWithMdxMetadata,
  createMdxTransform,
  type CacheFn,
  type MdxPlugin,
} from '../mdx.js';
import { pluginsFingerprint } from '../plugins-fingerprint.js';

const DOCUMENT = { content: '# Bonjour', _meta: { path: 'bonjour' } };

/** A cache as Content Collections keeps it: by key and input, computed once. */
function memoryCache(): { readonly cache: CacheFn; readonly keys: string[] } {
  const known = new Map<string, unknown>();
  const keys: string[] = [];

  const cache: CacheFn = async (input, compute, options) => {
    const id = `${options?.key ?? ''} ${JSON.stringify(input)}`;

    keys.push(options?.key ?? '');

    if (!known.has(id)) known.set(id, await compute(input));

    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- a test cache gives back what it stored.
    return known.get(id) as never;
  };

  return { cache, keys };
}

/** A compiler running the headings plugin over a tree with one heading, as `compileMDX` would. */
const compiler = vi.fn(
  async (
    passThrough: { readonly cache: CacheFn },
    [plugin, options]: Parameters<Parameters<typeof compileWithHeadings>[2]>[1],
  ) => {
    // What `compileMDX` does with its context: caches its code by content.
    return passThrough.cache('content', () => {
      plugin(options)({
        type: 'root',
        children: [{ type: 'element', tagName: 'h1', children: [{ type: 'text', value: 'Bonjour' }] }],
      });

      return 'compiled code';
    });
  },
);

describe('compileWithHeadings', () => {
  it('compiles the code and its headings in one pass', async () => {
    const { cache } = memoryCache();

    expect(await compileWithHeadings({ cache }, DOCUMENT, compiler)).toEqual({
      mdx: 'compiled code',
      headings: [{ id: 'bonjour', text: 'Bonjour', depth: 1 }],
    });
  });

  it('caches both together under its own key: a cached document keeps its headings, never compiled again', async () => {
    const { cache, keys } = memoryCache();

    compiler.mockClear();
    await compileWithHeadings({ cache }, DOCUMENT, compiler);
    const again = await compileWithHeadings({ cache }, DOCUMENT, compiler);

    expect(again.headings).toEqual([{ id: 'bonjour', text: 'Bonjour', depth: 1 }]);
    expect(compiler).toHaveBeenCalledTimes(1);
    // The compiler's own cache passes through: only the document's entry is kept.
    expect(keys).toHaveLength(2);
    expect(new Set(keys).size).toBe(1);
  });

  // Content Collections identifies an entry by the configuration's text, which an upgrade does not change.
  it('identifies the version of these plugins: other code of theirs compiles the page again', async () => {
    const files = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));
    const { basePath } = files;

    try {
      await files.create('callouts.js', 'one');
      await files.create('callouts.d.ts', 'types');
      const first = pluginsFingerprint(basePath);

      await files.create('callouts.d.ts', 'other types');
      expect(pluginsFingerprint(basePath)).toBe(first);
      await files.create('callouts.js', 'two');
      expect(pluginsFingerprint(basePath)).not.toBe(first);
    } finally {
      await files.cleanup();
    }

    const { cache, keys } = memoryCache();
    const own = pluginsFingerprint(join(import.meta.dirname, '..'));

    await compileWithHeadings({ cache }, DOCUMENT, compiler);
    await compileWithMdxMetadata({ cache }, DOCUMENT, compiler);
    expect(keys).toHaveLength(2);
    expect(keys.every((key) => key.includes(own))).toBe(true);
  });
});

describe('the images a cached document measured', () => {
  const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

  afterAll(() => folder.cleanup());

  afterEach(() => {
    vi.restoreAllMocks();
    syncBuiltinESMExports();
  });

  const svg = (width: number): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="10"></svg>`;

  // A system's clock ticks every few milliseconds: two writes in one tick give a file the same times.
  it.each(['at its own time', 'in one tick of the clock'])(
    'compiles the document again once, when an image is added, replaced or removed, each %s',
    async (when) => {
      const { cache } = memoryCache();
      const { fstatSync } = fs;
      const tick = Date.now();

      const stat = vi.spyOn(fs, 'fstatSync').mockImplementation((descriptor: number) => {
        const stats = fstatSync(descriptor);

        return when === 'at its own time' ? stats : Object.assign(stats, { mtimeMs: tick, ctimeMs: tick });
      });

      // The module imports it by its name.
      syncBuiltinESMExports();

      const compile = vi.fn(
        (_cache: unknown, [plugin, options]: Parameters<Parameters<typeof compileWithHeadings>[2]>[1]) => {
          const image: HastNode = { type: 'element', tagName: 'img', properties: { src: '/map.svg' } };
          const tree = { type: 'root', children: [image] };
          const document = {};

          plugin(options)(tree, document);
          rehypeImageSizes({ publicDirectory: folder.basePath })(tree, document);

          return Promise.resolve(image.properties?.['width'] ?? 'unmeasured');
        },
      );

      const widths: unknown[] = [];

      const compileTwice = async (): Promise<void> => {
        for (let run = 0; run < 2; run++) widths.push((await compileWithHeadings({ cache }, DOCUMENT, compile)).mdx);
      };

      await compileTwice();
      await folder.create('map.svg', svg(100));
      await compileTwice();
      await folder.create('map.svg', svg(777));
      await compileTwice();
      await folder.remove('map.svg');
      await compileTwice();

      expect(widths).toEqual(['unmeasured', 'unmeasured', 100, 100, 777, 777, 'unmeasured', 'unmeasured']);
      // The last state is the first one: its entry still holds.
      expect(compile).toHaveBeenCalledTimes(3);
      expect(stat).toHaveBeenCalled();
    },
  );
});

describe('compileWithMdxMetadata', () => {
  it('reads duplicate heading slugs and literal ids from the final tree', async () => {
    const { cache } = memoryCache();

    const result = await compileWithMdxMetadata(
      { cache },
      DOCUMENT,
      (_cache, [headings, options], [components, usage]) => {
        const tree = {
          type: 'root',
          children: [
            ...[1, 2].map(() => ({ type: 'element', tagName: 'h2', children: [{ type: 'text', value: 'Café!' }] })),
            {
              type: 'mdxJsxTextElement',
              name: 'span',
              attributes: [{ type: 'mdxJsxAttribute', name: 'id', value: 'written' }],
            },
          ],
        };

        headings(options)(tree);
        components(usage)(tree);

        return Promise.resolve('compiled');
      },
    );

    expect(result).toHaveProperty('mdxIds', ['café', 'café-1', 'written']);
  });

  it('includes named anchors from JSX and HTML alongside element ids', async () => {
    const { cache } = memoryCache();

    const result = await compileWithMdxMetadata({ cache }, DOCUMENT, (_cache, _headings, [components, usage]) => {
      components(usage)({
        type: 'root',
        children: [
          {
            type: 'mdxJsxTextElement',
            name: 'a',
            attributes: [
              { type: 'mdxJsxAttribute', name: 'name', value: 'appendix' },
              { type: 'mdxJsxAttribute', name: 'id', value: 'details' },
            ],
          },
          { type: 'element', tagName: 'a', properties: { name: 'legacy' } },
          { type: 'element', tagName: 'input', properties: { name: 'unrelated' } },
        ],
      });

      return Promise.resolve('compiled');
    });

    expect(result).toHaveProperty('mdxIds', ['details', 'appendix', 'legacy']);
  });

  it('reads only literal href attributes from JSX, including on components', async () => {
    const { cache } = memoryCache();

    const result = await compileWithMdxMetadata({ cache }, DOCUMENT, (_cache, _headings, [components, usage]) => {
      components(usage)({
        type: 'mdxJsxFlowElement',
        name: 'Card',
        attributes: [
          { type: 'mdxJsxAttribute', name: 'data-href', value: '#ignored' },
          { type: 'mdxJsxAttribute', name: 'href', value: '#actual' },
        ],
      });

      return Promise.resolve('compiled');
    });

    expect(result).toHaveProperty('mdxHrefs', ['#actual']);
    expect(result).not.toHaveProperty('mdxIds');
  });

  it('caches component references with the MDX and headings, including elements generated by rehype', async () => {
    const { cache } = memoryCache();

    const compile: Parameters<typeof compileWithMdxMetadata<string>>[2] = (
      _cache,
      [headings, headingOptions],
      [components, usage],
    ) => {
      headings(headingOptions)({
        type: 'root',
        children: [{ type: 'element', tagName: 'h1', children: [{ type: 'text', value: 'Bonjour' }] }],
      });
      components(usage)({
        type: 'root',
        children: [
          { type: 'mdxJsxFlowElement', name: 'Questions.Item' },
          { type: 'mdxJsxTextElement', name: 'Questions' },
          { type: 'element', tagName: 'pre' },
        ],
      });

      return Promise.resolve('compiled code');
    };

    const process = vi.fn(compile);

    await compileWithHeadings({ cache }, DOCUMENT, compiler);
    await compileWithMdxMetadata({ cache }, DOCUMENT, process);
    expect(await compileWithMdxMetadata({ cache }, DOCUMENT, process)).toEqual({
      mdx: 'compiled code',
      headings: [{ id: 'bonjour', text: 'Bonjour', depth: 1 }],
      mdxComponents: ['Questions', 'pre'],
      mdxHrefs: [],
    });
    expect(process).toHaveBeenCalledTimes(1);
    await compileWithMdxMetadata({ cache }, DOCUMENT, process, { timeoutMs: 200 });
    expect(process).toHaveBeenCalledTimes(2);
  });

  it('keeps selective metadata for pure expressions and comments', async () => {
    const { cache } = memoryCache();

    const result = await compileWithMdxMetadata({ cache }, DOCUMENT, (_cache, _headings, [components, usage]) => {
      components(usage)({
        type: 'root',
        children: [
          {
            type: 'mdxJsxFlowElement',
            name: 'Demo',
            attributes: [
              {
                type: 'mdxJsxAttribute',
                value: { value: '1 + 1' },
              },
            ],
          },
          { type: 'mdxFlowExpression', data: { estree: { body: [] } } },
        ],
      });

      return Promise.resolve('compiled code');
    });

    expect(result).toHaveProperty('mdxComponents', ['Demo']);
  });

  it('omits metadata when an expression may render components outside the static tree', async () => {
    const { cache } = memoryCache();

    const result = await compileWithMdxMetadata({ cache }, DOCUMENT, (_cache, _headings, [components, usage]) => {
      components(usage)({
        type: 'mdxJsxFlowElement',
        name: 'Demo',
        attributes: [{ type: 'mdxJsxAttribute', value: { type: 'mdxJsxAttributeValueExpression' } }],
      });

      return Promise.resolve('compiled code');
    });

    expect(result).not.toHaveProperty('mdxComponents');
    expect(result).not.toHaveProperty('mdxIds');
  });
});

describe('createMdxTransform', () => {
  it('places built-in passes before headings, extra plugins after headings, and component collection last', async () => {
    const { cache } = memoryCache();
    const remarkGfm: MdxPlugin = () => undefined;
    const beforePlugin: MdxPlugin = () => undefined;
    const afterPlugin: MdxPlugin = () => undefined;
    const seen: { remark: MdxPlugin[]; rehype: MdxPlugin[] } = { remark: [], rehype: [] };

    const transform = createMdxTransform({
      compile: (_ctx, _doc, opts) => {
        seen.remark = opts.remarkPlugins;
        seen.rehype = opts.rehypePlugins;

        return Promise.resolve('compiled');
      },
      origin: 'https://example.com',
      codeGroups: { pkg: { tabs: ['npm', 'pnpm'], remembered: true } },
      remarkPlugins: [remarkGfm],
      rehypePluginsBefore: [beforePlugin],
      rehypePlugins: [afterPlugin],
    });

    const result = await transform({ ...DOCUMENT, title: 'Bonjour' }, { cache });

    expect(result).toEqual({
      ...DOCUMENT,
      title: 'Bonjour',
      mdx: 'compiled',
      headings: [],
    });
    expect(seen.remark).toEqual([remarkGfm]);
    expect(seen.rehype).toHaveLength(9);
    expect(seen.rehype[0]).toEqual([
      rehypeCodeGroups,
      { groups: { pkg: { tabs: ['npm', 'pnpm'], remembered: true } } },
    ]);
    expect(seen.rehype[1]).toBe(rehypeCallouts);
    expect(seen.rehype[2]).toBe(rehypeFigures);
    expect(seen.rehype[3]).toBe(rehypeLlmExclude);
    expect(seen.rehype[4]).toEqual([rehypeExternalLinks, { origin: 'https://example.com' }]);
    expect(seen.rehype[5]).toBe(beforePlugin);
    expect(Array.isArray(seen.rehype[6]) && seen.rehype[6][0]).toBe(rehypeHeadings);
    expect(seen.rehype[7]).toBe(afterPlugin);
    // Component collector is always placed last.
    expect(Array.isArray(seen.rehype[8]) && typeof seen.rehype[8][0]).toBe('function');
  });

  it('lets each built-in pass be disabled and merges origin into externalLinks options', async () => {
    const { cache } = memoryCache();
    let captured: MdxPlugin[] = [];

    const transform = createMdxTransform({
      compile: (_ctx, _doc, opts) => {
        captured = opts.rehypePlugins;

        return Promise.resolve('compiled');
      },
      origin: 'https://example.com',
      codeGroups: false,
      callouts: false,
      figures: false,
      llmExclude: false,
      externalLinks: { target: '_blank' },
    });

    await transform(DOCUMENT, { cache });

    expect(captured).toHaveLength(3);
    expect(captured[0]).toEqual([rehypeExternalLinks, { target: '_blank', origin: 'https://example.com' }]);
    expect(Array.isArray(captured[1]) && captured[1][0]).toBe(rehypeHeadings);
  });

  it('omits externalLinks when disabled and caches repeated calls per document', async () => {
    const { cache } = memoryCache();
    let calls = 0;

    const transform = createMdxTransform({
      compile: (_ctx, _doc, opts) => {
        calls += 1;
        expect(
          opts.rehypePlugins.some(
            (p) => p === rehypeExternalLinks || (Array.isArray(p) && p[0] === rehypeExternalLinks),
          ),
        ).toBe(false);

        return Promise.resolve('compiled');
      },
      externalLinks: false,
    });

    await transform(DOCUMENT, { cache });
    await transform(DOCUMENT, { cache });

    expect(calls).toBe(1);
  });
});
