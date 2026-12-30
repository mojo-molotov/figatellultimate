/**
 * Compare the starter's Premiers pas card with the example's Installation card, which uses the same cover.
 * Compare Actualités with the example's linting listing. Both contain posts directly. The number of
 * cards and the widths of tags and author names depend on the copy, so compare the first two cards
 * and use styles alone for text-sized parts. Exercise the coverless shadow separately on both sites.
 * The scaffold workflow serves both production builds on localhost. Compare inside the card: the example
 * also has a page picker, and its other cards would change the number of columns in the full layout.
 */
import { deepStrictEqual, strictEqual } from 'node:assert';
import process from 'node:process';

import { chromium, type Locator, type Page } from 'playwright';

import { ASYNC_TIMEOUT } from './timeouts.ts';

async function documentation(page: Page, path: string, copy?: string) {
  const card = page.locator('main [data-slot="entry-card"]').filter({
    has: page.locator(`[data-slot="entry-card-link"][href="${path}"]`),
  });

  await card.scrollIntoViewIfNeeded();

  await card.evaluate(
    async (root, { description }) => {
      function part(name: string): HTMLElement {
        const element = root.querySelector<HTMLElement>(`[data-slot="entry-card-${name}"]`);

        if (!element) throw new Error(`${location.href} is missing the card's ${name}`);

        return element;
      }

      const image = part('image');

      if (!(image instanceof HTMLImageElement)) throw new Error('Expected a cover image');

      await image.decode();

      const source = new URL(image.currentSrc);
      const cover = source.pathname === '/_next/image' ? source.searchParams.get('url') : source.pathname;

      if (cover !== '/covers/placeholder-77.jpeg') throw new Error('Unexpected documentation cover');

      // Give both grids a single item and both cards the same line breaks, without replacing their markup.
      if (description !== undefined) {
        const item = root.closest('li');
        const list = item?.parentElement;
        const section = list?.closest('[data-slot="section-list"]');

        if (!item || !list || !section) throw new Error('Expected the paginated example list');

        // Scandola gives paginated sections larger type at 64rem. Model the starter's unpaginated list.
        list.replaceChildren(item);
        section.replaceWith(list);
        const title = part('link');
        const summary = part('description');

        if (!title.textContent.trim() || !summary.textContent.trim())
          throw new Error('Missing example documentation card text');

        title.textContent = 'Premiers pas';
        summary.textContent = description;
      }
    },
    { description: copy },
  );

  return snapshot(card, false);
}

async function snapshot(locator: Locator, listing: boolean) {
  return locator.evaluate(async (root, blog) => {
    await document.fonts.ready;
    const origin = root.getBoundingClientRect();

    function read(element: HTMLElement | SVGElement, flexible = false) {
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();

      if (!box.width || !box.height) throw new Error(`Empty ${element.tagName}`);

      return {
        slot: element.dataset['slot'],
        box: flexible ? undefined : [box.x - origin.x, box.y - origin.y, box.width, box.height],
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        gap: style.gap,
        padding: style.padding,
        margin: style.margin,
        border: style.border,
        radius: style.borderRadius,
        shadow: style.boxShadow,
        color: style.color,
        background: style.backgroundColor,
        font: style.font,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        fit: style.objectFit,
      };
    }

    function slot(parent: Element, name: string) {
      const element = parent.querySelector<HTMLElement>(`[data-slot="${name}"]`);

      if (!element) throw new Error(`${location.href} is missing ${name}`);

      return element;
    }

    function cardParts(card: HTMLElement | SVGElement) {
      const part = (name: string) => slot(card, 'entry-card-' + name);

      const measured = [
        read(card),
        read(part('media')),
        read(part('image')),
        read(part('body')),
        read(part('title')),
        read(part('link')),
        read(part('description')),
      ];

      if (blog) {
        measured.push(
          read(part('meta')),
          read(part('tags'), true),
          read(part('authors'), true),
          read(part('avatar'), true),
        );
      }

      return measured;
    }

    if (!blog) return cardParts(root);

    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-slot="entry-card"]'));

    if (cards.length !== 2) throw new Error('Expected two posts after matching the lists');

    const heading = root.querySelector('h1');

    if (!heading) throw new Error('Missing blog heading');

    const result = [
      read(heading, true),
      read(slot(root, 'listing-toolbar')),
      read(slot(root, 'listing-controls')),
      read(slot(root, 'sort-select-trigger')),
      read(slot(root, 'listing-cards')),
    ];

    for (const card of cards) {
      const image = slot(card, 'entry-card-image');

      if (!(image instanceof HTMLImageElement)) throw new Error('Expected a blog cover');

      if (getComputedStyle(card).boxShadow.includes('inset'))
        throw new Error(`Unexpected inset on a blog card at ${location.href}`);

      image.loading = 'eager';
      await image.decode();
      result.push(...cardParts(card));
    }

    // A shared stylesheet can break both sites identically. A missing cover used to add an orange inset.
    for (const card of cards) {
      slot(card, 'entry-card-media').remove();

      if (getComputedStyle(card).boxShadow.includes('inset'))
        throw new Error(`Unexpected inset on a coverless card at ${location.href}`);
    }

    return result;
  }, listing);
}

