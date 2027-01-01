import { devices, webkit, type Page } from 'playwright';

import type { AcceptanceSuite } from './acceptance.ts';
import type { RegisterBrowseScenario } from './browse-scenarios.ts';
import { searchEverything, settled, until } from './browse-waits.ts';

declare global {
  interface Window {
    __mobileTap?: { y: number; details: string };
  }
}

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
    await searchEverything(page);
    await page.getByRole('dialog').locator('input').fill('figatellu');
    await page.getByRole('option').first().waitFor();

    check(errors.length === 0, `errors in the console: ${errors.join(' | ')}`);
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

    await searchEverything(page);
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

  // The taller viewport models retracted bars. Safari's own toolbar is exercised by the iPhone walk.
  scenario('Navigation', 'Mobile scroll after links, history and anchors', async (browser) => {
    const safari = await webkit.launch();

    try {
      for (const [engine, client] of [
        ['WebKit', safari],
        ['Chromium', browser],
      ] as const) {
        const page = await client.newPage({ ...devices['iPhone 14'] });
        const position = () => settled(page, () => page.evaluate(() => Math.round(window.scrollY)));

        let tap = '';

        const expectAt = async (action: string, expected: number) => {
          await page.waitForLoadState('networkidle');
          const observed = await position();
          const matches = Math.abs(observed - expected) <= 2;

          const details = matches
            ? ''
            : await page.evaluate(() => {
                const range = document.documentElement.scrollHeight - innerHeight;

                return ` in ${innerWidth}x${innerHeight}, maximum ${range}`;
              });

          check(
            matches,
            `${engine} ${action}: expected scrollY ${String(expected)} ±2, observed ${String(observed)}${details} at ${page.url()}. ${tap}`,
          );
        };

        // Each tap leaves a scrolled page. Back and Forward must restore two different history entries.
        for (const [kind, start, selector] of [
          ['link', '/', 'footer a[href="/docs"]'],
          ['button', '/', '[data-slot="call-to-action-button"] >> nth=-1'],
          ['next', '/docs/overview', '[data-slot="pager-link"][data-direction="next"]'],
          ['previous', '/docs/configuration', '[data-slot="pager-link"][data-direction="previous"]'],
          ['series', '/docs/overview', '[data-slot="series-link"][href="/docs/configuration"]'],
        ] as const) {
          await page.setViewportSize({ width: 390, height: 700 });
          await page.goto(`${base}${start}`, { waitUntil: 'networkidle' });
          const link = page.locator(selector);

          await link.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await page.setViewportSize({ width: 390, height: 844 });
          const before = await position();

          check(before > 0, `${engine} ${kind}: expected a scrolled source, observed ${String(before)}`);
          // Playwright may scroll the target into view during tap. History starts at the click.
          await link.evaluate((element) => {
            delete window.__mobileTap;
            element.addEventListener(
              'click',
              (event) => {
                if (!(event instanceof MouseEvent)) return;

                const range = document.documentElement.scrollHeight - innerHeight;

                window.__mobileTap = {
                  y: Math.round(scrollY),
                  details: `Mobile tap ${event.clientX},${event.clientY} at ${scrollY}/${range} in ${innerWidth}x${innerHeight}`,
                };
              },
              { capture: true, once: true },
            );
          });
          await link.tap();
          const departure = await page.evaluate(() => window.__mobileTap);

          if (!departure || departure.y <= 0) throw new Error(`${engine} ${kind}: expected a tap below the top`);

          tap = `Before tap ${String(before)}. ${departure.details}`;
          await page.waitForURL((url) => url.pathname !== start);
          const destination = page.url();

          await expectAt(kind, 0);
          await page.evaluate(() => window.scrollTo(0, 360));
          const reading = await position();

          check(reading > 0, `${engine} ${kind}: expected a scrolled destination, observed ${String(reading)}`);
          await page.goBack();
          await page.waitForURL(`${base}${start}`);
          await expectAt(`Back after ${kind}`, departure.y);
          await page.goForward();
          await page.waitForURL(destination);
          await expectAt(`Forward after ${kind}`, reading);

          if (kind === 'series') await checkDrawer(page, engine, check);
        }

        await page.close();
      }
    } finally {
      await safari.close();
    }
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
      const opened = await settled(page, () => page.evaluate(() => window.scrollY));

      check(opened === 0, `/archive: expected scrollY 0 on opening a post, observed ${String(opened)}`);

      await page.goBack();
      await page.waitForURL(`${base}/archive`);
      await until(page, () =>
        page.evaluate((count) => document.querySelectorAll('[data-slot="archive-post"]').length >= count, loaded),
      );
      const restored = await settled(page, () => page.evaluate(() => window.scrollY));

      check(
        Math.abs(restored - place) < 100,
        `/archive: expected scrollY ${String(place)} ±100, observed ${String(restored)}`,
      );
      check((await posts.count()) >= loaded, `/archive: Back kept ${String(await posts.count())} of ${String(loaded)}`);
    } finally {
      await safari.close();
    }
  });
}

// On the restored article a drawer can be expanded but outside the visual viewport.
async function checkDrawer(page: Page, engine: string, check: AcceptanceSuite['check']): Promise<void> {
  const toggle = page.locator('[data-slot="toc-toggle"]').filter({ visible: true });
  const panel = page.locator('[data-slot="toc-panel"]').filter({ visible: true });
  const position = () => settled(page, () => page.evaluate(() => Math.round(window.scrollY)));
  const before = await position();

  await toggle.tap();
  const link = panel.locator('[data-slot="toc-link"]').last();

  await link.scrollIntoViewIfNeeded();

  const boxes = await settled(page, async () => ({
    toggle: await toggle.boundingBox(),
    panel: await panel.boundingBox(),
    link: await link.boundingBox(),
  }));

  const visible = await link.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const view = window.visualViewport;

    return left >= 0 && top >= 0 && right <= (view?.width ?? innerWidth) && bottom <= (view?.height ?? innerHeight);
  });

  const context = `${engine} drawer at scrollY ${String(before)}: ${JSON.stringify(boxes)}`;

  check(visible, `${context}: expected a visible heading link`);
  await toggle.tap();
  const closed = await position();

  check(
    Math.abs(closed - before) <= 2,
    `${context}: expected scrollY ${String(before)} after closing, observed ${String(closed)}`,
  );

  const resume = async (from: number, key: 'PageDown' | 'PageUp') => {
    // Mobile WebKit cannot inject a wheel gesture. A native scroll key also respects an overflow lock.
    await page.keyboard.press(key);
    const after = await position();

    check(
      key === 'PageDown' ? after > from : after < from,
      `${context}: expected movement by ${key} from ${String(from)}, observed ${String(after)}`,
    );
  };

  await resume(closed, 'PageDown');
  await toggle.tap();
  const hash = await link.getAttribute('href');

  await link.tap();
  await until(page, async () => (await toggle.getAttribute('aria-expanded')) === 'false');
  const landed = await position();

  const top = await page.evaluate(
    () => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.getBoundingClientRect().top,
  );

  check(
    hash?.startsWith('#') === true &&
      decodeURIComponent(new URL(page.url()).hash) === hash &&
      top !== undefined &&
      top >= 0 &&
      top < (await page.evaluate(() => innerHeight)),
    `${context}: expected ${String(hash)} in view, observed heading top ${String(top)} at scrollY ${String(landed)}`,
  );
  check((await toggle.getAttribute('aria-expanded')) === 'false', `${context}: drawer stayed open`);
  await resume(landed, 'PageUp');
}
