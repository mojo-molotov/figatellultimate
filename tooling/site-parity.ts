/**
 * Compare the starter's Premiers pas card with the example's Installation card, which uses the same cover.
 * The scaffold workflow serves both production builds on localhost. Compare inside the card: the example
 * also has a page picker, and its other cards would change the number of columns in the full layout.
 */
import { deepStrictEqual, strictEqual } from 'node:assert';
import process from 'node:process';

import { chromium, type Page } from 'playwright';

import { ASYNC_TIMEOUT } from './timeouts.ts';

async function measure(page: Page, path: string, copy?: string) {
  const card = page.locator('main [data-slot="entry-card"]').filter({
    has: page.locator(`[data-slot="entry-card-link"][href="${path}"]`),
  });

  await card.scrollIntoViewIfNeeded();

  return card.evaluate(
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
        part('link').textContent = 'Premiers pas';
        part('description').textContent = description;
      }

      await document.fonts.ready;

      const origin = root.getBoundingClientRect();
      const parts = [root, part('media'), image, part('body'), part('title'), part('link'), part('description')];

      return parts.map((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();

        if (!box.width || !box.height) throw new Error(`Empty ${element.tagName}`);

        return {
          slot: element.dataset['slot'],
          box: [box.x - origin.x, box.y - origin.y, box.width, box.height],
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
      });
    },
    { description: copy },
  );
}

async function docs(page: Page, port: number, layout: string, scheme: string): Promise<void> {
  page.setDefaultTimeout(ASYNC_TIMEOUT);
  await page.addInitScript((name) => {
    localStorage.setItem('figatellultimate-site-theme', name);
    localStorage.setItem('figatellultimate-site-palette', name);
  }, layout);
  await page.goto(`http://localhost:${String(port)}/docs`, { waitUntil: 'networkidle' });

  const data = await page.locator('html').evaluate(({ dataset }) => ({
    siteTheme: dataset['siteTheme'],
    sitePalette: dataset['sitePalette'],
    theme: dataset['theme'],
  }));

  strictEqual(data.siteTheme, layout);
  strictEqual(data.sitePalette, layout);
  strictEqual(data.theme, scheme);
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

        await Promise.all([docs(starter, 4392, layout, colorScheme), docs(example, 4393, layout, colorScheme)]);
        strictEqual(
          await starter.locator('main [href="/docs/getting-started"][data-slot="entry-card-link"]').innerText(),
          'Premiers pas',
        );

        const description = await starter.locator('main [data-slot="entry-card-description"]').innerText();

        if (!description.trim()) throw new Error('Missing starter description');

        deepStrictEqual(
          await measure(starter, '/docs/getting-started'),
          await measure(example, '/docs/installation', description),
        );

        await starter.close();
        await example.close();
      }
} finally {
  await browser.close();
}