async function configure(page: Page, layout: string): Promise<void> {
  page.setDefaultTimeout(ASYNC_TIMEOUT);
  await page.addInitScript((name) => {
    localStorage.setItem('figatellultimate-site-theme', name);
    localStorage.setItem('figatellultimate-site-palette', name);
  }, layout);
}

async function visit(page: Page, port: number, path: string, layout: string, scheme: string): Promise<void> {
  await page.goto(`http://localhost:${String(port)}${path}`, { waitUntil: 'networkidle' });

  const data = await page.locator('html').evaluate(({ dataset }) => ({
    siteTheme: dataset['siteTheme'],
    sitePalette: dataset['sitePalette'],
    theme: dataset['theme'],
  }));

  strictEqual(data.siteTheme, layout);
  strictEqual(data.sitePalette, layout);
  strictEqual(data.theme, scheme);
}

// A third post can stretch the entire grid row. Match the starter's two posts before measuring it.
async function alignPosts(starter: Page, example: Page): Promise<void> {
  await example.locator('main [data-slot="listing-cards"] > li').evaluateAll((items) => {
    for (const item of items.slice(2)) item.remove();
  });

  // Different line counts give even a clamped description a fractional height difference.
  for (const name of ['entry-card-link', 'entry-card-description']) {
    const selector = `main [data-slot="${name}"]`;
    const copy = await starter.locator(selector).allTextContents();

    strictEqual(copy.length, 2);
    await example.locator(selector).evaluateAll((nodes, texts) => {
      for (const [index, text] of texts.entries()) {
        const node = nodes[index];

        if (!node?.textContent.trim() || !text.trim()) throw new Error('Missing blog card text');

        node.textContent = text;
      }
    }, copy);
  }
}

const browser = await chromium.launch();

try {
  for (const layout of ['maquis', 'scandola'])
    for (const colorScheme of ['light', 'dark'] as const)
      for (const width of [390, 768, 1280]) {
        process.stdout.write(`Premiers pas, ${layout}, ${colorScheme}, ${String(width)}px\n`);
        const viewport = { width, height: 900 };
        const starter = await browser.newPage({ colorScheme, viewport });
        const example = await browser.newPage({ colorScheme, viewport });

        await Promise.all([configure(starter, layout), configure(example, layout)]);
        await Promise.all([
          visit(starter, 4392, '/docs', layout, colorScheme),
          visit(example, 4393, '/docs', layout, colorScheme),
        ]);
        strictEqual(
          await starter.locator('main [href="/docs/getting-started"][data-slot="entry-card-link"]').innerText(),
          'Premiers pas',
        );

        const description = await starter.locator('main [data-slot="entry-card-description"]').innerText();

        if (!description.trim()) throw new Error('Missing starter description');

        deepStrictEqual(
          await documentation(starter, '/docs/getting-started'),
          await documentation(example, '/docs/installation', description),
        );

        process.stdout.write(`Actualités, ${layout}, ${colorScheme}, ${String(width)}px\n`);
        await Promise.all([
          visit(starter, 4392, '/blog/news', layout, colorScheme),
          visit(example, 4393, '/blog/academy/linting', layout, colorScheme),
        ]);
        strictEqual(await starter.locator('main h1').innerText(), 'Actualités');

        await alignPosts(starter, example);
        deepStrictEqual(await snapshot(starter.locator('main'), true), await snapshot(example.locator('main'), true));

        await starter.close();
        await example.close();
      }
} finally {
  await browser.close();
}
