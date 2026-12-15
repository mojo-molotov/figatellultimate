import { devices, webkit } from 'playwright';

import type { AcceptanceSuite } from './acceptance.ts';
import type { RegisterBrowseScenario } from './browse-scenarios.ts';
import { until } from './browse-waits.ts';

/** One page of each kind: their layouts and their client code differ. */
const KINDS = [
  '/',
  '/docs',
  '/docs/interface',
  '/blog',
  '/blog/maquis/corsicamon',
  '/blog/maquis/vigils/tale-of-eternal-loader',
  '/archive',
  '/authors/igor',
  '/series/vigil-tales',
  '/lp/launch-v1',
  '/en/docs/content',
] as const;

const LONG_PAGES = ['/blog/maquis/vigils/tale-of-eternal-loader', '/docs/interface'] as const;

/** Checks the site under each reader's own conditions: their browser, settings, screen, network and printer. */
export function checkReaders(base: string, scenario: RegisterBrowseScenario, check: AcceptanceSuite['check']): void {
  // Any error a page logs, its own or the browser's (a refused script, a missing file, a failed hydration).
  scenario('Rendering', 'No error in the console', async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
    page.on('console', (message) => {
      // Vercel's measuring scripts exist on its platform only.
      const fromVercel = `${message.location().url} ${message.text()}`.includes('/_vercel/');

      if (message.type() === 'error' && !fromVercel) errors.push(`${page.url()}: ${message.text()}`);
    });

    for (const url of KINDS) {
      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForLoadState('networkidle');
    }

    await page.locator('[data-slot="search-dialog-trigger"]').click();
    await page.getByRole('dialog').locator('input').fill('figatellu');
    await page.getByRole('option').first().waitFor();

    check(errors.length === 0, `errors in the console: ${errors.join(' | ')}`);
  });

  // Every width from a small phone to a large screen, not only the breakpoints' sides.
  scenario('Accessibility', 'No sideways scroll at any width', async (browser) => {
    for (const layout of ['maquis', 'scandola']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

      await page.addInitScript((name) => {
        localStorage.setItem('figatellultimate-site-theme', name);
      }, layout);

      for (const url of KINDS) {
        await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

        const applied = await page.evaluate(() => document.documentElement.dataset['siteTheme'] ?? 'maquis');

        check(applied === layout, `${url}: laid out as ${applied}, not ${layout}`);

        let wide: number | undefined;

        for (let width = 320; width <= 1920 && wide === undefined; width += 40) {
          await page.setViewportSize({ width, height: 900 });

          // The navbar turns compact once its width is measured, many frames later on a slow machine, the overflow
          // the same until then: only one that stays to the deadline counts, and the first is enough.
          const excess = (): Promise<number> =>
            page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

          if (!(await until(page, async () => (await excess()) <= 0))) wide = width;
        }

        check(wide === undefined, `${url} (${layout}) scrolls sideways at ${String(wide)} pixels wide`);
      }
    }
  });

  // A reader's larger text, set in the browser or the system: twice the size, on a phone.
  scenario('Accessibility', 'Text twice as large on a phone', async (browser) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });

    for (const url of KINDS) {
      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

      const before = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));

      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });

      const { size, overflow } = await page.evaluate(() => ({
        size: parseFloat(getComputedStyle(document.body).fontSize),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));

      check(size === before * 2, `${url}: the text did not grow (${String(before)} to ${String(size)} pixels)`);
      check(overflow <= 0, `${url}: scrolls sideways by ${String(overflow)} pixels with a larger text`);
    }
  });

  // React streams the table of contents after the article: the text once took the whole width, then slid to its own.
  scenario('Rendering', 'Article as wide before its table of contents arrives', async (browser) => {
    for (const toc of ['open', 'closed']) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

      await page.addInitScript((choice) => {
        localStorage.setItem('figatellultimate-site-theme', 'scandola');

        if (choice === 'closed') localStorage.setItem('figatellultimate-toc', 'closed');
      }, toc);
      await page.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });

      const { settled, early, state } = await page.evaluate(() => {
        const layout = document.querySelector<HTMLElement>('[data-layout="article"]');
        const main = document.querySelector('main');
        const list = document.querySelector('[data-slot="toc"]');
        const state = list?.getAttribute('data-open');

        if (layout !== null) layout.style.transition = 'none';

        const settled = main?.getBoundingClientRect().width ?? 0;

        list?.remove();

        return { settled, early: main?.getBoundingClientRect().width ?? 0, state };
      });

      check(state === String(toc === 'open'), `/docs/installation: the table of contents is not ${toc}`);
      check(
        settled > 0 && early === settled,
        `/docs/installation (${toc}): the text is ${String(early)} pixels wide, then ${String(settled)}`,
      );
      await page.close();
    }
  });

  // Windows's contrast themes drop the backgrounds and the shadows: a ring drawn with them would vanish.
  scenario('Accessibility', 'Focus ring in forced colors', async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, forcedColors: 'active' });

    for (const url of ['/', '/blog/maquis/corsicamon']) {
      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

      const stops = new Set<string>();
      const hidden: string[] = [];

      for (let press = 0; press < 25; press += 1) {
        await page.keyboard.press('Tab');

        const stop = await page.evaluate(() => {
          const focused = document.activeElement;

          if (focused === null || focused === document.body) return undefined;

          const ringed = (element: Element | null): boolean => {
            if (element === null) return false;

            const { outlineStyle, outlineWidth } = getComputedStyle(element);

            return outlineStyle !== 'none' && parseFloat(outlineWidth) > 0;
          };

          // A card carries the ring of the link that opens it.
          return {
            name: focused.textContent.trim().slice(0, 40) || focused.outerHTML.slice(0, 80),
            ringed: ringed(focused) || ringed(focused.closest('[data-slot="entry-card"]')),
          };
        });

        if (stop === undefined) continue;

        stops.add(stop.name);

        if (!stop.ringed) hidden.push(stop.name);
      }

      check(stops.size > 10, `${url}: only ${String(stops.size)} keyboard stops`);
      check(hidden.length === 0, `${url}: no focus ring in forced colors on ${hidden.join(', ')}`);
    }
  });

  // The system turning dark while a page is open, the brightness left on "system".
  scenario('Appearance', 'System brightness followed live', async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    await page.goto(`${base}/docs/interface`, { waitUntil: 'networkidle' });
    const light = await background();

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction((before) => getComputedStyle(document.body).backgroundColor !== before, light);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction((before) => getComputedStyle(document.body).backgroundColor === before, light);
    check((await background()) === light, `the light background did not come back (${light})`);
  });

  // A4 without its margins, from a light and a dark screen.
  scenario('Appearance', 'Printed pages', async (browser) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      const page = await browser.newPage({ viewport: { width: 718, height: 1000 }, colorScheme });

      for (const url of LONG_PAGES) {
        await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
        await page.emulateMedia({ media: 'print', colorScheme });

        const printed = await page.evaluate(() => {
          const { backgroundColor, color } = getComputedStyle(document.body);
          const controls = ['navbar', 'site-footer', 'toc', 'share-button', 'back-to-top', 'code-block-copy'];

          return {
            ink: `${color} on ${backgroundColor}`,
            controls: controls.filter((slot) =>
              [...document.querySelectorAll(`[data-slot="${slot}"]`)].some(
                (element) => element.checkVisibility() && element.getBoundingClientRect().height > 0,
              ),
            ),
            cut: [...document.querySelectorAll('pre, [data-slot="mdx-table"]')].filter(
              (element) => element.scrollWidth > element.clientWidth + 1,
            ).length,
            blocks: document.querySelectorAll('pre, [data-slot="mdx-table"]').length,
          };
        });

        check(printed.ink === 'rgb(26, 26, 26) on rgb(255, 255, 255)', `${url} (${colorScheme}): ${printed.ink}`);
        check(printed.controls.length === 0, `${url} (${colorScheme}): prints ${printed.controls.join(', ')}`);
        check(printed.blocks > 0, `${url}: no table nor code block to print`);
        check(printed.cut === 0, `${url} (${colorScheme}): ${String(printed.cut)} tables or code blocks cut`);
        await page.emulateMedia({ media: 'screen', colorScheme });
      }
    }
  });

  // The index arriving long after the reader's last letter: the search waits, then answers the whole word.
  scenario('Search', 'Results on a slow network', async (browser) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const delayed: string[] = [];

    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.route('**/pagefind/**', async (route) => {
      delayed.push(route.request().url());
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });
    await page.locator('[data-slot="search-dialog-trigger"]').click();

    const dialog = page.getByRole('dialog');

    await dialog.locator('input').pressSequentially('transhumance', { delay: 50 });
    await dialog.getByRole('option').first().waitFor();

    const results = await dialog.getByRole('option').allInnerTexts();

    check(delayed.length > 0, 'nothing of the index was delayed');
    check(
      results.length === 1 && results[0]?.includes('La transhumance des serveurs') === true,
      `"transhumance" on a slow network found [${results.join(' | ')}]`,
    );
    await page.unrouteAll({ behavior: 'ignoreErrors' });
  });

  // Safari's engine, where a long list's scroll has been lost: the article opens at its top, Back returns to the place.
  scenario('Navigation', 'Long list, link and Back in WebKit', async () => {
    const safari = await webkit.launch();

    try {
      const page = await safari.newPage({ ...devices['iPhone 14'] });
      const posts = page.locator('[data-slot="archive-post"]');

      await page.goto(`${base}/archive`, { waitUntil: 'networkidle' });
      const first = await posts.count();

      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForFunction(
        (count) => document.querySelectorAll('[data-slot="archive-post"]').length > count,
        first,
      );
      const loaded = await posts.count();
      const link = posts.nth(loaded - 5).getByRole('link');

      await link.scrollIntoViewIfNeeded();
      const place = await page.evaluate(() => window.scrollY);

      check(place > 844, `/archive: the list is too short to lose its place (${String(place)})`);
      await link.click();
      await page.waitForURL((url) => url.pathname !== '/archive');
      // The list's own title may still be there, hidden (Cache Components).
      await page.locator('[data-slot="mdx-h1"]').filter({ visible: true }).waitFor();
      await page.waitForFunction(() => window.scrollY === 0);

      await page.goBack();
      await page.waitForFunction((top) => Math.abs(window.scrollY - top) < 100, place);
      check((await posts.count()) >= loaded, `/archive: Back kept ${String(await posts.count())} of ${String(loaded)}`);
    } finally {
      await safari.close();
    }
  });
}
