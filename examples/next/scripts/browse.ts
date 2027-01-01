// Behavior on the real `next build`, in a real browser: what only Chromium and Next's router show, never the static
// HTML (`verify.ts`) nor the packages' own tests. Each check states the bug it guards against.
// Run after `pnpm example:build`: `pnpm example:browse [--port N]` (plain Node, Chromium).
// With Cache Components, Next keeps the pages left in the document, hidden, the current one first: after a navigation,
// a locator asks for what is visible.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { chromium, type Page } from 'playwright';

import { blogIndex, findBlogFolderByUrl } from '#figatellultimate/blog';

import { AUTHOR_PER_PAGE } from '../demo-data.ts';
import { createAcceptanceSuite } from './acceptance.ts';
import { checkAnchorPosition } from './browse-anchor.ts';
import { contrastsOf } from './browse-contrast.ts';
import { checkDiscovery } from './browse-discovery.ts';
import { checkFooter } from './browse-footer.ts';
import { checkReaders } from './browse-readers.ts';
import { createBrowseScenarios } from './browse-scenarios.ts';
import { DEADLINE, frames, searchEverything, settled, until } from './browse-waits.ts';

declare global {
  interface Window {
    __tapY?: number;
    __scrollFrames?: { path: string; y: number }[];
    __stopScrollFrames?: () => void;
  }
}

const { values } = parseArgs({ options: { port: { type: 'string', default: '3198' } } });
const base = `http://localhost:${values.port}`;
const suite = createAcceptanceSuite();
const { check } = suite;
const { scenario, run } = createBrowseScenarios(suite, base);

const LISTING = '/blog/maquis/corsicamon';
const perPage = findBlogFolderByUrl(LISTING)?.perPage ?? 0;
const posts = blogIndex.filter((item) => item.locale === 'fr' && item.url.startsWith(`${LISTING}/`)).length;

const harp = blogIndex.filter(
  (item) => item.locale === 'fr' && item.url.startsWith(`${LISTING}/`) && item.terms.tags.includes('harp'),
).length;

// An author listing whose last page is shorter than a full page yet still taller than the viewport (scrollable):
// going to/from it changes the page height while keeping the bottom pagination at the same screen position.
const AUTHOR_LISTING = '/authors/igor';
const authorPosts = blogIndex.filter((item) => item.locale === 'fr' && item.terms.authors.includes('igor')).length;
const authorPerPage = AUTHOR_PER_PAGE;
const authorLast = Math.ceil(authorPosts / authorPerPage);

check(posts % perPage !== 0, `${LISTING}: its last page is full, so no page change alters the page's height`);
check(
  authorPosts % authorPerPage >= 3,
  `${AUTHOR_LISTING}: its last page needs at least 3 posts to stay taller than the viewport`,
);

/** A page as the build prerendered it, French unprefixed. */
const htmlOf = (url: string): string | undefined => {
  try {
    return readFileSync(
      join(import.meta.dirname, '..', '.next/server/app', `${url.startsWith('/en') ? url : `/fr${url}`}.html`),
      'utf8',
    );
  } catch {
    return undefined;
  }
};

const placeOf = (page: Page, slot: string) =>
  page.evaluate((name) => {
    const element = document.querySelector(`[data-slot="${name}"]`);

    return { scroll: Math.round(window.scrollY), top: Math.round(element?.getBoundingClientRect().top ?? NaN) };
  }, slot);

const recordScroll = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.__scrollFrames = [];
    let active = true;

    const frame = (): void => {
      const frames = window.__scrollFrames;
      const current = { path: window.location.pathname, y: Math.round(window.scrollY) };
      const previous = frames?.at(-1);

      if (
        frames !== undefined &&
        (previous === undefined || previous.path !== current.path || previous.y !== current.y)
      )
        frames.push(current);

      if (active) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
    window.__stopScrollFrames = () => {
      active = false;
    };
  });

const stopScroll = (page: Page): Promise<{ path: string; y: number }[]> =>
  page.evaluate(() => {
    window.__stopScrollFrames?.();

    return window.__scrollFrames ?? [];
  });

// A same-document Back can be network-idle before the first frame of the returning page.
// Capture through layout changes so a correct final position cannot hide a transient flash.
async function traceBack(page: Page, target: string) {
  await recordScroll(page);
  await page.goBack();
  await page.waitForURL((address) => address.pathname === target, { waitUntil: 'networkidle' });
  const restored = await settled(page, () => page.evaluate(() => Math.round(window.scrollY)));
  const back = await stopScroll(page);

  check(
    back.some((frame) => frame.path === target),
    `${target}: Back recorded no returning frame (${JSON.stringify(back)})`,
  );

  return { back, restored };
}

/** The site's former themes, each now a layout and a palette: what a visitor picks to see one again. */
const LOOKS = {
  maquis: { layout: 'maquis', palette: 'maquis' },
  calanque: { layout: 'maquis', palette: 'calanque' },
  scandola: { layout: 'scandola', palette: 'scandola' },
} as const;

/**
 * Picks a look as a visitor does: the header's appearance button, a layout and a palette in its dialog, closed
 * again, the look applied and its blur over.
 */
const pick = async (page: Page, look: keyof typeof LOOKS): Promise<void> => {
  const { layout, palette } = LOOKS[look];

  await page.locator('header [data-slot="appearance-trigger"]').click();
  await page
    .locator(`[data-slot="appearance-group"][data-group="layout"] [data-slot="appearance-option"][value="${layout}"]`)
    .click();
  // A lazy layout can still be loading its stylesheet before its transition marker appears.
  await page.waitForFunction(
    (theme) =>
      (document.documentElement.dataset['siteTheme'] ?? 'maquis') === theme &&
      !document.documentElement.hasAttribute('data-site-theme-switch') &&
      !document.documentElement.hasAttribute('data-site-palette-switch'),
    layout,
  );
  await page
    .locator(`[data-slot="appearance-group"][data-group="palette"] [data-slot="appearance-option"][value="${palette}"]`)
    .click();
  await page.waitForFunction(
    ([theme, colors]) =>
      document.documentElement.dataset['siteTheme'] === theme &&
      document.documentElement.dataset['sitePalette'] === colors &&
      !document.documentElement.hasAttribute('data-site-theme-switch') &&
      !document.documentElement.hasAttribute('data-site-palette-switch'),
    [layout, palette],
  );
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('[data-slot="appearance-dialog"]') === null);
};

// The security headers on every response: a page, a 404 and a static file.
scenario('Headers', 'Page, 404 and static file headers', async () => {
  for (const url of ['/', '/no-such-page', '/covers/placeholder-258.jpeg']) {
    const { headers } = await fetch(`${base}${url}`);

    for (const [name, expected] of [
      ['x-content-type-options', 'nosniff'],
      ['x-frame-options', 'DENY'],
      ['referrer-policy', 'strict-origin-when-cross-origin'],
    ] as const)
      check(headers.get(name) === expected, `${url}: ${name} is ${String(headers.get(name))}, not ${expected}`);

    check(
      headers.get('content-security-policy')?.includes("frame-ancestors 'none'") === true,
      `${url}: no content security policy forbidding the page in a frame`,
    );
    // `eval()` is allowed in development only, for React's call stacks: the production server never allows it.
    check(
      headers.get('content-security-policy')?.includes("'unsafe-eval'") === false,
      `${url}: the content security policy allows eval() in production`,
    );
    check(headers.get('permissions-policy') !== null, `${url}: no permissions policy`);
    check(headers.get('strict-transport-security') !== null, `${url}: no strict transport security`);
    // The page's own tags announce its translations, the ones that exist: next-intl's header would announce every one.
    check(headers.get('link')?.includes('hreflang') !== true, `${url}: a header announces translations`);
  }
});

// Previous and next keep the button under the mouse: the browser's scroll anchoring once picked an element of the
// new page (or the revealed footer) and scrolled to keep it in place; and from the shorter last page, the taller
// page before it once pushed the pagination down the screen, the click landing elsewhere.
scenario('Navigation', 'Pagination keeps the controls in place', async (_browser, open) => {
  for (const [url, slot, fromBottom] of [
    [LISTING, 'pagination-next', 150],
    [LISTING, 'pagination-next', 50],
    [`${LISTING}/page/3`, 'pagination-previous', 120],
    ['/blog/maquis', 'pagination-next', 120],
    [`${AUTHOR_LISTING}/page/${String(authorLast)}`, 'pagination-previous', 0],
    [`${AUTHOR_LISTING}/page/${String(authorLast - 1)}`, 'pagination-next', 0],
  ] as const) {
    const page = await open(url);

    await page.evaluate((offset) => {
      window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight - offset);
    }, fromBottom);
    const before = await settled(page, () => placeOf(page, slot));
    const button = await page.locator(`[data-slot="${slot}"]`).first().boundingBox();

    // Precondition: the button is on the screen, clicked where it stands (no scroll into view).
    check(button !== null && button.y + button.height <= 900, `${url}: ${slot} is not on the screen`);

    if (button !== null) {
      await page.mouse.click(button.x + button.width / 2, button.y + button.height / 2);
      await page.waitForURL((next) => next.pathname !== new URL(`${base}${url}`).pathname);
      const after = await settled(page, () => placeOf(page, slot));

      // The button's place on the screen: the scroll itself changes when the new page is taller or shorter. Within a
      // pixel: heights are fractional, the browser's furthest scroll is rounded.
      check(
        Math.abs(after.top - before.top) <= 1,
        `${url}: ${slot} ${String(fromBottom)}px from the bottom moved the screen (${JSON.stringify(before)} → ${JSON.stringify(after)})`,
      );
    }

    await page.close();
  }
});

// Forward links start at the top on the next frame, including the article pager and the footer's Documentation link
// on a phone. Back restores the previous page's scroll instead of the top forced by the forward navigation.
// The page is moved as Brave on iPhone does, which no browser here can show: its toolbar returns once the new page is
// placed, and each step of it gives the page the scroll of the one left behind, then resizes the view.
scenario('Navigation', 'Forward navigation and Back restore scroll', async (browser) => {
  for (const [start, selector, height] of [
    ['/blog/academy/typescript/first-lesson-on-strict-types', '[data-slot="pager-link"][data-direction="next"]', 844],
    // The short viewport forces tap() to scroll the pager into view before dispatching pointerdown.
    ['/blog/academy/typescript/first-lesson-on-strict-types', '[data-slot="pager-link"][data-direction="next"]', 480],
    ['/', 'footer a[href="/docs"]', 844],
    ['/', '[data-slot="call-to-action-button"] >> nth=-1', 844],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: 390, height }, isMobile: true, hasTouch: true });

    await page.addInitScript(() => {
      const push = window.history.pushState.bind(window.history);

      window.history.pushState = (...given) => {
        const left = window.scrollY;
        let steps = 0;

        const slide = (): void => {
          if (steps > 0 || window.scrollY === 0) {
            steps += 1;
            window.scrollTo({ top: left, behavior: 'instant' });
            window.dispatchEvent(new Event('resize'));
          }

          if (steps < 5) requestAnimationFrame(slide);
        };

        push(...given);
        requestAnimationFrame(slide);
      };
    });

    await page.goto(`${base}${start}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await settled(page, () => page.evaluate(() => Math.round(window.scrollY)));
    // Back restores the place the reader tapped, which can differ from the initial bottom of the page.
    await page.evaluate(() => {
      window.addEventListener(
        'pointerdown',
        () => {
          window.__tapY = Math.round(window.scrollY);
        },
        { capture: true, once: true },
      );
    });
    await recordScroll(page);
    await page.locator(selector).tap();
    const before = await page.evaluate(() => window.__tapY);

    if (before === undefined || before <= 0) throw new Error(`${start} → ${selector}: expected a tap below the top`);

    await page.waitForURL((address) => address.pathname !== start);
    await page.waitForLoadState('networkidle');
    const forwardFrames = await stopScroll(page);

    check(
      (await page.evaluate(() => Math.round(window.scrollY))) === 0,
      `${start} → ${selector}: the destination did not start at the top`,
    );
    check(
      !forwardFrames.some((frame) => frame.path === start && frame.y === 0),
      `${start} → ${selector}: the old page flashed at the top before the destination`,
    );

    const { back: backFrames, restored } = await traceBack(page, start);
    const trace = JSON.stringify({ forwardFrames, backFrames });

    check(
      Math.abs(restored - before) <= 2,
      `${start} → ${selector}: Back expected ${String(before)}, landed at ${String(restored)} (${trace})`,
    );
    check(
      !backFrames.some((frame) => frame.path === start && frame.y === 0),
      `${start} → ${selector}: Back flashed the previous page at the top before restoring ${String(before)} (${trace})`,
    );
    await page.close();
  }
});

// A long archive navigates straight from the clicked item to its article: no old page scrolled to the top while the
// destination loads, and no intermediate top on the way back.
scenario('Navigation', 'Archive scroll during client navigation', async (_browser, open) => {
  const page = await open('/archive');

  await page.locator('[data-slot="archive-toggle"]').click();
  await page.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length > 100);
  const last = page.locator('[data-slot="archive-link"]').last();

  await last.scrollIntoViewIfNeeded();
  await recordScroll(page);
  await last.evaluate((link) => (link as HTMLElement).click());
  await page.waitForURL((address) => address.pathname !== '/archive');
  await page.waitForLoadState('networkidle');
  const forward = await stopScroll(page);

  check(
    !forward.some((frame) => frame.path === '/archive' && frame.y === 0),
    '/archive: the long list flashed at the top before its article',
  );

  const { back } = await traceBack(page, '/archive');

  check(
    !back.some((frame) => frame.path === '/archive' && frame.y === 0),
    '/archive: Back flashed the long list at the top before restoring it',
  );
  await page.close();
});

// Several forward navigations, each left from the bottom, then as many Back traversals: every page returns directly
// to its own place, including when a new traversal supersedes the scroll that was still pending.
scenario('Navigation', 'Repeated history traversal', async (_browser, open) => {
  const start = '/blog/academy/typescript/first-lesson-on-strict-types';
  const page = await open(start);
  const visited = [start];
  const leftAt = new Map<string, number>();

  for (let step = 0; step < 3; step += 1) {
    const from = visited.at(-1) ?? start;

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    leftAt.set(from, await settled(page, () => page.evaluate(() => Math.round(window.scrollY))));
    await recordScroll(page);
    await page
      .locator('[data-slot="pager-link"][data-direction="next"]')
      .filter({ visible: true })
      .evaluate((link) => (link as HTMLElement).click());
    await page.waitForURL((address) => address.pathname !== from);
    await page.waitForLoadState('networkidle');
    const forward = await stopScroll(page);

    check(
      !forward.some((frame) => frame.path === from && frame.y === 0),
      `${from}: the article flashed at the top before the next one`,
    );
    visited.push(new URL(page.url()).pathname);
  }

  for (let step = visited.length - 2; step >= 0; step -= 1) {
    const target = visited[step] ?? start;
    const expected = leftAt.get(target) ?? 0;

    const { back, restored } = await traceBack(page, target);

    check(
      !back.some((frame) => frame.path === target && frame.y === 0) && Math.abs(restored - expected) <= 2,
      `${target}: Back did not restore ${String(expected)} directly (landed at ${String(restored)})`,
    );
  }

  await page.close();
});

// A table-of-contents anchor keeps Next's own hash behavior: no global forward scroll supersedes its target.
scenario('Navigation', 'In-page anchors', async (_browser, open) => {
  const page = await open('/blog/academy/typescript/first-lesson-on-strict-types');
  const link = page.locator('[data-slot="toc-link"]').last();
  const hash = await link.getAttribute('href');

  await link.click();
  await until(page, () => decodeURIComponent(new URL(page.url()).hash) === hash);
  const scrollY = await settled(page, () => page.evaluate(() => window.scrollY));

  checkAnchorPosition(check, page.url(), hash, scrollY);
  await page.close();
});

// A focused navbar link keeps its outline above the background of the sibling hovered with a mouse.
scenario('Accessibility', 'Visible navbar focus ring', async (_browser, open) => {
  const page = await open('/');
  const trigger = page.locator('[data-slot="navbar-trigger"]').filter({ hasText: 'Blog' });

  await trigger.focus();
  await page.keyboard.press('Enter');
  const links = page.locator('[data-slot="navbar-content"] [data-slot="navbar-link"]');

  await links.first().waitFor();
  await links.first().focus();
  await links.nth(1).hover();

  const stacking = await links.first().evaluate((link) => ({
    zIndex: getComputedStyle(link).zIndex,
    outlineWidth: getComputedStyle(link).outlineWidth,
  }));

  check(
    stacking.zIndex === '1' && stacking.outlineWidth === '2px',
    `navbar: the hovered sibling covers the focused link's outline (${JSON.stringify(stacking)})`,
  );
  await page.close();
});

scenario('Content', 'Overview tables share a column boundary', async (_browser, open) => {
  for (const route of ['/docs/overview', '/en/docs/overview']) {
    const page = await open(route);

    const columns = await page
      .locator('[data-slot="mdx-table"] th:first-child')
      .evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().right));

    check(
      columns.length > 1 && Math.max(...columns) - Math.min(...columns) <= 1,
      `${route}: table columns are misaligned (${columns.join(', ')})`,
    );
    await page.close();
  }
});

// The section's series starts open on its first page. On client navigation, the next page gets its own disclosure,
// closed, rather than keeping the first page's open state.
scenario('Content', 'Series disclosure state per page', async (_browser, open) => {
  const page = await open('/docs/overview');
  const details = page.locator('[data-slot="series-details"]').filter({ visible: true });

  check((await details.getAttribute('open')) !== null, '/docs/overview: the section series should start open');

  // The documentation's pages are too many for the box: they scroll in it, and the page's title stays on the screen.
  const list = await details.locator('[data-slot="series-list"]').evaluate((element) => {
    element.scrollTop = element.scrollHeight;

    return {
      content: element.scrollHeight,
      height: element.clientHeight,
      scrolled: element.scrollTop,
      titleTop: document.querySelector('main h1')?.getBoundingClientRect().top ?? Infinity,
      screen: window.innerHeight,
    };
  });

  check(
    list.content > list.height && list.height <= 320 && list.scrolled > 0,
    `/docs/overview: the section series does not scroll in its box (${JSON.stringify(list)})`,
  );
  check(list.titleTop < list.screen, `/docs/overview: the title is off the screen (${JSON.stringify(list)})`);
  await page.locator('[data-slot="series-link"][href="/docs/configuration"]').click();
  await page.waitForURL(`${base}/docs/configuration`);
  await page.waitForFunction(
    () => document.querySelector('[data-slot="series-current"]')?.textContent === 'Configuration',
  );
  check(
    (await details.getAttribute('open')) === null,
    '/docs/configuration: the section series kept the previous page’s open state',
  );
  await page.close();
});

// A big Corsicamon's bubble is positioned, so its shadow, 50 pixels deep in a dark theme, once painted over the
// sprite under it, a static box: the sprite must be positioned too, after the bubble, to stand in front of it.
scenario('Effects', 'Corsicamon stacking', async (_browser, open) => {
  const page = await open('/docs/configuration');

  const stacking = await page.evaluate(() =>
    [...document.querySelectorAll('figure[data-corsicamon="big"]')].flatMap((figure) => {
      const bubble = figure.querySelector('[data-slot="corsicamon-bubble"]');
      const face = figure.querySelector('[data-slot="corsicamon-face"]');

      return bubble === null || face === null
        ? []
        : [{ face: getComputedStyle(face).position, after: bubble.compareDocumentPosition(face) === 4 }];
    }),
  );

  // Precondition: the page has a big Corsicamon with a bubble.
  check(stacking.length > 0, '/docs/configuration: no big Corsicamon with a bubble to check');

  for (const { face, after } of stacking)
    check(face !== 'static' && after, `/docs/configuration: a big sprite is ${face}, under its bubble's shadow`);

  await page.close();
});

// From a post to its tag, to the list of the tags, to another tag, on a phone: each link on screen and large enough.
scenario('Navigation', 'A post, its tag and the list of the tags', async (browser) => {
  const post = blogIndex.find(({ locale, terms }) => locale === 'fr' && terms.tags.length > 0);

  if (post === undefined) throw new Error('No post with a tag');

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  await page.goto(`${base}${post.url}`, { waitUntil: 'networkidle' });

  for (const [slot, place] of [
    ['post-tag-link', /\/tags\/[^/]+$/],
    ['breadcrumb-link', /\/tags$/],
    ['term-list-link', /\/tags\/[^/]+$/],
  ] as const) {
    // With Cache Components, the page just left stays in the document, hidden.
    const links = page.locator(`[data-slot="${slot}"]`).filter({ visible: true });
    const link = slot === 'breadcrumb-link' ? links.last() : links.first();
    const box = await link.boundingBox();

    check(box !== null && box.height >= 24 && box.x >= 0 && box.x + box.width <= 390, `${slot}: out of reach`);
    await link.click();
    await page.waitForURL(place, { timeout: 10_000 }).catch(() => undefined);
    check(place.test(new URL(page.url()).pathname), `${slot}: leads to ${page.url()}`);
    await page.locator('h1').filter({ visible: true }).first().waitFor();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

    check(overflow <= 0, `${page.url()}: ${String(overflow)}px wider than a phone`);
  }

  await page.close();
});

// A filter in the URL, of a term the page's own posts lack: read before the index, which then loads; the
// unfiltered list's pages never show. The engine, holding the slice alone, once dropped the term.
scenario('Listings', 'Filters applied before the index loads', async (_browser, open) => {
  const filtered = await open(`${LISTING}?tags=harp`);

  check(harp > 0 && harp <= perPage, `${LISTING}: ${String(harp)} posts with harp, the check needs 1 to a page`);
  await until(
    filtered,
    async () => (await filtered.locator('[data-slot="listing-cards"] [data-key]').count()) === harp,
  );
  check(
    (await filtered.locator('[data-slot="listing-cards"] [data-key]').count()) === harp,
    `${LISTING}?tags=harp: not the ${String(harp)} posts with harp`,
  );
  check(
    (await filtered.locator('[data-slot="pagination"]').count()) === 0,
    `${LISTING}?tags=harp: the unfiltered list's pagination`,
  );
});

// The blog root opened on two authors, as a co-written post's link preview does: their posts rather than its folders,
// paginated, or loaded on scroll on a phone as its folders are. A parameter that filters nothing leaves the folders.
scenario('Listings', 'Blog root filtered by its address', async (browser) => {
  const pair = ['igor', 'napoleon'];

  const expected = blogIndex.filter(
    (item) => item.locale === 'fr' && !item.reserved && item.terms.authors.some((author) => pair.includes(author)),
  ).length;

  check(expected > perPage, `/blog: ${String(expected)} posts by ${pair.join(' or ')}, the check needs several pages`);

  for (const phone of [false, true]) {
    const page = await browser.newPage(
      phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : {},
    );

    const at = `/blog?${pair.map((author) => `authors=${author}`).join('&')}${phone ? ' on a phone' : ''}`;

    await page.goto(`${base}/blog?authors=igor&authors=napoleon`, { waitUntil: 'networkidle' });
    await page.locator('[data-slot="listing-cards"] [data-key]').first().waitFor();

    const total = await page.locator('[data-slot="listing-total"]').innerText();

    check(total.replace(/\D/g, '') === String(expected), `${at}: "${total}", not ${String(expected)} posts`);
    check((await page.locator('[data-slot="folder-list"]').count()) === 0, `${at}: the folders still there`);
    check(
      (await page.locator('[data-slot="pagination"]').isVisible()) !== phone,
      `${at}: ${phone ? 'a pagination' : 'no pagination'}`,
    );

    await page.goto(`${base}/blog?utm_source=feed`, { waitUntil: 'networkidle' });
    check(await page.locator('[data-slot="folder-list"]').isVisible(), `/blog?utm_source=feed: its folders hidden`);
    await page.close();
  }
});

// On a phone, a tag's, an author's and a category's posts load on scroll, from files their pages use already: a filter
// keeps to its posts, Back gives the batches and the place back, an address with a page in it keeps its pagination.
scenario('Listings', 'Posts loaded on scroll on a phone', async (browser) => {
  const shown = (page: Page): Promise<string[]> =>
    page
      .locator('[data-slot="listing-cards"] [data-key]')
      .evaluateAll((cards) => cards.map((card) => card.getAttribute('data-key') ?? ''));

  /** Scrolls down until more cards show, or gives up. */
  const scrollFor = async (page: Page, count: number): Promise<string[]> => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page
      .waitForFunction(
        (known) => document.querySelectorAll('[data-slot="listing-cards"] [data-key]').length > known,
        count,
        { timeout: 10_000 },
      )
      .catch(() => undefined);

    return shown(page);
  };

  for (const [path, filter, matches] of [
    ['/tags/accordion', 'authors=igor', (item) => item.terms.authors.includes('igor')],
    [AUTHOR_LISTING, 'tags=accordion', (item) => item.terms.tags.includes('accordion')],
    [LISTING, 'authors=napoleon', (item) => item.terms.authors.includes('napoleon')],
  ] satisfies [string, string, (item: (typeof blogIndex)[number]) => boolean][]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });

    const first = await shown(page);
    const second = await scrollFor(page, first.length);

    check(second.length > first.length, `${path} on a phone: no post added on scroll (${String(second.length)})`);
    check(new Set(second).size === second.length, `${path} on a phone: a post added twice`);
    check(
      first.every((key, at) => second[at] === key),
      `${path} on a phone: the posts already shown moved`,
    );
    check(!(await page.locator('[data-slot="pagination"]').isVisible()), `${path} on a phone: a pagination too`);

    // To a post and back: the same posts, the reader where they were.
    const place = await settled(page, () => page.evaluate(() => Math.round(window.scrollY)));
    const kept = await shown(page);

    await page.evaluate(() => {
      const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-slot="listing-cards"] [data-key] h2 a')];

      links.find((link) => link.getBoundingClientRect().top > 0)?.click();
    });
    await page.waitForURL((address) => address.pathname !== path);
    await page.waitForLoadState('networkidle');
    await page.goBack();
    await page.waitForURL((address) => address.pathname === path);

    const back = await settled(page, () => page.evaluate(() => Math.round(window.scrollY)));

    check((await shown(page)).length >= kept.length, `${path} on a phone: Back lost the posts added on scroll`);
    check(Math.abs(back - place) <= 2, `${path} on a phone: Back at ${String(back)}, not ${String(place)}`);

    const allowed = new Set(blogIndex.filter(matches).map((item) => item.url));

    await page.goto(`${base}${path}?${filter}`, { waitUntil: 'networkidle' });
    await page.locator('[data-slot="listing-cards"] [data-key]').first().waitFor();

    const narrowed = await shown(page);
    const total = Number((await page.locator('[data-slot="listing-total"]').innerText()).replace(/\D/g, ''));

    check(total > narrowed.length, `${path}?${filter}: ${String(total)} posts, the check needs several pages`);
    const more = await scrollFor(page, narrowed.length);

    check(more.length > narrowed.length, `${path}?${filter} on a phone: nothing added`);
    check(
      more.every((key) => allowed.has(key)),
      `${path}?${filter} on a phone: a post the filter leaves out`,
    );

    for (const address of [`${path}/page/2`, `${path}?${filter}&page=2`]) {
      await page.goto(`${base}${address}`, { waitUntil: 'networkidle' });
      await page.locator('[data-slot="pagination"]').waitFor();

      const landed = await shown(page);

      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await settled(page, () => page.evaluate(() => Math.round(window.scrollY)));
      check((await shown(page)).join() === landed.join(), `${address} on a phone: posts added to a page`);

      // Its link back to the first page, by the keyboard: the pagination stays, and the focus on it.
      await page.locator('[data-slot="pagination"]').getByRole('link', { name: /\b1$/ }).first().press('Enter');
      await page.waitForURL((reached) => !reached.href.endsWith(address));
      await page.locator('[data-slot="pagination"] [aria-current="page"]:focus').waitFor();
      check((await shown(page)).join() !== landed.join(), `${address} on a phone: page 1 shows the same posts`);
    }

    await page.close();

    // Without scripts nothing loads on scroll: the links to the other pages are the only way to them.
    const still = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

    await still.goto(`${base}${path}`);
    check(
      await still.locator(`[data-slot="pagination"] a[href="${path}/page/2"]`).first().isVisible(),
      `${path} on a phone without scripts: no way to its second page`,
    );
    check(
      (await still
        .locator(
          '[data-slot="page-select-trigger"], [data-slot="page-select-fallback"], [data-slot="archive-controls"]',
        )
        .filter({ visible: true })
        .count()) === 0,
      `${path} on a phone without scripts: a control that answers to nothing`,
    );
    await still.close();
  }
});

// The cards of a view the browser renders, from the listing's index, as the server's: their reading time kept.
scenario('Listings', 'Server and browser card parity', async (_browser, open) => {
  const filtered = await open(`${LISTING}?tags=harp`);

  await filtered.locator('[data-slot="listing-cards"] [data-key]').first().waitFor();

  check(
    (await filtered.locator('[data-slot="listing-cards"] [data-slot="entry-card-reading"]').count()) === harp,
    `${LISTING}?tags=harp: the cards the browser renders lost their reading time`,
  );
  await filtered.close();
});

// A large listing's index is split: a filter and a sort show their cards from the chunks they need, in the order of
// the build's ranks, and the next page's cards are there on a click; never the whole listing's cards at once.
scenario('Listings', 'Lazy chunks for large listings', async (browser) => {
  const registry = '/blog/empire/registry';
  const total = blogIndex.filter((item) => item.locale === 'fr' && item.url.startsWith(`${registry}/`)).length;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const chunks: string[] = [];

  page.on('request', (request) => {
    if (request.url().includes('/cards/')) chunks.push(request.url());
  });
  await page.goto(`${base}${registry}?tags=lute&sort=title-asc`, { waitUntil: 'networkidle' });

  const titles = async (): Promise<string[]> =>
    page.locator('[data-slot="listing-cards"] [data-slot="entry-card-title"]').allInnerTexts();

  const shown = await titles();

  // Precondition: the registry is split (`verify.ts` checks its files), and the filter leaves more than a page.
  check(total > 200, `${registry}: ${String(total)} posts, too few to split its index`);
  check(
    shown.length > 0 && shown.length === (await page.locator('[data-slot="listing-cards"] > li').count()),
    `${registry}?tags=lute&sort=title-asc: a card missing from its chunks (${String(shown.length)} shown)`,
  );
  check(
    shown.every((title, index) => index === 0 || (shown[index - 1] ?? '').localeCompare(title, 'fr') <= 0),
    `${registry}?tags=lute&sort=title-asc: not in title order (${JSON.stringify(shown)})`,
  );
  check(
    chunks.length > 0 && chunks.length < Math.ceil(total / 24),
    `${registry}: ${String(chunks.length)} chunks loaded for one view, not some of them`,
  );
  await page.locator('[data-slot="pagination-next"]').first().click();
  await page.waitForURL(/page=2|\/page\/2/);
  // The address moves before the view: wait for page 2's first card, then for every card of it.
  await page.waitForFunction(
    (first) => {
      const items = [...document.querySelectorAll('[data-slot="listing-cards"] > li')];

      return (
        items[0]?.querySelector('[data-slot="entry-card-title"]')?.textContent !== first &&
        items.every((item) => item.querySelector('[data-slot="entry-card-title"]') !== null)
      );
    },
    shown[0],
    { timeout: 30_000 },
  );
  check(
    (await titles()).every((title) => !shown.includes(title)),
    `${registry}?tags=lute&sort=title-asc: page 2 shows page 1's cards`,
  );
  await page.close();
});

// The next three pages loaded ahead once a listing shows, before any click: their payloads, through Next's router.
scenario('Listings', 'Page prefetch', async (browser) => {
  const ahead = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const asked: string[] = [];

  ahead.on('request', (request) => {
    if (request.headers()['rsc'] !== undefined) asked.push(new URL(request.url()).pathname);
  });
  await ahead.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });
  check(
    [2, 3, 4].every((page) => asked.includes(`${LISTING}/page/${String(page)}`)),
    `${LISTING}: its next three pages not loaded ahead (${JSON.stringify(asked)})`,
  );
  await ahead.close();
});

// A listing's batch loaded on idle: its pages shown here, without the server, the address moving to /page/N, the
// cards those of the prerendered page, the switcher following; Back brings the page before back.
scenario('Listings', 'Listing batch navigation and Back', async (browser) => {
  const paging = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const asked: string[] = [];

  const cardsOn = (html: string): string[] =>
    [...html.slice(html.indexOf('data-slot="listing-cards"')).matchAll(/data-key="([^"]+)"/g)]
      .map((match) => match[1] ?? '')
      .slice(0, 3);

  const shown = (): Promise<string[]> =>
    paging.evaluate(() =>
      [...(document.querySelector('[data-slot="listing-cards"]')?.querySelectorAll('[data-key]') ?? [])]
        .slice(0, 3)
        .map((card) => card.getAttribute('data-key') ?? ''),
    );

  paging.on('request', (request) => {
    const path = new URL(request.url()).pathname;

    if (request.headers()['rsc'] !== undefined || path.includes('/pages/')) asked.push(path);
  });

  const batch = paging.waitForResponse(
    (response) => new URL(response.url()).pathname.includes('/listing/') && response.url().includes('/pages/'),
  );

  await paging.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });
  await batch;
  asked.length = 0;
  await paging.locator('[data-slot="pagination-next"]').first().click();
  await paging.waitForURL(`**${LISTING}/page/2`);
  await paging
    .waitForFunction(
      (first) => document.querySelector('[data-slot="listing-cards"] [data-key]')?.getAttribute('data-key') !== first,
      (await shown())[0] ?? '',
    )
    .catch(() => undefined);
  const expected = cardsOn(htmlOf(`${LISTING}/page/2`) ?? '');

  check(expected.length > 0, `${LISTING}/page/2: no card prerendered`);

  // A social network adds its own parameter to a shared link: the page stays the one the link names.
  const shared = await browser.newPage();

  await shared.goto(`${base}${LISTING}/page/2?fbclid=a`, { waitUntil: 'networkidle' });

  const landed = await shared
    .locator('[data-slot="listing-cards"] [data-key]')
    .evaluateAll((cards) => cards.slice(0, 3).map((card) => card.getAttribute('data-key') ?? ''));

  check(landed.join() === expected.join(), `${LISTING}/page/2?fbclid=a: ${landed.join()}, not ${expected.join()}`);
  check(shared.url().includes('/page/2'), `${LISTING}/page/2?fbclid=a: its address became ${shared.url()}`);
  await shared.close();
  check(
    JSON.stringify(await shown()) === JSON.stringify(expected),
    `${LISTING}: page 2 shown from its batch is not the prerendered page 2 (${JSON.stringify(await shown())} ≠ ${JSON.stringify(expected)})`,
  );
  check(
    !asked.some((path) => path.endsWith(`${LISTING}/page/2`)),
    `${LISTING}: page 2 asked of the server, its batch at hand (${JSON.stringify(asked)})`,
  );
  // The switcher's links, its menu open: English has page 2 too.
  await paging.locator('[data-slot="locale-switcher"]').first().click();
  const english = (await paging.locator('a[hreflang="en"]').first().getAttribute('href')) ?? '';

  await paging.keyboard.press('Escape');
  check(english === `/en${LISTING}/page/2`, `${LISTING}/page/2: the switcher leads to ${english}, not English page 2`);
  await paging.goBack();
  await paging.waitForURL(`**${LISTING}`);
  await until(paging, async () => JSON.stringify(await shown()) === JSON.stringify(cardsOn(htmlOf(LISTING) ?? '')));
  check(
    JSON.stringify(await shown()) === JSON.stringify(cardsOn(htmlOf(LISTING) ?? '')),
    `${LISTING}: Back did not bring page 1's cards back`,
  );
  await paging.close();
});

// A category's batch: its next page of subcategories shown here, without the server, as the prerendered page 2.
scenario('Listings', 'Category batch navigation', async (browser) => {
  const category = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const asked: string[] = [];

  const headings = (html: string): string[] =>
    [...html.matchAll(/data-slot="folder-section".*?<h2[^>]*>(?:<a[^>]*>)?([^<]*)</gs)].map((match) => match[1] ?? '');

  const shown = (): Promise<string[]> =>
    category.evaluate(() =>
      [...document.querySelectorAll('[data-slot="folder-section"] h2')].map((heading) => heading.textContent),
    );

  category.on('request', (request) => {
    const path = new URL(request.url()).pathname;

    if (request.headers()['rsc'] !== undefined || path.includes('/pages/')) asked.push(path);
  });
  const batch = category.waitForResponse((response) => response.url().includes('/listing/maquis/pages/1'));

  await category.goto(`${base}/blog/maquis`, { waitUntil: 'networkidle' });
  await batch;
  await category.keyboard.press('Shift');

  const subcategoryFocus = await category
    .locator('[data-slot="folder-section"] h2 a')
    .first()
    .evaluate((link) => {
      link.focus();
      const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(link);

      return (
        link.matches(':focus-visible') && outlineStyle === 'solid' && outlineWidth === '2px' && outlineOffset === '2px'
      );
    });

  check(subcategoryFocus, '/blog/maquis: subcategory heading link lacks the design system focus outline');
  asked.length = 0;
  const before = JSON.stringify(await shown());

  await category.locator('[data-slot="pagination-next"]').first().click();
  await category.waitForURL('**/blog/maquis/page/2');
  await category
    .waitForFunction(
      (was) =>
        JSON.stringify([...document.querySelectorAll('[data-slot="folder-section"] h2')].map((h) => h.textContent)) !==
        was,
      before,
    )
    .catch(() => undefined);
  const expected = headings(htmlOf('/blog/maquis/page/2') ?? '');

  check(expected.length > 0, '/blog/maquis/page/2: no section prerendered');
  check(
    JSON.stringify(await shown()) === JSON.stringify(expected),
    `/blog/maquis: page 2 shown from its batch is not the prerendered page 2 (${JSON.stringify(await shown())} ≠ ${JSON.stringify(expected)})`,
  );
  check(
    !asked.some((path) => path.endsWith('/blog/maquis/page/2')),
    `/blog/maquis: page 2 asked of the server, its batch at hand (${JSON.stringify(asked)})`,
  );
  await category.close();
});

// A listing reached from its category shows at once: its code loaded while the category was idle, never awaited
// with an empty <main> (each script made slow, as the deployed site is).
scenario('Listings', 'Prefetched navigation from a category', async (browser) => {
  const arrival = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await arrival.route('**/_next/static/**/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  // The requests under way, and the paths Next's router prefetched.
  const pending = new Set<unknown>();
  const prefetched: string[] = [];

  arrival.on('request', (request) => pending.add(request));
  arrival.on('requestfailed', (request) => pending.delete(request));
  arrival.on('requestfinished', (request) => {
    pending.delete(request);

    if (request.headers()['next-router-prefetch'] !== undefined) prefetched.push(new URL(request.url()).pathname);
  });
  await arrival.goto(`${base}/blog/maquis`, { waitUntil: 'networkidle' });
  const link = arrival.locator('a[data-slot="folder-more"]').first();
  const target = (await link.getAttribute('href')) ?? '';

  // Idle: the listing prefetched, and every script it asked for arrived.
  await until(arrival, () => prefetched.some((path) => path.startsWith(target)) && pending.size === 0);

  // Every frame from the click: the address, and whether the main shows anything.
  await arrival.evaluate(() => {
    const frames: [string, boolean][] = [];
    const start = performance.now();

    const sample = (): void => {
      frames.push([location.pathname, (document.querySelector('main')?.textContent ?? '').trim() !== '']);

      if (performance.now() - start < 2000) requestAnimationFrame(sample);
      else Reflect.set(window, '__framesDone', true);
    };

    Reflect.set(window, '__frames', frames);
    requestAnimationFrame(sample);
  });
  await link.click();
  await arrival.waitForURL(`**${target}`);
  await arrival.waitForFunction(() => Reflect.get(window, '__framesDone') === true);
  const frames: unknown = await arrival.evaluate(() => Reflect.get(window, '__frames'));
  const shown = Array.isArray(frames) ? frames.filter((frame) => Array.isArray(frame) && frame[0] === target) : [];

  check(target !== '' && shown.length > 0, `/blog/maquis: no frame sampled on ${target}`);
  check(
    shown.every((frame) => Array.isArray(frame) && frame[1] === true),
    `${target}: its main empty a moment, reached from its category`,
  );
  await arrival.close();
});

// The navbar on one line at any width: whole while its links fit (a desktop), compact once they do not (a phone),
// measured, never two lines.
scenario('Navigation', 'Responsive navbar fits one line', async (browser) => {
  for (const [width, compact] of [
    [1280, false],
    [800, undefined],
    [390, true],
  ] as const) {
    const bar = await browser.newPage({ viewport: { width, height: 800 } });

    await bar.goto(`${base}/docs`, { waitUntil: 'networkidle' });

    const state = await bar.evaluate(() => {
      const navbar = document.querySelector('[data-slot="navbar"]');
      const toggle = document.querySelector('[data-slot="navbar-toggle"]');

      const tops = [...document.querySelectorAll('[data-slot="navbar"] > *')]
        .filter((part) => getComputedStyle(part).display !== 'none')
        .map((part) => Math.round(part.getBoundingClientRect().top + part.getBoundingClientRect().height / 2));

      return {
        compact: navbar?.hasAttribute('data-compact') ?? false,
        toggle: toggle !== null && getComputedStyle(toggle).display !== 'none',
        oneLine: tops.length > 0 && Math.max(...tops) - Math.min(...tops) <= 2,
      };
    });

    check(
      state.oneLine && state.toggle === state.compact && (compact === undefined || state.compact === compact),
      `/docs at ${String(width)}px: the navbar not on one line, or not as compact as expected (${JSON.stringify(state)})`,
    );
    await bar.close();
  }
});

// Tab reaches what a reader acts on: from a snippet's tabs straight to its copy button, a snippet or a table that
// fits taking no stop; one that overflows (a table on a phone) takes one, to scroll it with the keyboard.
scenario('Accessibility', 'Keyboard stops in code and tables', async (browser) => {
  const keyboard = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await keyboard.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });
  await keyboard.locator('[data-slot="code-tabs-trigger"][data-state="active"]').first().focus();
  await keyboard.keyboard.press('Tab');
  check(
    (await keyboard.evaluate(() => document.activeElement?.getAttribute('data-slot'))) === 'code-block-copy',
    '/docs/installation: Tab from the tabs does not reach the copy button',
  );
  await keyboard.goto(`${base}/docs/configuration`, { waitUntil: 'networkidle' });

  // Overflowing as the region measures it: either way, `overflow-x: auto` scrolling the other axis too.
  const regions = (): Promise<{ overflows: boolean; stop: string | null; size: string }[]> =>
    keyboard.evaluate(() =>
      [...document.querySelectorAll('[data-slot="mdx-table"], [data-slot="code-block-pre"]')].map((region) => ({
        overflows: region.scrollWidth > region.clientWidth + 1 || region.scrollHeight > region.clientHeight + 1,
        stop: region.getAttribute('tabindex'),
        size: `${String(region.scrollWidth)}×${String(region.scrollHeight)} in ${String(region.clientWidth)}×${String(region.clientHeight)}`,
      })),
    );

  const wrong = async (): Promise<string[]> =>
    (await regions())
      .filter(({ overflows, stop }) => (overflows ? stop !== '0' : stop !== null))
      .map(({ stop, size }) => `${size}, tabindex ${String(stop)}`);

  const consistent = async (): Promise<boolean> => (await wrong()).length === 0;

  check(
    await until(keyboard, consistent),
    `/docs/configuration: a region takes a Tab stop without overflowing, or lacks one overflowing (${(await wrong()).join('; ')})`,
  );
  await keyboard.setViewportSize({ width: 390, height: 844 });
  check(
    await until(keyboard, async () => (await regions()).some(({ overflows }) => overflows)),
    '/docs/configuration: nothing overflows on a phone',
  );
  check(
    await until(keyboard, consistent),
    `/docs/configuration on a phone: an overflowing region without its Tab stop (${(await wrong()).join('; ')})`,
  );
  await keyboard.close();
});

// A filter chosen before the index arrives is applied once it is here, never lost.
scenario('Listings', 'Facet controls', async (browser) => {
  const early = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await early.route('**/listing/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  await early.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });
  // The facets behind the gear: its panel first, then the tags' list.
  await early.getByRole('button', { name: /^Filtres et tri/ }).click();
  await early.getByRole('button', { name: /^Tags/ }).click();
  await early.getByRole('option').first().click();
  await early.waitForURL(/tags=/, { timeout: 5000 }).catch(() => undefined);
  check(new URL(early.url()).searchParams.has('tags'), `${LISTING}: a filter chosen before the index was lost`);
  await early.close();
});

// The compact pagination reaches a prerendered page.
scenario('Listings', 'Compact pagination links', async (_browser, open) => {
  const select = await open(LISTING);

  await select.getByRole('combobox', { name: 'Aller à la page' }).click();
  await select.getByRole('option', { name: 'Page 4', exact: true }).click();
  await select.waitForURL('**/page/4', { timeout: 5000 }).catch(() => undefined);
  check(new URL(select.url()).pathname === `${LISTING}/page/4`, `${LISTING}: the page select did not reach page 4`);
  await select.close();
});

// Right to left (both locales of the example read left to right: the page's direction forced): the layout
// mirrors, its table of contents on the right, the navbar's extras before its menu, and code still reads left to
// right; nothing overflows sideways.
scenario('Accessibility', 'Right-to-left layout', async (browser) => {
  const mirrored = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await mirrored.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });
  await mirrored.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });

  const layout = await mirrored.evaluate(() => {
    const box = (slot: string): DOMRect | undefined =>
      document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();

    const code = document.querySelector('[data-slot="code-block"]');

    return {
      tocOnTheRight: (box('toc')?.left ?? 0) > window.innerWidth / 2,
      extrasFirst: (box('navbar-extras')?.right ?? Infinity) <= (box('navbar-menu')?.left ?? -Infinity),
      codeLeftToRight: code !== null && getComputedStyle(code).direction === 'ltr',
      noSideScroll: document.documentElement.scrollWidth <= window.innerWidth,
    };
  });

  for (const [property, holds] of Object.entries(layout))
    check(holds, `/docs/installation right to left: ${property} does not hold`);

  await mirrored.close();
});

// A content image's zoom preloads its enlarged image as the mouse comes over it: the dialog opens on a loaded
// image, its entrance seen, and no second fetch.
scenario('Images', 'Zoom image preloads on hover', async (_browser, open) => {
  const zoomPage = await open('/blog/maquis/chestnut-grove/tree-of-thousand-git-branches');
  const fetched: string[] = [];

  zoomPage.on('request', (request) => {
    if (request.url().includes('/_next/image')) fetched.push(request.url());
  });
  await zoomPage.locator('[data-slot="image-zoom-trigger"]').first().hover();
  // As a visitor does, hovering a moment before clicking: until the preloaded image has loaded.
  await zoomPage
    .locator('[data-slot="image-zoom-preload"]')
    .first()
    .evaluate(
      (preload) =>
        new Promise<void>((resolve) => {
          if (preload instanceof HTMLImageElement && preload.complete) resolve();
          else
            preload.addEventListener('load', () => {
              resolve();
            });
        }),
    );
  const preloaded = fetched.length;

  await zoomPage.locator('[data-slot="image-zoom-trigger"]').first().click();

  const complete = await zoomPage.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        requestAnimationFrame(() => {
          const full = document.querySelector('[data-slot="image-zoom-full"]');

          resolve(full instanceof HTMLImageElement && full.complete && full.naturalWidth > 0);
        });
      }),
  );

  check(preloaded > 0, 'a zoomable image: nothing preloaded as the mouse came over it');
  check(
    complete && fetched.length === preloaded,
    `a zoomable image: its dialog opened on an image still loading (${String(complete)}, ${fetched
      .slice(preloaded)
      .map((url) => url.slice(-50))
      .join(' ')})`,
  );
  await zoomPage.close();
});

// A window left open by the browser's Back never waits for the reader: the page left for is free to scroll, and the
// page comes back with it closed, whether Next unmounted it or kept it hidden (Cache Components).
scenario('Images', 'Zoom left open, Back and Forward', async (_browser, open) => {
  const article = '/blog/maquis/chestnut-grove/tree-of-thousand-git-branches';
  const page = await open('/blog/maquis/chestnut-grove');
  const overlay = page.locator('[data-slot="image-zoom-overlay"]').filter({ visible: true });

  await page
    .locator(`a[href="${article}"]`)
    .first()
    .evaluate((link) => (link as HTMLElement).click());
  await page.waitForURL(`${base}${article}`);
  await page.waitForLoadState('networkidle');
  await page.locator('[data-slot="image-zoom-trigger"]').filter({ visible: true }).first().click();
  await overlay.waitFor();
  await page.goBack();
  await page.waitForURL(`${base}/blog/maquis/chestnut-grove`);
  await page.waitForLoadState('networkidle');
  check((await overlay.count()) === 0, `${article}: its enlarged image covers the page Back returns to`);
  check(
    await page.evaluate(() => getComputedStyle(document.body).pointerEvents !== 'none'),
    `${article}: its enlarged image, left open, still takes the pointer on the page Back returns to`,
  );
  await page.goForward();
  await page.waitForURL(`${base}${article}`);
  await page.waitForLoadState('networkidle');
  check((await overlay.count()) === 0, `${article}: its enlarged image is open again as the page comes back`);
  await page.close();
});

// The appearance picker: framed as the search dialog in every layout (its veil, its place, its width, its close
// button), changes with the page inside the same transition, stays open on a click while that transition plays
// (the transition's layer takes the pointer), and closes on Escape.
scenario('Appearance', 'Picker transitions and keyboard dismissal', async (_browser, open) => {
  const picker = await open('/docs');

  const frame = (dialog: string, veil: string, close: string) =>
    picker.evaluate(
      ([box, under, button]) => {
        const content = document.querySelector(box);
        const overlay = document.querySelector(under);
        const cross = document.querySelector(button);

        if (content === null || overlay === null || cross === null) return 'missing';

        const own = getComputedStyle(content);
        const rect = content.getBoundingClientRect();
        const x = cross.getBoundingClientRect();

        return JSON.stringify({
          width: Math.round(rect.width),
          radius: own.borderRadius,
          shadow: own.boxShadow,
          veil: [getComputedStyle(overlay).backgroundColor, getComputedStyle(overlay).backdropFilter],
          close: [Math.round(x.right - rect.right), Math.round(x.top - rect.top), Math.round(x.width)],
          animated: content.getAnimations().length,
        });
      },
      [dialog, veil, close] as const,
    );

  for (const look of ['maquis', 'scandola'] as const) {
    if (look !== 'maquis') await pick(picker, look);

    await picker.getByRole('button', { name: 'Rechercher' }).click();

    const search = await frame(
      '[data-slot="search-dialog-content"]',
      '[data-slot="search-dialog-overlay"]',
      '[data-slot="search-dialog-close"]',
    );

    await picker.keyboard.press('Escape');
    await picker.locator('header [data-slot="appearance-trigger"]').click();

    const appearance = await frame(
      '[data-slot="appearance-dialog"]',
      '[data-slot="appearance-overlay"]',
      '[data-slot="appearance-close"]',
    );

    check(
      search !== 'missing' && appearance === search,
      `${look}: the appearance dialog framed unlike the search dialog (${appearance} vs ${search})`,
    );
    check(search.includes('blur('), `${look}: no blur behind the dialogs (${search})`);

    // Centered on the screen, both ways (the search dialog stays near the top, growing with its results).
    const offset = await picker.evaluate(() => {
      const box = document.querySelector('[data-slot="appearance-dialog"]')?.getBoundingClientRect();

      return box === undefined
        ? 'missing'
        : [
            Math.round(box.left + box.width / 2 - innerWidth / 2),
            Math.round(box.top + box.height / 2 - innerHeight / 2),
          ];
    });

    check(
      Array.isArray(offset) && offset.every((delta) => Math.abs(delta) <= 1),
      `${look}: the appearance dialog not centered (${JSON.stringify(offset)})`,
    );
    await picker.keyboard.press('Escape');
    await picker.waitForFunction(() => document.querySelector('[data-slot="appearance-dialog"]') === null);
  }

  await pick(picker, 'maquis');
  await picker.locator('header [data-slot="appearance-trigger"]').click();

  for (const [group, value, way] of [
    ['layout', 'scandola', 'data-site-theme-switch'],
    // A palette alone: its soft fade, never the layout's blur.
    ['palette', 'calanque', 'data-site-palette-switch'],
    ['brightness', 'dark', 'data-theme-switch'],
  ] as const) {
    await picker
      .locator(
        `[data-slot="appearance-group"][data-group="${group}"] [data-slot="appearance-option"][value="${value}"]`,
      )
      .click();
    await picker.waitForFunction((name) => document.documentElement.hasAttribute(name), way);

    // Inside the page's transition, never captured on its own.
    const captured = await picker.evaluate(
      () =>
        getComputedStyle(document.querySelector('[data-slot="appearance-dialog"]') ?? document.body).viewTransitionName,
    );

    check(captured === 'none', `the appearance dialog left out of the page's transition (${captured})`);

    // Raw clicks at the title's place: a locator would wait for the transition's layer to stop taking the pointer,
    // defeating this check (and sometimes waiting forever) instead of clicking through it as a reader does.
    const title = await picker.locator('[data-slot="appearance-title"]').boundingBox();

    for (let click = 0; click < 6; click += 1)
      await picker.mouse.click((title?.x ?? 0) + (title?.width ?? 0) / 2, (title?.y ?? 0) + (title?.height ?? 0) / 2);

    check(
      (await picker.evaluate(() => String(getSelection()))) === '',
      `the page's text selected by clicks while it changed (${way})`,
    );
    check(
      (await picker.evaluate(() => getComputedStyle(document.documentElement).userSelect)) === 'none',
      `the page selectable while the appearance dialog is open (${way})`,
    );
    await picker.waitForFunction((name) => !document.documentElement.hasAttribute(name), way);
    check(
      (await picker.locator('[data-slot="appearance-dialog"]').count()) === 1,
      `the appearance dialog closed by a click on it while the page changed (${way})`,
    );
  }

  // Palettes tried in a row with the mouse, as with the keyboard: a click during a palette's fade picks the next.
  // A raw click at the option's place: Playwright's own `click` waits until the option receives events, after the
  // fade, and would hide a click lost to it.
  const palette = (value: string) =>
    picker.locator(
      `[data-slot="appearance-group"][data-group="palette"] [data-slot="appearance-option"][value="${value}"]`,
    );

  const next = await palette('maquis').boundingBox();

  await palette('scandola').click();
  await picker.waitForFunction(() => document.documentElement.hasAttribute('data-site-palette-switch'));
  await picker.mouse.click((next?.x ?? 0) + (next?.width ?? 0) / 2, (next?.y ?? 0) + (next?.height ?? 0) / 2);
  check(
    await picker.evaluate(() => document.documentElement.hasAttribute('data-site-palette-switch')),
    'the palette fade over before the click meant to land during it',
  );
  await picker
    .waitForFunction(() => document.documentElement.dataset['sitePalette'] === 'maquis')
    .catch(() => undefined);
  check(
    (await picker.evaluate(() => document.documentElement.dataset['sitePalette'])) === 'maquis',
    `a click on a palette during another palette's fade lost (${await picker.evaluate(
      () => document.documentElement.dataset['sitePalette'],
    )})`,
  );

  await picker.keyboard.press('Escape');
  await picker.waitForFunction(() => document.querySelector('[data-slot="appearance-dialog"]') === null);
  await picker.close();
});

// The appearance dialog readable with every layout and palette, light and dark: axe on the open dialog (WCAG AA,
// its contrast included), its options' names, figures and pressed ring as a reader meets them.
scenario('Accessibility', 'Appearance picker passes axe', async (browser) => {
  const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
  const failed: string[] = [];

  for (const layout of ['maquis', 'scandola'] as const)
    for (const palette of ['maquis', 'calanque', 'scandola'] as const)
      for (const scheme of ['light', 'dark'] as const) {
        // The policy bypassed for axe's injected script: the policy has its own check, on the pages as served.
        const page = await browser.newPage({
          viewport: { width: 1280, height: 900 },
          colorScheme: scheme,
          bypassCSP: true,
        });

        await page.addInitScript(
          ([theme, colors]) => {
            localStorage.setItem('figatellultimate-site-theme', theme);
            localStorage.setItem('figatellultimate-site-palette', colors);
          },
          [layout, palette] as const,
        );
        await page.goto(`${base}/docs`, { waitUntil: 'networkidle' });
        await page.locator('header [data-slot="appearance-trigger"]').click();
        await page.locator('[data-slot="appearance-dialog"]').waitFor();
        await page.addScriptTag({ path: axePath });

        const violations = await page.evaluate(async () => {
          const results = await window.axe.run(
            { include: [['[data-slot="appearance-dialog"]']] },
            { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
          );

          return results.violations.map(
            (rule) =>
              `${rule.id} (${rule.nodes
                .map((node) => node.target.join(' '))
                .slice(0, 2)
                .join(' | ')})`,
          );
        });

        if (violations.length > 0) failed.push(`${layout} + ${palette} ${scheme}: ${violations.join('; ')}`);

        await page.close();
      }

  check(failed.length === 0, `the appearance dialog fails axe: ${failed.join(' / ')}`);
});

// The content security policy blocks nothing the site uses: no violation on every kind of page, in every look, the
// search run too (its WebAssembly), its appearance's lazy stylesheets loaded. A violation that breaks nothing seen
// would otherwise go unnoticed.
scenario('Headers', 'Content security policy in the browser', async (browser) => {
  const violations: string[] = [];

  for (const look of ['maquis', 'calanque', 'scandola'] as const) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    await page.addInitScript(
      ([layout, palette]) => {
        localStorage.setItem('figatellultimate-site-theme', layout);
        localStorage.setItem('figatellultimate-site-palette', palette);
        document.addEventListener('securitypolicyviolation', (event) => {
          const seen: unknown = Reflect.get(window, '__violations');
          const list: string[] = Array.isArray(seen) ? seen : [];

          list.push(`${event.effectiveDirective} ${event.blockedURI}`);
          Reflect.set(window, '__violations', list);
        });
      },
      [LOOKS[look].layout, LOOKS[look].palette] as const,
    );

    for (const url of [
      '/',
      '/docs/tailwind',
      LISTING,
      '/blog/academy/typescript/diploma-of-banned-any',
      '/no-such-page',
    ]) {
      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

      if (url === '/') {
        await page.locator('header [data-slot="search-dialog-trigger"]').click();
        await page.locator('[data-slot="search-box-input"]').fill('registre');
        await page.locator('[data-slot="search-box-result"]').first().waitFor();
      }

      const found = await page.evaluate(() => {
        const seen: unknown = Reflect.get(window, '__violations');

        return Array.isArray(seen) ? seen.map(String) : [];
      });

      for (const violation of found) violations.push(`${look} ${url}: ${violation}`);
    }

    await page.close();
  }

  check(violations.length === 0, `the content security policy blocked ${violations.join('; ')}`);
});

// Every kind of page on a phone, upright at 320px and lying in landscape (a small one and a large one), with every
// look: never scrolling sideways, nothing out of the screen,
// the navbar on one line (its search a magnifier, its locale a code), every target a finger aims at at least 24px
// wide and tall (WCAG 2.5.8; a link inside a sentence aside); the table of contents' handle under the navbar, over
// the page without changing its margins.
scenario('Accessibility', 'Mobile viewport and minimum touch targets', async (browser) => {
  const problems: string[] = [];

  const urls = [
    '/',
    '/docs',
    '/docs/installation',
    '/blog',
    '/blog/empire',
    LISTING,
    '/blog/academy/typescript/diploma-of-banned-any',
    AUTHOR_LISTING,
    '/archive',
    '/series/type-discipline',
    '/no-such-page',
  ];

  for (const [width, height] of [
    [320, 700],
    [667, 375],
    [852, 393],
  ] as const)
    for (const look of ['maquis', 'calanque', 'scandola'] as const) {
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch: true,
        isMobile: true,
      });

      const page = await context.newPage();

      await page.addInitScript(
        ([layout, palette]) => {
          localStorage.setItem('figatellultimate-site-theme', layout);
          localStorage.setItem('figatellultimate-site-palette', palette);
        },
        [LOOKS[look].layout, LOOKS[look].palette] as const,
      );

      for (const url of urls) {
        await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

        const found = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const issues: string[] = [];

          // Inside a box scrolling or clipping sideways (a code block, a table): its own business.
          const contained = (element: Element): boolean => {
            for (
              let parent = element.parentElement;
              parent !== null && parent !== document.body;
              parent = parent.parentElement
            )
              if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowX)) return true;

            return false;
          };

          if (document.documentElement.scrollWidth > width + 1) issues.push('scrolls sideways');

          for (const element of document.querySelectorAll('body *')) {
            const box = element.getBoundingClientRect();
            const style = getComputedStyle(element);

            if (box.width === 0 || style.visibility === 'hidden' || style.position === 'fixed') continue;

            if (
              (box.right > width + 1 || box.left < -1) &&
              !contained(element) &&
              element.closest('[aria-hidden="true"]') === null
            )
              issues.push(
                `${element.closest('[data-slot]')?.getAttribute('data-slot') ?? element.tagName} out of the screen`,
              );
          }

          for (const target of document.querySelectorAll('a[href], button, summary, input, select')) {
            const box = target.getBoundingClientRect();
            const style = getComputedStyle(target);

            if (
              box.width === 0 ||
              style.clipPath === 'inset(50%)' ||
              target.closest('[aria-hidden="true"], [inert]') !== null
            )
              continue;

            if (
              target.tagName === 'A' &&
              style.display === 'inline' &&
              target.closest('p, li, td, blockquote') !== null
            )
              continue;

            if (box.width < 24 || box.height < 24)
              issues.push(
                `${target.getAttribute('data-slot') ?? target.closest('[data-slot]')?.getAttribute('data-slot') ?? target.tagName} ${String(Math.round(box.width))}×${String(Math.round(box.height))}`,
              );
          }

          // The navbar on one line: its toggle and every extra on one axis, never a second row.
          // A wide enough bar shows its links instead of its toggle: the controls it shows, on one row.
          const row = ['navbar-toggle', 'search-dialog-trigger', 'locale-switcher', 'appearance-trigger'].flatMap(
            (slot) => {
              const box = document.querySelector(`header [data-slot="${slot}"]`)?.getBoundingClientRect();

              return box === undefined || box.width === 0 ? [] : [box.top + box.height / 2];
            },
          );

          if (row.length < 3) issues.push(`the navbar's controls missing (${String(row.length)})`);

          if (row.some((center) => Number.isNaN(center) || Math.abs(center - (row[0] ?? 0)) > 2))
            issues.push(`the navbar on more than one line (${row.map(Math.round).join(', ')})`);

          const handle = document.querySelector('[data-slot="toc-toggle"]')?.getBoundingClientRect();
          const navbar = document.querySelector('header > [data-slot="navbar"]')?.getBoundingClientRect();

          if (handle !== undefined && navbar !== undefined && handle.top < navbar.bottom - 0.5)
            issues.push('the handle over the navbar');

          // The handle lies over the page, the breadcrumb's and the article's margins the same on both sides.
          if (handle !== undefined)
            for (const selector of ['header > [data-slot="breadcrumb"]', '[data-layout="article"] > main']) {
              const element = document.querySelector(selector);

              if (element === null) continue;

              const box = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              const start = box.left + Number.parseFloat(style.paddingLeft);
              const end = width - (box.right - Number.parseFloat(style.paddingRight));

              if (Math.abs(start - end) > 1)
                issues.push(`${selector}'s margins uneven (${String(Math.round(start))}, ${String(Math.round(end))})`);
            }

          return [...new Set(issues)];
        });

        for (const issue of found) problems.push(`${String(width)}×${String(height)} ${look} ${url}: ${issue}`);
      }

      await context.close();
    }

  check(problems.length === 0, `on a phone: ${problems.join('; ')}`);
});

// A search result's line, too long for one line, breaks between its trail and its date, the date never leaving its
// dot at its line's start, with every look (a cover's result indented as the others).
scenario('Search', 'Date and separator wrapping', async (browser) => {
  const dots: string[] = [];

  for (const look of ['maquis', 'calanque', 'scandola'] as const)
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });

      await page.addInitScript(
        ([layout, palette]) => {
          localStorage.setItem('figatellultimate-site-theme', layout);
          localStorage.setItem('figatellultimate-site-palette', palette);
        },
        [LOOKS[look].layout, LOOKS[look].palette] as const,
      );
      await page.goto(`${base}/docs`, { waitUntil: 'networkidle' });
      await page.locator('header [data-slot="search-dialog-trigger"]').click();
      await searchEverything(page);
      await page.locator('[data-slot="search-box-input"]').fill('décret');
      await page.locator('[data-slot="search-box-result-date"]').first().waitFor();

      const shown = await page.evaluate(() =>
        [...document.querySelectorAll('[data-slot="search-box-result-line"]')].flatMap((line) => {
          const date = line.querySelector('[data-slot="search-box-result-date"]');
          const trail = line.firstElementChild?.nextElementSibling ?? line.firstElementChild;

          if (date === null || trail === null) return [];

          const box = date.getBoundingClientRect();
          const edge = line.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(line).paddingLeft);
          const dot = Number.parseFloat(getComputedStyle(date, '::before').width);

          // Wrapped (below its trail), its dot still inside the line: seen at the line's start.
          return box.top > trail.getBoundingClientRect().top + 2 && box.left + dot > edge + 0.5
            ? [date.textContent]
            : [];
        }),
      );

      for (const date of shown) dots.push(`${look} ${String(width)}px: ${date ?? ''}`);

      await page.close();
    }

  check(dots.length === 0, `a search result's date wrapped with its dot at the line's start: ${dots.join('; ')}`);
});

// The Tailwind page's block, utilities alone, follows the palette and the brightness the reader picks: its colors are
// the tokens' (the bridge, `@figatellultimate/themes/tailwind.css`), its `dark:` badge the dark's: the system's, or
// the one the reader forced against it (a light page on a dark system shows its day badge).
scenario('Appearance', 'Tailwind palette and brightness', async (browser) => {
  const unbound: string[] = [];

  for (const look of ['maquis', 'calanque', 'scandola'] as const)
    for (const [system, forced] of [
      ['light', ''],
      ['dark', ''],
      ['dark', 'light'],
      ['light', 'dark'],
    ] as const) {
      const scheme = forced === '' ? system : forced;
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: system });

      await page.addInitScript(
        ([layout, palette, brightness]) => {
          localStorage.setItem('figatellultimate-site-theme', layout);
          localStorage.setItem('figatellultimate-site-palette', palette);

          if (brightness !== '') localStorage.setItem('figatellultimate-theme', brightness);
        },
        [LOOKS[look].layout, LOOKS[look].palette, forced] as const,
      );
      await page.goto(`${base}/docs/tailwind`, { waitUntil: 'networkidle' });

      const seen = await page.evaluate(() => {
        const block = document.querySelector('[data-tailwind-demo]');

        // A token's value as the page computes a color from it.
        const token = (name: string): string => {
          const probe = document.createElement('span');

          probe.style.color = `var(${name})`;
          document.body.append(probe);
          const color = getComputedStyle(probe).color;

          probe.remove();

          return color;
        };

        const background = (selector: string): string =>
          getComputedStyle(block?.querySelector(selector) ?? block ?? document.body).backgroundColor;

        const shown = (element: Element | undefined): boolean =>
          element !== undefined && getComputedStyle(element).display !== 'none';

        const [day, night] = [...(block?.querySelectorAll('span > span') ?? [])];

        return block === null
          ? undefined
          : {
              surface: [getComputedStyle(block).backgroundColor, token('--fig-surface')],
              accent: [background('[data-tailwind-tile="accent"]'), token('--fig-accent')],
              page: [background('[data-tailwind-tile="page"]'), token('--fig-bg')],
              badge: [shown(day), shown(night)],
            };
      });

      if (seen === undefined) unbound.push(`${look} ${system}/${forced || 'system'}: no block`);
      else {
        for (const [name, [actual, expected]] of Object.entries({
          surface: seen.surface,
          accent: seen.accent,
          page: seen.page,
        }))
          if (actual !== expected)
            unbound.push(`${look} ${system}/${forced || 'system'} ${name}: ${String(actual)} ≠ ${String(expected)}`);

        if (seen.badge[0] !== (scheme === 'light') || seen.badge[1] !== (scheme === 'dark'))
          unbound.push(`${look} ${system}/${forced || 'system'}: its dark: badge ${JSON.stringify(seen.badge)}`);
      }

      await page.close();
    }

  check(unbound.length === 0, `/docs/tailwind: the utilities not bound to the tokens: ${unbound.join('; ')}`);
});

// Chromium used to update the light's CSS variables while leaving the painted gradient stationary.
scenario('Effects', 'CTA outline animation', async (browser, open) => {
  const home = await open('/');
  const button = home.locator('[data-slot="call-to-action-button"]').first();
  const face = button.locator('[data-slot="call-to-action-face"]');
  const label = face.locator('[data-slot="call-to-action-label"]');
  const badge = face.locator('[data-slot="call-to-action-badge"]');
  const bulb = button.locator('[data-slot="call-to-action-bulb"]');
  const isLit = (element: Element): boolean => getComputedStyle(element).filter !== 'none';

  // A pointer reader sees the bulb off until it hovers the button.
  await home.mouse.move(0, 0);
  check(!(await bulb.evaluate(isLit)), '/: the CTA bulb is lit without a hover on a pointer device');

  const [frame, words, circle, icon] = await Promise.all(
    [face, label, badge, bulb].map((element) => element.boundingBox()),
  );

  if (frame == null || words == null || circle == null || icon == null) {
    check(false, '/: the CTA label or badge is missing on a pointer device');
  } else {
    const labelInset = words.x - frame.x;
    const gap = circle.x - words.x - words.width;
    const badgeInset = frame.x + frame.width - circle.x - circle.width;

    check(
      Math.abs(words.y + words.height / 2 - (circle.y + circle.height / 2)) < 1 &&
        Math.abs(circle.x + circle.width / 2 - (icon.x + icon.width / 2)) < 1 &&
        Math.abs(circle.y + circle.height / 2 - (icon.y + icon.height / 2)) < 1 &&
        Math.abs(gap - 8) < 1 &&
        Math.abs(labelInset - badgeInset) < 1,
      '/: the CTA badge or label is misaligned',
    );
  }

  await home.emulateMedia({ colorScheme: 'light' });
  await button.hover();
  check(
    (await button.evaluate((link) => getComputedStyle(link).boxShadow)) === 'none',
    '/: the CTA has a halo in light mode',
  );
  check(
    await bulb.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished));

      return getComputedStyle(element).filter !== 'none';
    }),
    '/: the CTA bulb does not light up under the pointer',
  );

  const frames = await button.evaluate(async (link) => {
    const animation = link
      .getAnimations({ subtree: true })
      .find((item) => item instanceof CSSAnimation && item.animationName === 'cta-light');

    if (animation?.playState !== 'running') return [];

    animation.pause();
    await animation.ready;

    return [0, 1000].map((time) => {
      animation.currentTime = time;

      return getComputedStyle(link, '::before').transform;
    });
  });

  check(frames.length === 2 && frames[0] !== frames[1], '/: the CTA light stays still under the pointer');

  await home.emulateMedia({ reducedMotion: 'reduce' });
  check(
    (await button.evaluate((link) => link.getAnimations({ subtree: true }).length)) === 0,
    '/: the CTA light moves for a reader who asks for less motion',
  );
  await home.close();

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  await phone.goto(`${base}/en`, { waitUntil: 'networkidle' });

  const mobileButton = phone.locator('[data-slot="call-to-action-button"]').first();

  const [mobileFrame, mobileLabel] = await Promise.all(
    ['call-to-action-face', 'call-to-action-label'].map((slot) =>
      mobileButton.locator(`[data-slot="${slot}"]`).boundingBox(),
    ),
  );

  check(
    !(await mobileButton.locator('[data-slot="call-to-action-badge"]').isVisible()) &&
      mobileFrame != null &&
      mobileLabel != null &&
      Math.abs(mobileFrame.x + mobileFrame.width / 2 - (mobileLabel.x + mobileLabel.width / 2)) < 1,
    'mobile /en: the CTA badge is visible or the label is not centered',
  );
  check(
    (await phone.locator('canvas[data-slot="confetti"]').count()) === 0 &&
      (await phone.locator('[data-slot="sunburst"]').count()) === 0,
    'mobile /en: confetti or its sunburst loads on a touch screen',
  );
  await phone.close();
});

// Confetti loads on the first hover and overlaps bursts in both themes. Only dark renders the sunburst, clipped to the
// viewport without scrollable overflow, covering every corner under the big Corsicamons, then fading at full size.
scenario('Effects', 'Lazy confetti and dark-mode sunburst', async (_browser, open) => {
  const home = await open('/');
  const button = home.locator('[data-slot="call-to-action-button"]').first();

  const dimensions = await home.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
  }));

  const overflowUnchanged = (): Promise<boolean> =>
    home.evaluate(
      (before) =>
        document.documentElement.scrollWidth === before.width &&
        document.documentElement.scrollHeight === before.height,
      dimensions,
    );

  check((await home.locator('canvas[data-slot="confetti"]').count()) === 0, '/: confetti loads before the first hover');
  await home.emulateMedia({ colorScheme: 'light' });
  await button.hover();
  const canvas = home.locator('canvas[data-slot="confetti"]');

  await canvas.waitFor();
  check((await home.locator('[data-slot="sunburst"]').count()) === 0, '/: the sunburst renders in the light theme');
  check(await overflowUnchanged(), '/: confetti changes the page’s scrollable overflow');

  await home.mouse.move(0, 0);
  await home.emulateMedia({ colorScheme: 'dark' });
  await button.hover();
  await home.locator('[data-slot="sunburst"][data-active]').waitFor();

  const centers = await home.evaluate(() => {
    const center = (selector: string): { readonly x: number; readonly y: number } => {
      const box = document.querySelector(selector)?.getBoundingClientRect();

      return { x: (box?.x ?? 0) + (box?.width ?? 0) / 2, y: (box?.y ?? 0) + (box?.height ?? 0) / 2 };
    };

    return {
      button: center('[data-slot="call-to-action-button"]'),
      rays: center('[data-slot="sunburst"]'),
      canvas: center('canvas[data-slot="confetti"]'),
    };
  });

  for (const key of ['rays', 'canvas'] as const)
    check(
      Math.abs(centers.button.x - centers[key].x) <= 1 && Math.abs(centers.button.y - centers[key].y) <= 1,
      `/: the ${key} is not centered on the CTA (${JSON.stringify(centers)})`,
    );

  await home.waitForFunction(() => {
    const box = document.querySelector('[data-slot="sunburst"]')?.getBoundingClientRect();

    if (box === undefined) return false;

    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = box.width / 2;

    return (
      [
        [0, 0],
        [window.innerWidth, 0],
        [0, window.innerHeight],
        [window.innerWidth, window.innerHeight],
      ] as const
    ).every(([cornerX, cornerY]) => Math.hypot(cornerX - x, cornerY - y) < radius);
  });
  check(await overflowUnchanged(), '/: the sunburst changes the page’s scrollable overflow');
  check(
    await home.evaluate(() => {
      const mascot = document.querySelector('[data-corsicamon="big"]');
      const rays = document.querySelector('[data-slot="sunburst"]');

      return (
        mascot !== null &&
        rays !== null &&
        Number(getComputedStyle(mascot).zIndex) > Number(getComputedStyle(rays).zIndex)
      );
    }),
    '/: a big Corsicamon is not above the sunburst',
  );
  check(
    await home.evaluate(() => {
      const viewport = document.querySelector('[data-slot="sunburst-viewport"]');

      return (
        viewport !== null &&
        Number(getComputedStyle(viewport).zIndex) < 0 &&
        getComputedStyle(document.body).isolation === 'isolate'
      );
    }),
    '/: the sunburst is not behind the page’s text',
  );
  await home.mouse.move(0, 0);
  check(
    await home.locator('[data-slot="sunburst"]').evaluate((element) => element.hasAttribute('data-active')),
    '/: the sunburst disappears immediately on mouse leave instead of fading at full size',
  );

  const opacity = (): Promise<number> =>
    home.locator('[data-slot="sunburst"]').evaluate((element) => Number.parseFloat(element.style.opacity));

  const full = await opacity();

  // A quarter faded: room left both to see it rise again below its full opacity, and before it is gone.
  await until(home, async () => (await opacity()) < full * 0.75);
  const fading = await opacity();

  await button.hover();
  await home.waitForFunction(
    ([before, most]) => {
      const opacity = Number.parseFloat(
        document.querySelector<HTMLElement>('[data-slot="sunburst"]')?.style.opacity ?? '0',
      );

      return opacity > before && opacity < most;
    },
    [fading, full] as const,
  );
  await home.mouse.move(0, 0);

  for (let index = 0; index < 3; index += 1) {
    await button.hover();
    await home.mouse.move(0, 0);
  }

  await home.waitForFunction(() => {
    const element = document.querySelector<HTMLCanvasElement>('canvas[data-slot="confetti"]');
    const context = element?.getContext('2d');

    if (element == null || context == null) return true;

    const pixels = context.getImageData(0, 0, element.width, element.height).data;

    for (let index = 3; index < pixels.length; index += 4) if (pixels[index] !== 0) return false;

    return true;
  });
  check(
    await home.locator('[data-slot="sunburst"]').evaluate((element) => getComputedStyle(element).display === 'none'),
    '/: the sunburst stays visible after the CTA hover',
  );
  await home.emulateMedia({ colorScheme: 'light' });
  await home.locator('[data-slot="sunburst"]').waitFor({ state: 'detached' });
  await home.close();
});

// Changing layout in either direction resizes the canvas instead of stretching its old bitmap. The fixed viewport
// keeps both effects from leaving horizontal overflow, even after the particles and rays have disappeared.
scenario('Effects', 'Confetti fits both layouts', async (_browser, open) => {
  for (const first of ['maquis', 'scandola'] as const) {
    const home = await open('/');
    const button = home.locator('[data-slot="call-to-action-button"]').first();
    const other = first === 'maquis' ? 'scandola' : 'maquis';

    await home.emulateMedia({ colorScheme: 'dark' });
    await pick(home, first);
    await button.hover();
    await home.locator('canvas[data-slot="confetti"]').waitFor();

    for (const look of [first, other, first] as const) {
      await pick(home, look);
      await button.hover();
      await home.locator('[data-slot="sunburst"][data-active]').waitFor();
      await home.waitForFunction(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-slot="confetti"]');

        if (canvas === null) return false;

        const ratio = window.devicePixelRatio || 1;

        return (
          canvas.width === Math.round(canvas.clientWidth * ratio) &&
          canvas.height === Math.round(canvas.clientHeight * ratio)
        );
      });
      await home.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))));
      check(
        await home.evaluate(() => {
          const buttonBox = document.querySelector('[data-slot="call-to-action-button"]')?.getBoundingClientRect();
          const canvasBox = document.querySelector('canvas[data-slot="confetti"]')?.getBoundingClientRect();

          if (buttonBox === undefined || canvasBox === undefined) return false;

          return (
            Math.abs(buttonBox.left + buttonBox.width / 2 - canvasBox.left - canvasBox.width / 2) <= 1 &&
            Math.abs(buttonBox.top + buttonBox.height / 2 - canvasBox.top - canvasBox.height / 2) <= 1
          );
        }),
        `/: ${first} → ${look}: the confetti canvas is not centered on the CTA`,
      );
      await home.mouse.move(0, 0);
      await home.waitForFunction(
        () => getComputedStyle(document.querySelector('[data-slot="sunburst"]') ?? document.body).display === 'none',
      );
      check(
        await home.evaluate(() => document.documentElement.scrollWidth === window.innerWidth),
        `/: ${first} → ${look}: effects leave horizontal overflow after fading`,
      );
    }

    await home.close();
  }
});

// The full-width layout's navbar was three pixels higher on the pages where it can detach than on the home page.
scenario('Navigation', 'One navbar height on every page', async (browser) => {
  await Promise.all(
    (['maquis', 'scandola'] as const).map(async (layout) => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

      await context.addInitScript((theme) => {
        localStorage.setItem('figatellultimate-site-theme', theme);
      }, layout);

      const page = await context.newPage();
      const heights: Record<string, number> = {};

      for (const path of ['/', '/docs', '/docs/installation', '/blog']) {
        await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
        heights[path] = await page
          .locator('[data-slot="navbar"]')
          .evaluate((navbar) => Math.round(navbar.getBoundingClientRect().height * 10) / 10);
      }

      check(
        new Set(Object.values(heights)).size === 1,
        `${layout}: the navbar's height changes from page to page (${JSON.stringify(heights)})`,
      );
      await context.close();
    }),
  );
});

// The home brand leads its body and shares its centered alignment in both layouts. The wide navbar's root link shows
// the 20px mark without losing its translated name; the compact navbar keeps its original text link.
scenario('Content', 'Home branding in both layouts', async (browser, open) => {
  for (const layout of ['maquis', 'scandola'] as const) {
    const home = await open('/');

    await pick(home, layout);

    const branding = await home.evaluate(() => {
      const body = document.querySelector('[data-slot="mdx"]');
      const logo = document.querySelector('[data-slot="home-logo-image"]');
      const title = body?.querySelector('h1');
      const subtitle = body?.querySelector('h2');

      return {
        first:
          body !== null &&
          body.querySelector(':scope > [data-slot="journey-bar"]:first-child + #intro [data-slot="home-hero-tv"]') !==
            null,
        alt: logo?.getAttribute('alt'),
        loaded: logo instanceof HTMLImageElement && logo.complete && logo.naturalWidth > 0,
        title: title?.textContent,
        hasSubtitle: subtitle instanceof HTMLElement && (subtitle.textContent?.length ?? 0) > 0,
      };
    });

    check(
      branding.first &&
        branding.alt === 'figatellultimate' &&
        branding.loaded &&
        branding.title === 'Retrouvez vos dimanches' &&
        branding.hasSubtitle,
      `/: ${layout}: the home hero TV, logo, title or subtitle is misplaced (${JSON.stringify(branding)})`,
    );

    const navbar = await home.evaluate(() => {
      const link = document.querySelector('[data-slot="navbar-link"][data-home]');
      const logo = link === null ? null : getComputedStyle(link, '::before');
      const height = Number.parseFloat(logo?.height ?? '');
      const width = Number.parseFloat(logo?.width ?? '');

      return {
        href: link?.getAttribute('href'),
        label: link?.getAttribute('aria-label'),
        text: link?.textContent,
        height,
        ratio: width / height,
        image: logo?.backgroundImage,
      };
    });

    const logoFile = await home.request.get(`${base}/figatellultimate-logo-without-text.webp`);
    const logoBytes = logoFile.ok() ? (await logoFile.body()).length : 0;

    check(
      navbar.href === '/' &&
        navbar.label === 'Accueil' &&
        navbar.text === 'Accueil' &&
        navbar.height === 20 &&
        Math.abs(navbar.ratio - 1482 / 1304) < 0.01 &&
        navbar.image?.includes('/figatellultimate-logo-without-text.webp') === true &&
        // Next.js resizes no image of a stylesheet: every page downloads the file as it is.
        logoBytes > 0 &&
        logoBytes < 20_000,
      `/: ${layout}: the desktop home logo is wrong, or too heavy (${JSON.stringify(navbar)}, ${String(logoBytes)} bytes)`,
    );

    const desktopAudioRequests: string[] = [];

    home.on('request', (request) => {
      if (request.url().includes('/audio/')) desktopAudioRequests.push(request.url());
    });
    await home.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });
    check(
      (await home.locator('[data-slot="home-bgm-toggle"]').count()) === 0,
      layout + ': home music toggle appeared on a subpage',
    );
    await home.locator('[data-slot="navbar-link"][data-home]').click();
    await home.waitForURL((url) => url.pathname === '/');

    const bar = home.locator('[data-slot="journey-bar"]');
    const trigger = bar.locator('summary');

    await home.setViewportSize({ width: 1024, height: 768 });

    // The step bar under the navbar at the page's top. The navbar slides away with the page, attached, and the step
    // bar stays in its place, over all else.
    const bars = () =>
      home.evaluate(() => {
        const navbar = document.querySelector('header > [data-slot="navbar"]');
        const step = document.querySelector('[data-slot="journey-bar"]');

        return {
          navbar: (navbar?.getBoundingClientRect().bottom ?? 0) > 0,
          detached: navbar?.hasAttribute('data-scrolled'),
          under:
            Math.abs((navbar?.getBoundingClientRect().bottom ?? 0) - (step?.getBoundingClientRect().top ?? 0)) <= 1,
          atTop: step?.getBoundingClientRect().top === 0,
          onTop: step?.contains(document.elementFromPoint(window.innerWidth / 2, 10)),
        };
      });

    const top = await bars();

    await home.evaluate(() => window.scrollTo(0, 400));
    await settled(home, () => bar.boundingBox());
    const scrolled = await bars();

    check(
      top.navbar &&
        top.under &&
        !scrolled.navbar &&
        scrolled.detached === false &&
        scrolled.atTop &&
        scrolled.onTop === true,
      `${layout}: the step bar does not sit under the navbar, then replace it (${JSON.stringify({ top, scrolled })})`,
    );
    await home.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await home.waitForSelector('[href="#launch"][aria-current="step"]', { state: 'attached' });
    await home.evaluate(() => window.scrollTo(0, 0));

    await home.waitForSelector('[href="#intro"][aria-current="step"]', { state: 'attached' });
    await home.evaluate(() => window.scrollTo(0, 400));
    await trigger.waitFor();
    await trigger.press('ArrowDown');
    await home.keyboard.press('End');
    const reached = await home.evaluate(() => document.activeElement?.getAttribute('href'));

    await home.keyboard.press('Escape');
    check(
      reached === '#launch' &&
        !(await bar.locator('ol').isVisible()) &&
        (await trigger.evaluate((element) => element === document.activeElement)),
      `${layout}: the step menu ignores the arrow keys, End or Escape (${String(reached)})`,
    );
    await trigger.click();
    await home.mouse.click(5, 600);
    check(!(await bar.locator('ol').isVisible()), layout + ': a click outside leaves the step menu open');
    await trigger.press('Enter');

    // The step bar reads from top to bottom with the navbar: names under the first link, controls under the controls.
    const columns = await home.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
      const link = document.querySelector('[data-slot="navbar-item"] > :not([data-home])');

      const words =
        link === null ? 0 : link.getBoundingClientRect().left + parseFloat(getComputedStyle(link).paddingLeft);

      return {
        name: (box('[data-slot="journey-bar"] summary > span:last-child')?.left ?? -99) - words,
        sound:
          (box('[data-slot="home-bgm-toggle"]')?.left ?? -99) - (box('[data-slot="appearance-trigger"]')?.left ?? 0),
      };
    });

    check(
      Math.abs(columns.name) <= 1 && Math.abs(columns.sound) <= 1,
      `${layout}: the step bar is off the navbar’s columns (${JSON.stringify(columns)})`,
    );

    const jump = bar.locator('a[href="#ai"]');

    await jump.press('Enter');
    await home.waitForSelector('[href="#ai"][aria-current="step"]', { state: 'attached' });
    check(
      (await settled(home, () => bar.boundingBox()))?.y === 0,
      layout + ': the step bar leaves a gap above it once the navbar has scrolled away',
    );
    check(
      home.url().endsWith('#ai') &&
        (await home.evaluate(() => document.activeElement?.id === 'ai')) &&
        (await bar.locator('a[href="/docs/installation"]').isVisible()) &&
        !(await jump.isVisible()),
      layout + ': keyboard jump lost focus, tracker or action',
    );
    await home.evaluate(() => window.scrollTo(0, 0));
    await home.waitForSelector('[href="#intro"][aria-current="step"]', { state: 'attached' });
    // It fades out: gone within a second, not at once.
    await bar.locator('a[href="/docs/installation"]').waitFor({ state: 'hidden', timeout: 1000 });

    const barSearch = bar.locator('[data-slot="journey-search"]');

    check(!(await barSearch.isVisible()), layout + ': the step bar repeats the search under the navbar');

    // They come one at a time: the appearance, the search well after it, then the action.
    const arrivals = await home.evaluate(async () => {
      const names = ['appearance', 'search', 'action'];
      const at: Record<string, number> = {};
      const shades = new Set<number>();

      for (let scroll = 0; scroll <= 2000 && Object.keys(at).length < names.length; scroll += 20) {
        window.scrollTo({ top: scroll, behavior: 'instant' });

        for (let frame = 0; frame < 3; frame += 1) await new Promise(requestAnimationFrame);

        for (const name of names) {
          const button = document.querySelector<HTMLElement>(`[data-slot="journey-${name}"]`);

          if (button?.dataset['hidden'] === 'false') at[name] ??= scroll;

          if (name === 'search') shades.add(Number(button?.style.opacity));
        }
      }

      window.scrollTo({ top: (at['action'] ?? 0) - 20, behavior: 'instant' });

      return {
        shades: shades.size,
        appearance: at['appearance'] ?? NaN,
        search: at['search'] ?? NaN,
        action: at['action'] ?? NaN,
      };
    });

    check(
      arrivals.shades > 5 && arrivals.search - arrivals.appearance >= 100 && arrivals.action - arrivals.search >= 100,
      `${layout}: the step bar’s buttons do not fade in one after the other (${JSON.stringify(arrivals)})`,
    );
    await barSearch.waitFor({ state: 'visible' });
    // Passed by the measure above, it fades out first.
    check(
      await until(home, async () => !(await bar.locator('[data-slot="journey-action"]').isVisible())),
      layout + ': the step bar action appeared before the hero CTA scrolled out of view',
    );
    await barSearch.click();
    await home.locator('[data-slot="search-box-input"]').waitFor();

    const opened = {
      filter: await home.locator('[data-slot="search-box-filter-value"]').innerText(),
      typed: await home.locator('[data-slot="search-box-input"]').inputValue(),
      sort: await home.locator('[data-slot="search-box-sort"]').innerText(),
    };

    await home.keyboard.press('Escape');
    await home.locator('[data-slot="search-dialog-content"]').waitFor({ state: 'detached' });
    check(
      opened.filter === 'Documentation' &&
        opened.typed === '' &&
        opened.sort.includes('Pertinence') &&
        (await barSearch.evaluate((button) => button === document.activeElement)),
      `${layout}: the step bar’s search opens wrong or loses the focus (${JSON.stringify(opened)})`,
    );

    // Plain links to the installation page carry the arrow; CTA buttons carry the lightbulb badge instead.
    const bare = await home.evaluate(() =>
      [
        ...document.querySelectorAll('main a[href$="/docs/installation"]:not([data-slot="call-to-action-button"])'),
      ].flatMap((link) => (getComputedStyle(link, '::after').content.includes('↗') ? [] : [link.textContent])),
    );

    const ctaArrows = await home.evaluate(() =>
      [
        ...document.querySelectorAll('main a[data-slot="call-to-action-button"] [data-slot="call-to-action-label"]'),
      ].flatMap((label) => (getComputedStyle(label, '::after').content.includes('↗') ? [label.textContent] : [])),
    );

    check(bare.length === 0, `${layout}: links to the installation page without the arrow (${bare.join(' | ')})`);
    check(
      ctaArrows.length === 0,
      `${layout}: CTA button still shows an arrow beside the bulb (${ctaArrows.join(' | ')})`,
    );

    const bgmToggle = bar.locator('[data-slot="home-bgm-toggle"]');

    await home.evaluate(() => window.scrollTo(0, 400));
    await bgmToggle.waitFor();

    if (layout === 'maquis') {
      // Earlier interaction (keyboard jump / search click) starts desktop music automatically unless explicitly muted.
      await home.waitForSelector('[data-slot="home-bgm-toggle"][aria-pressed="true"][data-audio-loaded="true"]');
      check(
        (await bgmToggle.getAttribute('aria-label')) === 'Musique' &&
          (await bgmToggle.textContent()) === '' &&
          desktopAudioRequests.length === 1,
        layout + ': home music toggle should start on first desktop interaction without a visible label',
      );
      const intro = home.locator('[data-slot="hero-tv-intro"]');

      check(
        await intro.evaluate((video) => !video.hasAttribute('src')),
        layout + ': the TV requested video before play',
      );

      const turnOn = async (draw: number) =>
        home.locator('[data-slot="hero-tv-standby"]').evaluate((button: HTMLButtonElement, value) => {
          const random = Math.random;

          try {
            Math.random = () => value;
            button.click();
          } finally {
            Math.random = random;
          }
        }, draw);

      await turnOn(0.1);
      await home.locator('[data-slot="hero-tv-stage"]').waitFor();
      check(
        await intro.evaluate((video) => !video.hasAttribute('src')),
        layout + ': the ordinary broadcast fetched the rare intro',
      );
      await home.locator('[data-slot="hero-tv-close"]').press('Enter');
      check(
        await home
          .locator('[data-slot="hero-tv-standby"]')
          .evaluate(
            (button) => document.activeElement === button && parseFloat(getComputedStyle(button).outlineOffset) < 0,
          ),
        layout + ': closing the TV did not restore visible keyboard focus',
      );
      await turnOn(0.099);
      await intro.waitFor();
      check(
        (await home.locator('[data-slot="hero-tv-live"]').textContent()) === 'Publicité' &&
          (await home.locator('[data-slot="hero-tv-ticker"] > p').textContent()) ===
            'Vous ne pouvez pas passer cette publicité',
        layout + ': the TV does not say that its clip is an advert, which cannot be skipped',
      );
      await home.locator('[data-slot="hero-tv-screen"]').click();
      check(
        (await intro.evaluate((video: HTMLVideoElement) => !video.controls && !video.muted && video.playsInline)) &&
          (await home.locator('[data-slot="hero-tv-close"]').count()) === 0,
        layout + ': TV intro can be skipped or lost its inline audio',
      );
      await home.locator('[data-slot="hero-tv-stage"]').waitFor();
      check(
        await intro.evaluate((video: HTMLVideoElement) => video.ended),
        layout + ': TV skipped the end of the clip',
      );
      await home.locator('[data-slot="hero-tv-stage"]').click();
      await home.locator('[data-slot="hero-tv-close"]').click();
      check(
        desktopAudioRequests.length === 2 &&
          desktopAudioRequests[1]?.endsWith('/audio/se/tv-noise.ogg') === true &&
          desktopAudioRequests[0] ===
            (await bgmToggle.evaluate((button) => new URL(button.dataset['track'] ?? '', document.baseURI).href)),
        layout + ': the TV or player fetched extra audio, or the snow has no sound',
      );
      await bgmToggle.click();
      await home.waitForSelector('[data-slot="home-bgm-toggle"][aria-pressed="false"]');
      desktopAudioRequests.length = 0;
      await home.reload({ waitUntil: 'networkidle' });
      await home.evaluate(() => window.scrollTo(0, 400));
      await home.locator('[data-slot="home-bgm-toggle"]').waitFor();
      await home.locator('h1').click();
      check(
        (await home.locator('[data-slot="home-bgm-toggle"]').getAttribute('aria-pressed')) === 'false' &&
          (await home.locator('[data-slot="home-bgm-toggle"]').getAttribute('data-audio-loaded')) === 'false' &&
          (await intro.evaluate((video: HTMLVideoElement) => video.muted)) &&
          desktopAudioRequests.length === 0,
        layout + ': explicit mute preference did not stay muted after reload and click',
      );
      await turnOn(0);
      await home.locator('[data-slot="hero-tv-stage"]').waitFor();
      check(
        (await intro.evaluate((video) => !video.hasAttribute('src'))) && desktopAudioRequests.length === 0,
        layout + ': the TV played its clip or its noise with the sound off',
      );
      await home.locator('[data-slot="hero-tv-close"]').click();
      await home.locator('[data-slot="home-bgm-toggle"]').click();
      await home.waitForSelector('[data-slot="home-bgm-toggle"][aria-pressed="true"][data-audio-loaded="true"]');
      await home.locator('[data-slot="home-bgm-toggle"]').click();
      await home.waitForSelector('[data-slot="home-bgm-toggle"][aria-pressed="false"]');
    }

    // The button in the first screen, at the tracker breakpoint and on laptops and phones.
    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
      [390, 844],
      [320, 844],
    ] as const) {
      await home.setViewportSize({ width, height });

      await home.evaluate(() => window.scrollTo(0, 0));
      const bottom = await settled(home, () => home.locator('[data-slot="call-to-action"]').first().boundingBox());

      check(
        (await home.locator('[data-slot="home-license"]').count()) === 0 &&
          (await home.locator('main a[href]:not([href^="#"], [href="/docs/installation"])').count()) === 0,
        layout + ': unexpected license section or link destination at ' + String(width),
      );

      const aiReady = home.locator('#ai > [data-slot="home-ai-ready"]');

      check(
        (await aiReady.locator('[data-slot="ai-ready-eyebrow"]').textContent()) === 'Paré pour l’IA' &&
          (await aiReady
            .locator(
              '[data-slot="home-ai-chat"][role="img"][aria-label]:lang(fr) [data-slot="ai-chat-thread"]:lang(en)',
            )
            .count()) === 1 &&
          (await aiReady.locator('input, textarea, [contenteditable]').count()) === 0 &&
          (await aiReady.locator('[data-slot="ai-ready-slot"]').count()) === 1 &&
          (await aiReady.locator('#ai-ready-title > .sr-only').textContent()) === 'Swarm-moi ça comme xQc',
        layout + ': AI-ready headline mode or chat at ' + String(width),
      );

      const dialogue = home.locator('#customize > [data-slot="home-dialogue"]');

      check(
        (await dialogue.locator('[data-slot="dialogue-panel"]').count()) === (width >= 1024 ? 8 : 0) &&
          (await dialogue.locator('[data-slot="dialogue-panel"][data-active="true"]').count()) === 0 &&
          (await dialogue.locator('[data-slot="dialogue-chip"]').count()) === (width >= 1024 ? 0 : 8),
        layout + ': Corsicamon dialogue mode at ' + String(width),
      );

      const promptsSection = home.locator('#ai > [data-slot="home-prompts"]');

      // The line above the text once wrapped for some prompts only: the text jumped from one to the next.
      const prompts = promptsSection.locator('[data-slot="prompts-option"]');
      const starts = new Set<number>();
      const unders = new Set<number>();

      for (const one of await prompts.all()) {
        await one.click();
        // Tilted as it is swiped, a block is measured once it is still.
        await promptsSection.locator('[data-slot="prompts-card"][inert]').waitFor({ state: 'detached' });
        unders.add(
          await promptsSection.evaluate((section) => {
            const bottoms = [
              ...section.querySelectorAll(
                '[data-slot="prompts-choice"], [data-slot="prompts-card"] > [data-slot="code-block"]',
              ),
            ].map((one) => one.getBoundingClientRect().bottom);

            return Math.round((section.nextElementSibling?.getBoundingClientRect().top ?? NaN) - Math.max(...bottoms));
          }),
        );
        starts.add(
          await promptsSection
            .locator('[data-slot="prompts-card"]:not([inert]) > [data-slot="code-block"]')
            .evaluate((block) =>
              Math.round(
                (block.querySelector('pre')?.getBoundingClientRect().top ?? NaN) - block.getBoundingClientRect().top,
              ),
            ),
        );
      }

      const [spaceAbove = NaN, spaceBelow = NaN] = await promptsSection.evaluate((section) => {
        const step = section.parentElement?.getBoundingClientRect();
        const first = section.parentElement?.firstElementChild?.getBoundingClientRect();
        const last = section.parentElement?.lastElementChild?.getBoundingClientRect();

        return step && first && last ? [first.top - step.top, step.bottom - last.bottom] : [];
      });

      // Its border, one pixel, is on the lower side.
      check(
        Math.abs(spaceAbove - spaceBelow) <= 1,
        `${layout}: the AI step has ${String(spaceAbove)} px above and ${String(spaceBelow)} px below at ${String(width)}`,
      );

      // A room kept for the tallest text once left a hole over the call to action with the others.
      check(
        unders.size === 1 && unders.has(40),
        `${layout}: the call to action is ${[...unders].join(', ')} px under the prompts at ${String(width)}`,
      );

      if (width >= 1024) {
        const read = async (offset: number) =>
          promptsSection.evaluate(async (section, y) => {
            const box = (selector: string) =>
              document.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();

            window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + y, behavior: 'instant' });
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            const choice = box('[data-slot="prompts-choice"]');
            const block = box('[data-slot="prompts-card"]:not([inert]) > [data-slot="code-block"]');

            return {
              above: choice.top - box('[data-slot="home-ai-chat"]').bottom,
              beside: block.left - choice.right,
              adrift: Math.abs(block.top + block.bottom - choice.top - choice.bottom) / 2,
            };
          }, offset);

        // The last text is the shortest, the one before it the tallest.
        const short = await read(-200);

        await prompts.nth(2).click();
        await promptsSection.locator('[data-slot="prompts-card"][inert]').waitFor({ state: 'detached' });

        const tall = [await read(-200), await read(20)] as const;

        check(
          Math.abs(short.above - short.beside) <= 1 &&
            short.adrift <= 1 &&
            Math.abs(tall[0].above - short.above) <= 1 &&
            tall[1].above > tall[0].above + 20,
          `${layout}: the choices are badly spaced, or do not follow the scroll, at ${String(width)} (${JSON.stringify({ short, tall })})`,
        );
      }

      await prompts.first().click();

      check(
        starts.size === 1 && (await prompts.count()) === 4,
        `${layout}: the prompts start at ${[...starts].join(', ')} px at ${String(width)}`,
      );

      check(
        (await home.locator('[data-slot="home-showcase"]').count()) === 0,
        layout + ': feature card showcase still present at ' + String(width),
      );

      if (width < 1024) {
        const row = home.locator('[data-slot="dialogue-chips"]');

        await row.scrollIntoViewIfNeeded();
        // The width before left it at its end, where only its last button could still move.
        await row.evaluate((element) => {
          element.scrollLeft = 0;
        });

        // The buttons that move, over two turns: one at a time, the next one peeking in, then the last in view.
        const moving = async (ms: number): Promise<number[]> =>
          row.evaluate(
            async (element, time) =>
              new Promise<number[]>((resolve) => {
                const seen = new Set<number>();
                const started = performance.now();

                const look = (): void => {
                  const moved = [...element.children].flatMap((button, index) =>
                    button.getAnimations().length > 0 ? [index] : [],
                  );

                  // Two at once would be the whole row.
                  for (const index of moved) seen.add(moved.length === 1 ? index : -1);

                  if (seen.size === 2 || performance.now() - started > time) resolve([...seen].sort((a, b) => a - b));
                  else requestAnimationFrame(look);
                };

                look();
              }),
            ms,
          );

        const [last = -1, next = -1] = await moving(9000);

        check(
          last >= 0 && next === last + 1,
          `${layout}: the row of Corsicamons does not show that it goes on at ${String(width)} (${String(last)}, ${String(next)})`,
        );
        await row.evaluate(async (element) => {
          await Promise.all([...element.children].flatMap((button) => button.getAnimations().map((a) => a.finished)));
          element.scrollLeft = element.scrollWidth;
        });

        const atEnd = await moving(4000);

        check(atEnd.length === 0, `${layout}: at its end, the row of Corsicamons still moves at ${String(width)}`);
      }

      const tvWidth = (await home.locator('[data-slot="home-hero-tv"]').boundingBox())?.width ?? Infinity;

      check(width >= 1024 || tvWidth <= 544, `${layout}: the TV is ${String(tvWidth)}px wide at ${String(width)}`);

      const finale = home.locator('#launch [data-slot="home-finale"]');

      const finaleColumns = await finale.evaluate(
        (element) => getComputedStyle(element).gridTemplateColumns.split(' ').length,
      );

      check(
        finaleColumns === (width >= 1024 ? 2 : 1) &&
          (await finale.locator('[data-slot="home-finale-slogan"]').textContent()) === 'Approuvé par Napoléon.' &&
          (await finale.locator('[data-slot="home-finale-portrait"] img').getAttribute('src'))?.includes(
            'napoleon-portrait.webp',
          ) === true,
        layout + ': closing finale split, slogan or portrait at ' + String(width),
      );

      const smallPrint = await finale.locator('[data-slot="home-finale-footer"]').evaluate((footer) => {
        const meta = footer.querySelector('[data-slot="home-finale-meta"]')?.getBoundingClientRect();
        const slogan = footer.querySelector('[data-slot="home-finale-slogan"]')?.getBoundingClientRect();

        const dangling = [...footer.querySelectorAll('[data-slot="home-finale-dot"]')].filter((dot) => {
          const before = dot.previousElementSibling?.getBoundingClientRect();
          const after = dot.nextElementSibling?.getBoundingClientRect();

          return (after?.top ?? 0) >= (before?.bottom ?? 0) && dot.getBoundingClientRect().width > 0.5;
        });

        return { dangling: dangling.length, ownLine: (slogan?.top ?? 0) >= (meta?.bottom ?? Infinity) };
      });

      check(
        smallPrint.dangling === 0 && smallPrint.ownLine,
        `${layout}: a dot ends a line, or the slogan shares one at ${String(width)} (${JSON.stringify(smallPrint)})`,
      );

      // At the page's end, Napoleon's portrait fills the black band's full height cleanly with room for the copy.
      if (width >= 1024 && height >= 700) {
        await home.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

        const end = await settled(home, () =>
          home.evaluate(() => {
            const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
            const launch = box('#launch');
            const portrait = box('[data-slot="home-finale-portrait"] img');

            return {
              headGap: Math.abs((portrait?.top ?? 0) - (launch?.top ?? 0)),
              left: portrait?.left ?? -1,
              room: (box('[data-slot="home-finale-content"]')?.left ?? 0) - (portrait?.right ?? 0),
            };
          }),
        );

        check(
          end.headGap <= 2 && end.left >= 0 && end.room >= 0,
          `${layout}: the closing band portrait does not align cleanly at ${String(width)} (${JSON.stringify(end)})`,
        );
      }

      // Desktop pointer keeps the music toggle mounted even when the browser window is resized narrow.
      check(
        (await bgmToggle.count()) === 1 &&
          (await bgmToggle.isVisible()) &&
          (await home.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)),
        layout + ': unexpected tracker, sound toggle or overflow at ' + String(width),
      );

      check(
        bottom !== null && bottom.y + bottom.height <= height,
        `/: ${layout}: the button ends at ${String(Math.round((bottom?.y ?? 0) + (bottom?.height ?? 0)))} on a ${String(width)}×${String(height)} screen`,
      );

      check(
        (await home.locator('[data-slot="home-cta-mascot"] img').count()) === 1 &&
          (await home.locator('[data-slot="home-cta-highlights"] li').count()) === 4 &&
          (width >= 1024 || (await home.locator('[data-slot="home-cta-highlights"]').isHidden())),
        layout + ': hero CTA mascot or highlights at ' + String(width),
      );
    }

    await home.close();
  }

  const compact = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const audioRequests: string[] = [];

  compact.on('request', (request) => {
    if (request.url().includes('/audio/')) audioRequests.push(request.url());
  });
  await compact.goto(`${base}/`, { waitUntil: 'networkidle' });
  check(
    audioRequests.length === 0 && (await compact.locator('[data-slot="home-bgm-toggle"]').count()) === 0,
    `/: mobile downloaded audio or rendered music toggle (${JSON.stringify(audioRequests)})`,
  );

  const chip = compact.locator('[data-slot="dialogue-chip"]').first();
  // Not the page's last bubble: that one belongs to a Corsicamon who walks at its end, out of the screen.
  const bubble = compact.locator('[data-slot="dialogue-bubble"] [data-slot="corsicamon-bubble"]');
  const count = compact.locator('[data-slot="dialogue-count"]');

  await chip.press('ArrowLeft');
  check(
    await compact
      .locator('[data-slot="dialogue-chip"]')
      .last()
      .evaluate((last) => {
        const rail = last.parentElement?.getBoundingClientRect();
        const bounds = last.getBoundingClientRect();

        return (
          document.activeElement === last &&
          rail !== undefined &&
          bounds.left >= rail.left - 1 &&
          bounds.right <= rail.right + 1
        );
      }),
    '/: wrapping left focuses a character outside the visible row',
  );
  await compact.keyboard.press('ArrowRight');
  await chip.tap();
  await compact.locator('[data-slot="dialogue-next"]').tap();

  const second = await until(compact, async () => (await count.textContent())?.startsWith('2/') === true);

  // On its picture too, away from the bubble that covers its lower edge.
  await compact.locator('[data-slot="dialogue-card"] [data-slot="dialogue-frame"]').tap({ position: { x: 60, y: 40 } });
  check(
    await until(compact, async () => (await count.textContent())?.startsWith('3/') === true),
    `/: on a phone, a tap on a Corsicamon does not go to its next line (${String(await count.textContent())})`,
  );

  const box = await bubble.boundingBox();

  await compact.touchscreen.tap((box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) - 12);
  await frames(compact);
  check(second, '/: on a phone, the arrow does not go to a Corsicamon’s next line');
  check(
    audioRequests.some((url) => url.includes('bubble')),
    `/: on a phone, a Corsicamon speaks without its sound (${JSON.stringify(audioRequests)})`,
  );
  check((await count.count()) === 1, '/: on a phone, a tap on a Corsicamon’s bubble closes it');
  await compact.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await compact.locator('[data-slot="navbar-toggle"]').click();

  const mobile = await compact.evaluate(() => {
    const link = document.querySelector('[data-slot="navbar-link"][data-home]');

    return {
      label: link?.getAttribute('aria-label'),
      text: link?.textContent,
      fontSize: link === null ? '' : getComputedStyle(link).fontSize,
      logo: getComputedStyle(link ?? document.body, '::before').content,
    };
  });

  check(
    mobile.label === 'Accueil' &&
      mobile.text === 'Accueil' &&
      Number.parseFloat(mobile.fontSize) > 0 &&
      mobile.logo === 'none',
    `/: the compact home link changed (${JSON.stringify(mobile)})`,
  );
  await compact.close();
});

/** Runs in a page: the horizontal extent of what differs from a screenshot's first pixel, `null` when nothing does. */
async function drawnBox(image: string): Promise<{ left: number; right: number } | null> {
  const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d');

  if (context === null) throw new Error('no 2d context');

  context.drawImage(bitmap, 0, 0);
  const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
  let left = bitmap.width;
  let right = -1;

  for (let index = 0; index < data.length; index += 4) {
    const far = [0, 1, 2].some((channel) => Math.abs((data[index + channel] ?? 0) - (data[channel] ?? 0)) > 60);

    if (!far) continue;

    const x = (index / 4) % bitmap.width;

    left = Math.min(left, x);
    right = Math.max(right, x);
  }

  return right === -1 ? null : { left, right };
}

// The home page's parade (`components/corsicamon-parade.tsx`): Corsicamons cross it now and then, never the same
// one twice on screen; for a reader who asks for less motion, the parade stays still and none walks.
scenario('Effects', 'Parade and reduced motion', async (browser) => {
  const moving = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await moving.goto(`${base}/`, { waitUntil: 'networkidle' });
  await moving.waitForSelector('[data-slot="corsicamon-parade"]', { state: 'attached' });
  await moving.waitForTimeout(4000);
  check(
    (await moving.locator('[data-slot="corsicamon-walk"]').count()) === 0,
    '/: a Corsicamon walks before the closing band is in view',
  );
  await moving.locator('#launch').scrollIntoViewIfNeeded();
  await moving.waitForFunction(
    () => document.querySelector('[data-slot="corsicamon-parade"] [data-slot="corsicamon-walk"]') !== null,
  );

  const walkers = await moving.evaluate(() =>
    [...document.querySelectorAll('[data-slot="corsicamon-walk"]')].map((walk) => walk.getAttribute('data-who')),
  );

  check(new Set(walkers).size === walkers.length, `/: the same Corsicamon twice on screen: ${walkers.join(', ')}`);

  // A zoom out during a crossing widens the screen: the crossing, once drawn in pixels from the width it started at,
  // stopped in the middle of the screen, and a walker vanished in view or set off from inside it.
  await moving.setViewportSize({ width: 2400, height: 900 });
  await frames(moving, 6);

  const crossing = await moving.evaluate(() => {
    const walker = document.querySelector('[data-slot="corsicamon-walk"]')?.firstElementChild;
    const animation = walker?.getAnimations()[0];
    const duration = Number(animation?.effect?.getComputedTiming().duration ?? 0);

    const at = (time: number): { left: number; right: number } => {
      if (animation !== undefined) animation.currentTime = time;

      const box = walker?.getBoundingClientRect();

      return { left: box?.left ?? 0, right: box?.right ?? 0 };
    };

    return { start: at(0), end: at(duration), screen: document.documentElement.clientWidth };
  });

  const { start, end, screen } = crossing;

  check(
    (start.right <= 0 && end.left >= screen) || (start.left >= screen && end.right <= 0),
    `/: after a zoom out, a walker crosses from ${JSON.stringify(start)} to ${JSON.stringify(end)} on a ${String(screen)}px screen`,
  );
  const cta = moving.locator('#intro [data-slot="call-to-action-button"]').first();
  const mascot = moving.locator('[data-slot="home-cta-mascot"]');

  // Without music, it wobbles under the pointer as the logo does; its top is clear of the button.
  // Forced: with music it dances, and Playwright would wait for it to stand still.
  await mascot.hover({ position: { x: 60, y: 40 }, force: true });
  check(
    await mascot.evaluate(
      async (element) =>
        new Promise<boolean>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve('dancing' in element.dataset || element.getAnimations().length > 0);
            });
          });
        }),
    ),
    '/: the mascot behind the first button does not wobble under the pointer',
  );

  await moving.emulateMedia({ colorScheme: 'dark' });
  await cta.hover();
  await moving.waitForSelector('[data-slot="sunburst"][data-active]', { state: 'attached' });
  await moving.locator('[data-slot="home-cta-bubble"]').first().waitFor();

  // Sample both rounds on a shared clock, including the wrap where two labels share a corner.
  const flights = await moving.evaluate(() => {
    const button = document.querySelector('#intro [data-slot="call-to-action-button"]');
    const tv = document.querySelector('[data-slot="home-hero-tv"]');
    const labels = [...document.querySelectorAll('[data-slot="home-cta-bubble"]')];

    if (!button || !tv || labels.length !== 8) return null;

    const middle = button.getBoundingClientRect();
    const edge = tv.getBoundingClientRect().right;
    const animations = labels.flatMap((label) => label.getAnimations());
    const duration = Number(animations[0]?.effect?.getComputedTiming().duration);
    let gap = Infinity;

    for (const animation of animations) animation.pause();

    for (let frame = 0; frame < 192; frame += 1) {
      for (const animation of animations) animation.currentTime = duration * (1 + frame / 192);

      const boxes: DOMRect[] = [];

      for (const label of labels) {
        const box = label.getBoundingClientRect();

        if (Number(getComputedStyle(label).opacity) === 0) continue;

        gap = Math.min(gap, box.left - edge, innerWidth - box.right);

        for (const other of boxes) {
          gap = Math.min(
            gap,
            Math.max(box.left - other.right, other.left - box.right, box.top - other.bottom, other.top - box.bottom),
          );
        }

        boxes.push(box);
      }
    }

    const routes = labels.map((label) => {
      const timeline = label.getAnimations();
      const delay = Number(timeline[0]?.effect?.getComputedTiming().delay);

      const at = (step: number) => {
        for (const animation of timeline) animation.currentTime = duration + delay + duration * step;

        const box = label.getBoundingClientRect();

        return {
          x: box.x + box.width / 2 - middle.x - middle.width / 2,
          y: box.y + box.height / 2 - middle.y - middle.height / 2,
          opacity: Number(getComputedStyle(label).opacity),
        };
      };

      // Sample just inside the new iteration to avoid rounding back to the last frame.
      const start = at(0.001);
      const peak = at(0.05);
      const fading = at(0.17);
      const overlap = at(0.52);
      const end = at(0.57);
      const stops = [start, at(0.1), at(0.22), at(0.4)];
      const [a = 0, b = 0, c = 0, d = 0] = stops.map(({ x }) => Math.abs(x));
      const heights = stops.map(({ y }) => Math.abs(y));
      const across = a - b + (c - b) + (c - d);

      return {
        delay,
        quadrant: Math.floor(((Math.atan2(start.y, start.x) + Math.PI) / (Math.PI / 2)) % 4),
        // An "S" on its side: in, back out, in again, always nearer the button's height, and far wider than high.
        turns:
          a > b + 40 &&
          c > b + 40 &&
          c > d + 40 &&
          heights.every((height, i) => i === 0 || height < (heights[i - 1] ?? 0)) &&
          across > 3 * ((heights[0] ?? 0) - (heights[3] ?? 0)),
        offsets: stops.map(({ x, y }) => `${String(Math.round(x))}/${String(Math.round(y))}`).join(','),
        inward: Math.abs(start.x) > 200 && Math.hypot(end.x, end.y) < 32,
        fades: peak.opacity === 1 && fading.opacity < 0.6 && overlap.opacity > 0 && overlap.opacity < 0.5,
      };
    });

    for (const animation of animations) {
      animation.currentTime = 0;
      animation.play();
    }

    return { gap, duration, routes };
  });

  check(
    flights !== null &&
      flights.gap > 0 &&
      flights.duration / 8 >= 1500 &&
      new Set(flights.routes.map(({ offsets }) => offsets)).size === 8 &&
      flights.routes.every(
        ({ delay, quadrant, turns, inward, fades }, i) =>
          Math.abs(delay - (i * flights.duration) / 8) < 1 && quadrant === i % 4 && turns && inward && fades,
      ),
    `/: CTA labels touch or lose their staggered curves (${JSON.stringify(flights)})`,
  );

  // Every button of the page swells by itself while nobody uses it.
  await moving.mouse.move(2, 2);

  const swells = await moving.evaluate(async () => {
    const buttons = [...document.querySelectorAll('main [data-slot="call-to-action-button"]')];
    const seen = new Set<Element>();
    const until = performance.now() + 8000;

    while (seen.size < buttons.length && performance.now() < until) {
      await new Promise(requestAnimationFrame);

      for (const button of buttons) {
        if (Number.parseFloat(getComputedStyle(button).scale) > 1.08) seen.add(button);
      }
    }

    return `${String(seen.size)}/${String(buttons.length)}`;
  });

  check(swells === '3/3', `/: ${swells} of the page’s buttons swell at rest`);

  // One sunburst, the button's own: a second one behind the page crossed its rays.
  const bursts = await moving.evaluate(() =>
    [...document.querySelectorAll('*')]
      .filter((element) => getComputedStyle(element).backgroundImage.includes('conic-gradient'))
      .map((element) => ({
        slot: element.getAttribute('data-slot'),
        mask: getComputedStyle(element.parentElement ?? element).maskImage,
      })),
  );

  check(
    bursts.length === 1 && bursts[0]?.slot === 'sunburst' && !bursts[0].mask.includes('napoleon-silhouette.webp'),
    `/: hero CTA sunburst should not carry Napoleon’s silhouette (${JSON.stringify(bursts)})`,
  );

  await moving.mouse.move(10, 10);
  await moving.waitForSelector('[data-slot="home-cta-stage"][data-active="false"]', { state: 'attached' });

  const aiCta = moving.locator('#ai [data-slot="call-to-action-button"]').first();

  await aiCta.scrollIntoViewIfNeeded();
  await aiCta.hover();
  await moving.waitForSelector('body[data-sunburst-silhouette="napoleon"]');

  const aiMask = await moving.evaluate(() => {
    const viewport = document.querySelector('[data-slot="sunburst-viewport"]');

    return viewport ? getComputedStyle(viewport).maskImage : '';
  });

  check(
    aiMask.includes('napoleon-silhouette.webp'),
    `/: AI section CTA sunburst is not cut by Napoleon’s silhouette (${aiMask})`,
  );
  await moving.mouse.move(10, 10);
  const dialogueSection = moving.locator('#customize > [data-slot="home-dialogue"]');

  await dialogueSection.scrollIntoViewIfNeeded();
  const firstPanel = dialogueSection.locator('[data-slot="dialogue-panel"]').first();
  const secondPanel = dialogueSection.locator('[data-slot="dialogue-panel"]').nth(1);
  const line = dialogueSection.locator('[data-slot="dialogue-bubble"] p');

  const faces = async () =>
    dialogueSection
      .locator('[data-slot="dialogue-panel"] [data-slot="dialogue-sprite"]:not([data-waiting])')
      .evaluateAll((sprites) => sprites.map((sprite) => sprite.getAttribute('src')));

  const facesOnArrival = await faces();

  await firstPanel.click();
  const firstLine = await line.textContent();

  await firstPanel.click();
  const nextLine = await line.textContent();

  await secondPanel.click();
  await moving.waitForSelector('[data-slot="dialogue-panel"][data-active="true"]:nth-child(2)');

  // Its lines go round: after the last comes the first.
  const count = secondPanel.locator('[data-slot="dialogue-count"]');
  const counts = [await count.textContent()];

  for (let press = 0; press < 4; press += 1) {
    await secondPanel.click();
    counts.push(await count.textContent());
  }

  check(
    counts.join(' ') === '1/4 2/4 3/4 4/4 1/4',
    `/: a character’s lines do not go back to the first after the last (${counts.join(' ')})`,
  );

  // Left alone, it goes on by itself, on the same character, and moves meanwhile.
  await secondPanel.locator('[data-slot="dialogue-count"]', { hasText: '2/4' }).waitFor();

  const acting = await dialogueSection.evaluate((section) =>
    ['[data-active="true"] [data-slot="dialogue-sprite"]', '[data-slot="dialogue-bubble-inner"]'].every(
      (part) => (section.querySelector(part)?.getAnimations().length ?? 0) > 0,
    ),
  );

  check(acting, '/: the character speaking, or its bubble, stands still');

  // A character fills its panel, open or not: a short one used to leave the lower half empty.
  const filled = await dialogueSection.locator('[data-slot="dialogue-frame"]').evaluateAll((frames) =>
    frames.every((frame) => {
      const sprite = frame.querySelector('img:not([data-waiting])');

      if (!(sprite instanceof HTMLImageElement)) return false;

      const eyes = Number(getComputedStyle(sprite).getPropertyValue('--eye-y'));
      const eyeLine = sprite.offsetTop + sprite.offsetHeight * eyes;

      return (
        Math.abs(eyeLine - frame.clientHeight * 0.38) <= 1 &&
        sprite.offsetTop <= 0 &&
        sprite.offsetTop + sprite.offsetHeight >= frame.clientHeight &&
        sprite.offsetWidth >= frame.clientWidth
      );
    }),
  );

  check(
    firstLine !== nextLine && filled,
    `/: the dialogue strip does not move to its next line, or a portrait is misaligned (${String(firstLine)} → ${String(nextLine)}, ${String(filled)})`,
  );

  // The step's own heading is empty space: a press there closes the open character.
  const heightOf = async () => dialogueSection.evaluate((section) => section.getBoundingClientRect().height);
  const openHeight = await heightOf();

  // Its bubble once vanished at once: the page below jumped. Read halfway through, whatever the machine's speed.
  const halfway = dialogueSection.evaluate(async (section, limit) => {
    const deadline = performance.now() + limit;

    while (section.querySelector('[data-slot="dialogue-panel"][data-active="true"]') !== null) {
      if (performance.now() >= deadline) throw new Error('The active character did not close');

      await new Promise(requestAnimationFrame);
    }

    const bubble = section.querySelector('[data-slot="dialogue-bubble"]');

    for (const motion of bubble?.getAnimations() ?? []) {
      motion.pause();
      motion.currentTime = Number(motion.effect?.getComputedTiming().duration) / 2;
    }

    const { height } = section.getBoundingClientRect();

    const face = section
      .querySelector('[data-slot="dialogue-panel"]:nth-child(2) [data-slot="dialogue-sprite"]:not([data-waiting])')
      ?.getAttribute('src');

    for (const motion of bubble?.getAnimations() ?? []) motion.play();

    return { height, face };
  }, DEADLINE);

  const speakingFace = (await faces())[1];

  await moving.locator('#customize h2').click();
  const { height: closing, face: closingFace } = await halfway;

  check(
    closingFace === speakingFace && speakingFace !== facesOnArrival[1],
    `/: a character changes face before its panel is closed (${String(speakingFace)} → ${String(closingFace)})`,
  );

  await dialogueSection.locator('[data-slot="dialogue-bubble"]').waitFor({ state: 'detached' });
  const closedHeight = await heightOf();

  check(
    closing < openHeight && closing > closedHeight,
    `/: closing a character makes the page jump (${[openHeight, closing, closedHeight].map(Math.round).join(' → ')})`,
  );
  check(
    (await dialogueSection.locator('[data-slot="dialogue-panel"][data-active="true"]').count()) === 0,
    '/: a press outside the characters leaves one open',
  );

  // Closed, every character is as on arrival, whatever it said; opened again, the last one goes on from its line.
  const facesOnceClosed = await faces();

  await secondPanel.click();
  const resumed = await count.textContent();

  await moving.locator('#customize h2').click();
  await dialogueSection.locator('[data-slot="dialogue-bubble"]').waitFor({ state: 'detached' });
  check(
    facesOnArrival.length === 8 && facesOnceClosed.join(' ') === facesOnArrival.join(' ') && resumed !== '1/4',
    `/: a closed character keeps the face of its last line, or starts over (${String(resumed)}, ${facesOnceClosed.join(' ')})`,
  );

  // Casu Martzu's third line has the picture of its first. Closed there, it once jumped sideways after its panel had
  // closed: the picture has to slide as the panel shrinks, for as long.
  const fourthPanel = dialogueSection.locator('[data-slot="dialogue-panel"]').nth(3);

  for (let press = 0; press < 3; press += 1) await fourthPanel.click();

  const thirdLine = await fourthPanel.locator('[data-slot="dialogue-count"]').textContent();

  const sliding = fourthPanel.evaluate(async (panel, limit) => {
    const deadline = performance.now() + limit;

    while (panel.getAttribute('data-active') === 'true') {
      if (performance.now() >= deadline) throw new Error('The fourth character did not close');

      await new Promise(requestAnimationFrame);
    }

    const lasting = (element: Element | null, property: string) =>
      element
        ?.getAnimations()
        .find(
          ({ effect }) => effect instanceof KeyframeEffect && effect.getKeyframes().some((frame) => property in frame),
        )
        ?.effect?.getComputedTiming().duration;

    return {
      // Its own share of the width stays: the others take theirs back.
      panel: lasting(panel.nextElementSibling, 'flexGrow'),
      picture: lasting(panel.querySelector('[data-slot="dialogue-sprite"]:not([data-waiting])'), 'transform'),
    };
  }, DEADLINE);

  await moving.locator('#customize h2').click();
  const slide = await sliding;

  await dialogueSection.locator('[data-slot="dialogue-bubble"]').waitFor({ state: 'detached' });
  check(
    thirdLine === '3/4' && slide.panel !== undefined && slide.picture === slide.panel,
    `/: a character closed on its first picture jumps to its place after its panel (${String(thirdLine)}, ${JSON.stringify(slide)})`,
  );

  const promptsSection = moving.locator('#ai > [data-slot="home-prompts"]');

  const promptText = promptsSection.locator(
    '[data-slot="prompts-card"]:not([inert]) > [data-slot="code-block"] > [data-slot="code-block-pre"]',
  );

  await promptsSection.scrollIntoViewIfNeeded();
  const unnamedPrompt = await promptText.textContent();

  await promptsSection.getByLabel('Le nom de votre site').fill('Cœur Été');
  const namedPrompt = await promptText.textContent();

  // One block leaves on a side as the other comes from the other, and the buttons stay under the pointer.
  const swipe = await promptsSection.evaluate(async (section) => {
    const stage = section.querySelector('[data-slot="prompts-stage"]');
    const choice = section.querySelector('[data-slot="prompts-choice"]');

    // The one that comes, or stays, first.
    const blocks = () =>
      [...(stage?.querySelectorAll<HTMLElement>('[data-slot="prompts-card"]') ?? [])].sort(
        (one, other) => Number(one.inert) - Number(other.inert),
      );

    const boxOf = (element?: Element | null) => element?.getBoundingClientRect() ?? new DOMRect(NaN, NaN, NaN, NaN);
    const middle = (element?: Element | null) => boxOf(element).top + boxOf(element).height / 2;
    const page = () => [window.scrollY, boxOf(choice).top].join();
    const [read] = blocks();
    // The card is as high as the choices: its block has the size that is seen.
    const heightOf = (card?: HTMLElement) => card?.querySelector<HTMLElement>('[data-slot="code-block"]')?.offsetHeight;
    const before = heightOf(read);
    const placed = page();

    section.querySelector<HTMLElement>('[data-slot="prompts-option"]:last-child')?.click();
    await new Promise(requestAnimationFrame);

    const motions = stage?.getAnimations({ subtree: true }) ?? [];

    // Halfway through, whatever the machine's speed.
    for (const motion of motions) {
      motion.pause();
      motion.currentTime = Number(motion.effect?.getComputedTiming().duration) / 2;
    }

    const [comes, leaves] = blocks();
    const passing = leaves !== undefined && boxOf(leaves).right < boxOf(comes).left;
    // Once cut at the sides of its cell, it goes behind the choices.
    const cut = [stage, section].some((one) => one !== null && getComputedStyle(one).overflowX !== 'visible');

    // It melts away there: what is masked ends within the choices, never past them, and before the screen's edge.
    const melts =
      stage !== null &&
      getComputedStyle(stage).maskImage.includes('gradient') &&
      boxOf(stage).left > boxOf(choice).left + 40 &&
      boxOf(stage).left < boxOf(choice).right - 40 &&
      boxOf(stage).right <= document.documentElement.clientWidth;

    const under = section.querySelector('[data-slot="prompts-option"]')?.getBoundingClientRect();

    const over =
      under !== undefined &&
      document.elementFromPoint(under.right - 8, under.top + under.height / 2)?.closest('[data-slot="prompts-option"]');

    const behind = !cut && melts && under !== undefined && boxOf(leaves).left < under.right && Boolean(over);

    // Tilted the way each goes, as a card is.
    const tilts = [leaves, comes].map((card) => {
      const { a, b } = new DOMMatrix(card ? getComputedStyle(card).transform : 'none');

      return Math.round((Math.atan2(b, a) * 180) / Math.PI);
    });

    const sizes = [before, heightOf(leaves), heightOf(comes)].map((size) => size ?? NaN);
    const still = page() === placed;

    for (const motion of motions) motion.finish();

    // Out, it once flashed back in its place before it was removed.
    const gone = leaves === undefined || Number(getComputedStyle(leaves).opacity) === 0;
    const deadline = performance.now() + 2000;

    while (blocks().length > 1 && performance.now() < deadline) await new Promise(requestAnimationFrame);

    return {
      passing,
      still: still && page() === placed,
      gone,
      behind,
      tilts,
      same: read === leaves,
      sizes: [...sizes, heightOf(blocks()[0]) ?? NaN],
      left: blocks().length,
      offCenter: Math.round(Math.abs(middle(blocks()[0]) - middle(choice))),
    };
  });

  check(
    swipe.passing &&
      swipe.gone &&
      swipe.behind &&
      swipe.same &&
      (swipe.tilts[0] ?? 0) < 0 &&
      (swipe.tilts[1] ?? 0) > 0 &&
      swipe.left === 1 &&
      swipe.sizes[0] === swipe.sizes[1] &&
      swipe.sizes[2] === swipe.sizes[3] &&
      (swipe.sizes[3] ?? NaN) < (swipe.sizes[0] ?? NaN),
    `/: a prompt does not swipe to the next, each at its size (${JSON.stringify(swipe)})`,
  );
  check(swipe.still, '/: choosing another prompt moves its button, or scrolls the page');
  check(swipe.offCenter <= 1, `/: the shortest prompt is ${String(swipe.offCenter)}px off the middle of the choices`);

  // The scroll once locked meanwhile snapped the page back: it stays the reader's, even from one choice to the next.
  await moving.mouse.move(700, 400);

  const scrolled = promptsSection.evaluate(async (section) => {
    const options = section.querySelectorAll<HTMLElement>('[data-slot="prompts-option"]');
    const start = window.scrollY;
    const from = performance.now();
    let last = start;
    let sentBack = 0;

    options[0]?.click();

    for (let again = false; performance.now() - from < 1500; last = window.scrollY) {
      if (!again && performance.now() - from > 300) {
        again = true;
        options[options.length - 1]?.click();
      }

      await new Promise(requestAnimationFrame);
      sentBack = Math.max(sentBack, last - window.scrollY);
    }

    return { moved: last - start, sentBack };
  });

  for (let turn = 0; turn < 6; turn += 1) {
    await moving.mouse.wheel(0, 20);
    await moving.waitForTimeout(80);
  }

  const { moved, sentBack } = await scrolled;

  check(
    moved === 120 && sentBack === 0,
    `/: choosing prompts holds the page's scroll or sends it back (${String(moved)}, ${String(sentBack)})`,
  );

  await moving.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  await promptsSection.getByRole('button', { name: 'Copier le texte' }).click();
  await promptsSection.locator('[data-slot="code-block-copy"][data-state="copied"]').waitFor();
  const copied = await moving.evaluate(async () => navigator.clipboard.readText());

  check(
    unnamedPrompt?.includes('@latest votre-site -- ') === true &&
      namedPrompt?.includes('«\u00a0Cœur Été\u00a0»') === true &&
      copied === 'npm create -y figatellultimate@latest coeur-ete -- --locales fr --yes',
    `/: the prompts do not take the site’s name, or the copied command is wrong (${String(namedPrompt)}, ${copied})`,
  );

  await moving.locator('#ai > [data-slot="home-ai-ready"]').scrollIntoViewIfNeeded();

  const initialVerb = await moving.locator('[data-slot="ai-ready-verb"][data-state="active"]').textContent();

  // The streamer's face, round in the chat's corner, opens into the whole picture and goes back.
  const camera = moving.locator('[data-slot="ai-ready-camera"]');
  const picture = moving.locator('[data-slot="ai-ready-picture"]');
  const widthOf = async () => Math.round((await settled(moving, () => picture.boundingBox()))?.width ?? 0);
  const small = await widthOf();

  await camera.hover();
  const whole = await widthOf();

  await moving.mouse.move(0, 0);
  const back = await widthOf();
  const words = await moving.locator('[data-slot="ai-chat-box"]').boundingBox();
  const face = await camera.boundingBox();

  check(
    whole > small * 1.4 && back === small && (face?.y ?? 0) + (face?.height ?? 0) < (words?.y ?? 0),
    `/: the face in the chat does not open, close, or hides the box (${JSON.stringify({ small, whole, back })})`,
  );

  const slotBefore = await moving.locator('[data-slot="ai-ready-slot"]').boundingBox();

  await moving.waitForFunction((verb) => {
    const active = document.querySelector('[data-slot="ai-ready-verb"][data-state="active"]')?.textContent;

    return active !== undefined && active !== verb;
  }, initialVerb);
  const slotAfter = await moving.locator('[data-slot="ai-ready-slot"]').boundingBox();

  check(
    slotBefore !== null &&
      slotAfter !== null &&
      Math.abs(slotBefore.width - slotAfter.width) <= 0.5 &&
      Math.abs(slotBefore.height - slotAfter.height) <= 0.5,
    `/: AI-ready verb slot shifted size during rotation (${JSON.stringify(slotBefore)} → ${JSON.stringify(slotAfter)})`,
  );
  // The pretend chat types, sends and answers, always as tall, and goes on under the pointer.
  const chat = moving.locator('[data-slot="home-ai-chat"]');

  await chat.scrollIntoViewIfNeeded();
  const chatHeight = (await chat.boundingBox())?.height;

  await chat.locator('[data-slot="ai-chat-send"][data-ready="true"]').waitFor();
  await chat.locator('[data-slot="ai-chat-box"]').hover();
  const typed = await chat.textContent();

  const goesOn = await until(moving, async () => (await chat.textContent()) !== typed);

  await moving.mouse.move(0, 0);
  await chat.locator('[data-slot="ai-chat-line"][data-live="true"]').first().waitFor();

  const margins = await chat.evaluate((box) => {
    const thread = box.querySelector('[data-slot="ai-chat-list"]')?.getBoundingClientRect();
    const { left, right } = box.getBoundingClientRect();

    return [Math.round((thread?.left ?? 0) - left), Math.round(right - (thread?.right ?? 0))];
  });

  check(margins[0] === margins[1], `/: the pretend chat’s messages are not centered (${margins.join(' and ')} px)`);
  check(
    goesOn && (await chat.boundingBox())?.height === chatHeight,
    '/: the pretend chat stops under the pointer, or changes height',
  );
  await chat.locator('[data-slot="ai-chat-exchange"][data-last="true"] [data-slot="ai-word"]').first().hover();
  check(
    await chat.locator('[data-slot="ai-word"]:hover [data-slot="ai-critter"]').first().isVisible(),
    '/: a loud word of the pretend chat has no effect under the pointer',
  );
  await moving.mouse.move(0, 0);
  await moving.waitForTimeout(100);
  check(
    await chat
      .locator('[data-slot="ai-word-effect"]')
      .evaluateAll((effects) => effects.some((effect) => getComputedStyle(effect).visibility === 'visible')),
    '/: a loud word’s effect is cut short when the pointer leaves',
  );

  await moving.locator('#launch [data-slot="home-finale"]').scrollIntoViewIfNeeded();
  await moving.waitForSelector('#launch [data-slot="home-finale"][data-confetti-fired="true"]');
  await moving.waitForSelector('[data-slot="confetti"]', { state: 'attached' });
  await moving.waitForFunction(() => {
    const img = document.querySelector('#launch [data-slot="home-finale-portrait"] img');

    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
  });
  await moving.close();

  const still = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

  await still.goto(`${base}/`, { waitUntil: 'networkidle' });
  await still.waitForFunction(
    () => document.querySelector('[data-slot="corsicamon-parade"]')?.getAttribute('data-motion') === 'reduce',
  );
  await still.locator('#launch [data-slot="home-finale"]').scrollIntoViewIfNeeded();
  check(
    (await still.locator('[data-slot="corsicamon-walk"]').count()) === 0 &&
      (await still.locator('[data-slot="ai-ready-slot"]').count()) === 0 &&
      (await still.locator('#ai-ready-title').textContent()) === 'Swarm-moi ça comme xQc' &&
      (await still.locator('#launch [data-slot="home-finale"]').getAttribute('data-confetti-fired')) === 'false' &&
      (await still.locator('[data-slot="sunburst"]').count()) === 0 &&
      (await still.locator('[data-slot="home-cta-highlights"] li').count()) === 4,
    '/: a Corsicamon walks, AI-ready verbs rotate, closing confetti fired or hero sunburst renders for a reader who asks for less motion',
  );
  await still.close();
});

// On a large screen, the closing band once stopped short: the questions still showed above it at the end of the page.
scenario('Content', 'The closing band fills the end of the page', async (browser) => {
  const page = await browser.newPage();

  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });

    const top = async () =>
      page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });

        return Math.round(document.querySelector('#launch')?.getBoundingClientRect().top ?? NaN);
      });

    // The step bar, 54 pixels high, covers what is left.
    check(
      await until(page, async () => (await top()) <= 54),
      `/: at the end of the page, ${String(await top())}px show above the closing band at ${String(width)} × ${String(height)}`,
    );
  }

  await page.close();
});

// The button that slides under a still pointer once loaded and played its full-screen confetti in the middle of the scroll.
scenario('Effects', 'Scrolling past the call to action starts no confetti', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  const button = page.locator('#ai [data-slot="call-to-action-button"]');
  const confetti = page.locator('[data-slot="confetti-viewport"]');

  await button.evaluate((one) => {
    window.scrollTo({ top: one.getBoundingClientRect().top + window.scrollY - 850, behavior: 'instant' });
    one.addEventListener('pointerenter', () => {
      one.setAttribute('data-entered', '');
    });
  });
  await page.mouse.move(720, 450);

  for (let turn = 0; turn < 40; turn += 1) {
    await page.mouse.wheel(0, 20);
    await page.waitForTimeout(16);
  }

  const entered = await button.evaluate((one) => one.hasAttribute('data-entered'));
  const onTheWay = await confetti.count();

  await button.hover();

  const asked = await until(page, async () => (await confetti.count()) > 0);

  check(
    entered && onTheWay === 0 && asked,
    `/: the confetti plays as the page scrolls, or not on a real hover (${JSON.stringify({ entered, onTheWay, asked })})`,
  );
  await page.close();
});

// The chat's lines slide up as others come. The browser once followed one of them, and the page went up by itself.
scenario('Effects', 'The pretend chat leaves the page where it is', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  const seen = await page.evaluate(async () => {
    const list = document.querySelector('[data-slot="ai-chat-list"]');
    const prompts = document.querySelector('[data-slot="home-prompts"]');

    if (!list || !prompts) return null;

    // The end of the chat above, what follows it below.
    window.scrollTo({ top: window.scrollY + prompts.getBoundingClientRect().top - 300, behavior: 'instant' });
    await new Promise((resolve) => setTimeout(resolve, 300));

    const start = window.scrollY;
    const deadline = performance.now() + 20_000;
    const heights = new Set<number>();
    let moved = 0;

    // Long enough for several lines to come.
    while (heights.size < 6 && performance.now() < deadline) {
      await new Promise(requestAnimationFrame);
      heights.add(Math.round(list.getBoundingClientRect().height));
      moved = Math.max(moved, Math.abs(window.scrollY - start));
    }

    return { heights: heights.size, moved };
  });

  check(
    seen !== null && seen.heights >= 6 && seen.moved < 1,
    `/: the pretend chat scrolls the page (${JSON.stringify(seen)})`,
  );
  await page.close();
});

// The TV's clip, playing as the reader goes to another page, was cut dead too: its tape gives up in about a second.
scenario('Effects', 'The TV clip dies away over the next page', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  const seen = await page.evaluate(async () => {
    const tv = document.querySelector('[data-slot="home-hero-tv"]');
    const video = tv?.querySelector('video');
    const random = Math.random;
    const deadline = performance.now() + 20_000;
    const next = async () => new Promise(requestAnimationFrame);

    if (!tv || !video) return null;

    Math.random = () => 0;
    tv.querySelector<HTMLElement>('[data-slot="hero-tv-standby"]')?.click();
    Math.random = random;

    while (video.currentTime < 0.4 && performance.now() < deadline) await next();

    document.querySelector<HTMLElement>('[data-slot="call-to-action-button"]')?.click();

    while (video.isConnected && performance.now() < deadline) await next();

    const left = performance.now();
    let slowest = 1;
    let heardUntil = 0;

    while (performance.now() - left < 3000) {
      if (!video.paused && !video.muted) {
        heardUntil = performance.now() - left;
        slowest = Math.min(slowest, video.playbackRate);
      }

      await next();
    }

    return { heardUntil: Math.round(heardUntil), slowest, paused: video.paused, path: window.location.pathname };
  });

  check(
    seen !== null &&
      seen.path === '/docs/installation' &&
      seen.heardUntil > 600 &&
      seen.heardUntil < 2500 &&
      seen.slowest < 0.5 &&
      seen.paused,
    `/: the TV clip is cut by a change of page, or outlives it (${JSON.stringify(seen)})`,
  );
  await page.close();
});

for (const action of ['swipe', 'arrow'])
  scenario('Effects', `A card preview interrupted by ${action}`, async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    const deck = page.locator('[data-slot="cards-deck"]');
    const cards = deck.locator('[data-slot="cards-item"]');
    const preview = Promise.withResolvers<void>();

    // Delay lazy scripts until the reader has left the newly earned card.
    await page.route('**/*.js*', async (route) => {
      await preview.promise;
      await route.continue();
    });

    try {
      for (let line = 0; line < 3; line += 1)
        await page
          .locator('[data-slot="dialogue-panel"]')
          .nth(6)
          .evaluate((panel: HTMLElement) => {
            panel.click();
          });

      await cards.nth(12).and(page.locator(':not([inert])')).waitFor();
      await deck.scrollIntoViewIfNeeded();
      check((await deck.locator('[data-face="front"]').count()) === 0, '/: the preview was not delayed');

      if (action === 'arrow') {
        const controls = page.locator('[data-slot="home-cards"]');
        const next = controls.locator('[data-slot="cards-arrow"]').last();

        await next.focus();
        await page.keyboard.press('Enter');
        const announcement = await controls.locator('.sr-only[role="status"]').textContent();

        check(announcement?.startsWith('Carte 14 sur 16') === true, `/: arrow announced ${String(announcement)}`);
      } else {
        const box = await deck.boundingBox();

        if (!box) throw new Error('Missing deck');

        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;

        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x - 400, y, { steps: 12 });
        await page.mouse.up();
      }
    } finally {
      preview.resolve();
    }

    await cards.nth(12).locator('[data-slot="visits"]').waitFor({ state: 'attached' });
    check(await cards.nth(13).evaluate((item) => !item.hasAttribute('inert')), `/: a late preview undid the ${action}`);
    await page.close();
  });

scenario('Effects', 'Card labels and a reveal interrupted by the reader', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 844 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const deck = page.locator('[data-slot="home-cards"]');

  for (const size of ['100%', '200%']) {
    await page.evaluate((value) => {
      document.documentElement.style.fontSize = value;
    }, size);

    const labels = await deck.locator('[data-slot="card-listen"]').evaluateAll((buttons) =>
      buttons.map((button) => {
        const back = button.parentElement;

        return (
          button instanceof HTMLButtonElement &&
          back !== null &&
          button.offsetWidth <= back.clientWidth &&
          button.scrollWidth <= button.clientWidth + 1 &&
          button.scrollHeight <= button.clientHeight + 1 &&
          button.offsetTop + button.offsetHeight <= back.clientHeight + 1
        );
      }),
    );

    check(labels.length === 16 && labels.every(Boolean), `/: clipped card label at 320px with ${size} text`);
    const arrows = deck.locator('[data-slot="cards-arrow"]');

    await arrows.last().click();
    check(
      await deck
        .locator('[data-slot="cards-item"]')
        .nth(1)
        .evaluate((item) => !item.hasAttribute('inert')),
      `/: next card unreachable at 320px with ${size} text`,
    );
    await arrows.first().click();
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => localStorage.setItem('figatellultimate-home-cards', 'figatellu'));
  await page.reload({ waitUntil: 'networkidle' });
  const revealed = deck.locator('[data-face="front"]');

  check((await revealed.count()) === 1, '/: the initial card was not restored');
  await page.evaluate(() => {
    const save = Storage.prototype.setItem;

    Storage.prototype.setItem = function (key, value) {
      if (key === 'figatellultimate-home-cards') throw new DOMException('Full', 'QuotaExceededError');

      save.call(this, key, value);
    };
  });

  const speaker = page.locator('[data-slot="dialogue-panel"]').nth(6);

  for (let line = 0; line < 3; line += 1)
    await speaker.evaluate((panel: HTMLElement) => {
      panel.click();
    });

  await deck.locator('[data-slot="cards-deck"]').scrollIntoViewIfNeeded();
  check(await until(page, async () => (await revealed.count()) === 2), '/: a full store hides a newly earned card');

  // Interrupt the next slide at the exact frame the destination becomes interactive.
  await deck.evaluate((section) => {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      section.querySelectorAll<HTMLButtonElement>('[data-slot="cards-arrow"]')[1]?.click();
    });

    observer.observe(section, { subtree: true, attributes: true, attributeFilter: ['inert'] });
  });
  await speaker.evaluate((panel: HTMLElement) => {
    panel.click();
  });
  check(await until(page, async () => (await revealed.count()) === 3), '/: an arrow cancels an earned card');
  check(
    await deck
      .locator('[data-slot="cards-item"]')
      .nth(14)
      .evaluate((item) => !item.hasAttribute('inert')),
    '/: the interrupted slide ignored the arrow',
  );
  await page.close();
});

// Under the open character, a laptop shows the deck's title and little of its cards: the card waits to be seen.
scenario('Effects', 'A Corsicamon gives its card', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });

  const deck = page.locator('[data-slot="home-cards"]');
  const front = deck.locator('[data-slot="cards-item"]:not([inert])');
  // The deck's own: the chart on a card has one too.
  const status = deck.locator('.sr-only[role="status"]');
  const placed = async () => deck.evaluate((section) => [window.scrollY, section.clientHeight].join());

  const shows = async (title: string) =>
    until(
      page,
      async () =>
        (await front.locator('[data-face="front"]:not([data-turning]) h4').allTextContents()).join() === title,
    );

  await page.locator('#customize > h2').evaluate((heading) => {
    heading.scrollIntoView({ block: 'start' });
  });

  const before = await placed();

  // Pressed by script: when a click is tried again, Playwright scrolls, and the page seems moved by the card.
  const hear = async (rank: number, lines: number): Promise<void> => {
    for (let line = 0; line < lines; line += 1)
      await page
        .locator('[data-slot="dialogue-panel"]')
        .nth(rank)
        .evaluate((panel: HTMLElement) => {
          panel.click();
        });
  };

  await hear(6, 2);
  check((await status.textContent()) === '', '/: a Corsicamon gives a card before its last line but one');
  await hear(6, 1);
  check(
    await until(page, async () => (await status.textContent()) === 'Fiadone vous donne sa carte\u00a0: React'),
    '/: a Corsicamon does not give its card with its last line but one, or gives its bonus too soon',
  );
  check(await shows('React'), '/: the card of an opened Corsicamon waits for the deck to be in view');
  await hear(6, 1);
  check(
    await until(
      page,
      async () => (await status.textContent()) === 'Fiadone vous donne une carte bonus\u00a0: llms.txt',
    ),
    '/: an unlocked card is not announced to a screen reader',
  );
  check((await placed()) === before, `/: an unlocked card moves the page (${before} → ${await placed()})`);
  await deck.locator('[data-slot="cards-deck"]').scrollIntoViewIfNeeded();
  check(await shows('llms.txt'), '/: the bonus of an opened Corsicamon does not turn over after its card');
  await deck.getByRole('button', { name: 'Carte précédente' }).click();

  await front.getByRole('button', { name: 'Et le week-end' }).click();
  check(
    (await front.locator('[data-slot="visits"] li b').allTextContents()).join() === '1,6,5,4,3',
    '/: the component on the React card does not answer',
  );

  // Both at once: the bonus takes over, and the card before it is found turned.
  await hear(1, 4);
  await deck.locator('[data-slot="cards-deck"]').scrollIntoViewIfNeeded();
  check(await shows('Blocs de code'), '/: the bonus of a second Corsicamon does not turn over');

  const shownCode = async (): Promise<string> =>
    front.locator('[data-part="code"]').evaluate((sheet) => (sheet instanceof HTMLElement ? sheet.innerText : ''));

  check(!(await shownCode()).includes('```'), '/: the code block shows its Markdown first');
  await front.getByRole('button', { name: 'Voir le Markdown' }).click();
  check((await shownCode()).includes('```ts {"filename"'), '/: the code block does not show its Markdown');
  await front.getByRole('button', { name: 'Voir le rendu' }).click();
  check(!(await shownCode()).includes('```'), '/: the code block does not go back to its rendering');

  const speaking = page.locator('[data-slot="dialogue-panel"][data-active="true"]');

  await deck.getByRole('button', { name: 'Carte précédente' }).click();
  check(await shows('À votre goût'), '/: the card of a second Corsicamon does not turn over');
  check((await speaking.count()) === 1, '/: a control of the deck closes the open Corsicamon');
  await deck.locator('h3').click();
  check(await until(page, async () => (await speaking.count()) === 0), '/: a press beside the cards leaves it open');

  // The names of the settings once trembled as the font changed: each keeps its place in all three styles.
  const labels = async (): Promise<string> =>
    front.locator('[data-slot="brand-sheet"]').evaluate((sheet) => {
      const card = sheet.getBoundingClientRect();

      return [...sheet.querySelectorAll('dt, dd, dd > *')]
        .map((node) => node.getBoundingClientRect())
        .map(({ x, y, height }) => [x - card.x, y - card.y, height].map((side) => side.toFixed(1)).join(' '))
        .join();
    });

  const places = new Set<string>();

  for (const name of ['Framboise', 'Encre', 'Sapin']) {
    await front.getByRole('button', { name }).click();
    places.add(await labels());
  }

  check(places.size === 1, `/: the settings move when the style changes (${[...places].join(' | ')})`);

  for (let card = 0; card < 3; card += 1) await deck.getByRole('button', { name: 'Carte précédente' }).click();

  await front.getByRole('button', { name: 'Écouter Prisuttu' }).click();
  check(
    (await page.evaluate(() => document.activeElement?.textContent ?? '')).startsWith('Prisuttu'),
    '/: a secret card does not lead to its Corsicamon',
  );

  // Its top once stopped at the screen's own, under the bar of the steps.
  const isClear = async (): Promise<boolean> =>
    page.locator('[data-slot="home-dialogue"]').evaluate((section) => {
      const { top, bottom } = section.getBoundingClientRect();

      return top >= 80 && bottom <= window.innerHeight;
    });

  check(await until(page, isClear), '/: a secret card scrolls to a Corsicamon stuck to the top of the screen');
  await hear(7, 2);
  await deck.locator('[data-slot="cards-deck"]').scrollIntoViewIfNeeded();
  check(await shows('Open Graph'), '/: a secret card does not turn over once its Corsicamon talks');

  // The edge of the card beside, out of the deck's own box in the row, once let presses through.
  const place = async (): Promise<number> =>
    deck
      .locator('[data-slot="cards-item"]')
      .evaluateAll((items) => items.findIndex((item) => !item.hasAttribute('inert')));

  for (const look of ['maquis', 'scandola'] as const) {
    await pick(page, look);
    await deck.locator('[data-slot="cards-deck"]').scrollIntoViewIfNeeded();
    const rank = await place();

    const [ahead, beside] = await Promise.all([
      front.boundingBox(),
      deck
        .locator('[data-slot="cards-item"]')
        .nth((rank + 1) % 16)
        .boundingBox(),
    ]);

    const edge = (ahead?.x ?? 0) + (ahead?.width ?? 0);
    const piled = (beside?.x ?? 0) < edge;

    check(piled === (look === 'maquis'), `/ ${look}: the cards are not ${piled ? 'in a row' : 'piled up'}`);
    await page.mouse.click(piled ? edge + 20 : 1270, (ahead?.y ?? 0) + 180);
    check((await place()) === (rank + 1) % 16, `/ ${look}: a press on the edge of the next card does not bring it`);
    await deck.getByRole('button', { name: 'Carte précédente' }).click();
    check(await shows('Open Graph'), `/ ${look}: the previous card does not come back`);
  }

  const box = await front.boundingBox();
  const [x, y] = [(box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + 120];

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 150, y, { steps: 5 });
  await page.mouse.move(x + 320, y, { steps: 5 });
  await page.mouse.up();
  check(await shows('llms.txt'), '/: a swipe to the right does not bring the previous card back');

  const kept = await deck.locator('[data-face="front"]').count();

  await page.reload({ waitUntil: 'networkidle' });
  check(
    kept >= 5 && (await until(page, async () => (await deck.locator('[data-face="front"]').count()) === kept)),
    '/: the unlocked cards are lost on the next visit',
  );
  await page.close();
});

// The music was once cut dead by a change of page. Its last beat is repeated over the next one, then the player closes.
scenario('Effects', 'The music fades out over the next page', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;

    AudioBufferSourceNode.prototype.start = function (...when) {
      const kind = this.loop ? '__loops' : '__scratches';

      Reflect.set(window, kind, [...(Reflect.get(window, kind) ?? []), this]);

      start.apply(this, when);
    };
  });

  const heard = async () =>
    page.evaluate(() => {
      const loops = (Reflect.get(window, '__loops') ?? []) as AudioBufferSourceNode[];

      return { count: loops.length, beat: loops[1]?.buffer?.duration ?? null, state: loops[0]?.context.state ?? null };
    });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.locator('h1').click();
  await page.waitForSelector('[data-slot="home-bgm-toggle"][aria-pressed="true"][data-audio-loaded="true"]');
  // Read by the page itself: a new document would have lost it.
  await page.locator('[data-slot="call-to-action-button"]').first().click();
  await page.waitForURL('**/docs/installation');
  await until(page, async () => (await heard()).count === 2);

  const leaving = await heard();

  check(
    leaving.count === 2 && (leaving.beat ?? 1) < 0.4 && leaving.state === 'running',
    `/: the music is cut by a change of page (${JSON.stringify(leaving)})`,
  );
  check(
    await until(page, async () => (await heard()).state === 'closed'),
    '/: the music never ends after a change of page',
  );

  // Back in the middle of it, a scratch, then the very recording that was fading, without a click nor a scroll.
  const back = async () =>
    page.evaluate(() => {
      const loops = (Reflect.get(window, '__loops') ?? []) as AudioBufferSourceNode[];
      const scratches = (Reflect.get(window, '__scratches') ?? []) as AudioBufferSourceNode[];

      return {
        loops: loops.length,
        scratches: scratches.length,
        same: loops[2]?.buffer !== null && loops[2]?.buffer === loops[4]?.buffer,
        state: loops[4]?.context.state ?? null,
        on: document.querySelector('[data-slot="home-bgm-toggle"]')?.getAttribute('aria-pressed') ?? null,
      };
    });

  const lastTrack = async () => page.evaluate(() => localStorage.getItem('figatellultimate-home-track'));
  const before = await lastTrack();

  await page.goBack();
  check(
    await until(page, async () => (await back()).loops === 3 && (await back()).on === 'true'),
    '/: the music waits for a click when the visitor comes back from another page',
  );

  const after = await lastTrack();

  check(
    before !== null && after !== null && before !== after,
    `/: the same track is drawn twice in a row (${String(before)}, ${String(after)})`,
  );
  await page.locator('[data-slot="call-to-action-button"]').first().click();
  await page.waitForURL('**/docs/installation');
  await until(page, async () => (await back()).loops === 4);

  const calm = (await back()).scratches;

  await page.goBack();
  await until(page, async () => (await back()).on === 'true' && (await back()).loops === 5);

  const returned = await back();

  check(
    calm === 0 && returned.scratches === 1 && returned.same && returned.state === 'running' && returned.on === 'true',
    `/: coming back while the music fades does not scratch it back in (${JSON.stringify({ calm, ...returned })})`,
  );
  await page.close();
});

// The clip once played to its end however far the reader had scrolled. It is slowed down like a tape, its pitch falling,
// then snow, much softer from further away, then the TV as it was, ready for another go. Coming back to it stops nothing.
// Muted, it ends the same way, heard to the end.
scenario('Effects', 'The TV clip cut when it is scrolled away or muted', async (browser) => {
  for (const way of ['scroll', 'mute'] as const) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

    await page.goto(`${base}/`, { waitUntil: 'networkidle' });

    const seen = await page.evaluate(async (cut) => {
      const tv = document.querySelector<HTMLElement>('[data-slot="home-hero-tv"]');
      const video = tv?.querySelector('video');
      const random = Math.random;

      if (!tv || !video) return null;

      const modes: (string | undefined)[] = [];
      const led = tv.querySelector('[data-slot="hero-tv-led"]');
      const light = led && getComputedStyle(led);
      const green = light?.backgroundColor;
      const beacon: string[] = [];
      // The snow's sound is in no document: its volume is read as it starts, over the clip then after it.
      const snow: number[] = [];
      const play = HTMLAudioElement.prototype.play;

      HTMLAudioElement.prototype.play = async function () {
        if (this.src.endsWith('tv-noise.ogg')) snow.push(this.volume);

        return play.call(this);
      };

      new MutationObserver(() => {
        if (modes.at(-1) !== tv.dataset['mode']) modes.push(tv.dataset['mode']);
      }).observe(tv, { attributes: true });

      Math.random = () => 0;
      tv.querySelector<HTMLElement>('[data-slot="hero-tv-standby"]')?.click();
      Math.random = random;

      const deadline = performance.now() + 30_000;
      const next = async () => new Promise(requestAnimationFrame);

      while (video.currentTime < 0.3 && performance.now() < deadline) await next();

      // The tab is left for a moment, then found again: the clip waits.
      const leave = (hidden: boolean): void => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
        document.dispatchEvent(new Event('visibilitychange'));
      };

      leave(true);

      const leftAt = video.currentTime;

      await new Promise((resolve) => setTimeout(resolve, 400));

      const waited = video.paused && Math.abs(video.currentTime - leftAt) < 0.1;

      leave(false);

      while (video.currentTime < leftAt + 0.2 && performance.now() < deadline) await next();

      const resumed = !video.paused;
      const toggle = document.querySelector<HTMLElement>('[data-slot="home-bgm-toggle"]');

      if (cut === 'scroll') window.scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' });
      else {
        // The music may not have started: the sound is turned on, then off.
        if (toggle?.getAttribute('aria-pressed') === 'false') toggle.click();

        await next();
        toggle?.click();
        await next();
      }

      const left = performance.now();
      let back = false;
      let slowest = 1;
      let silenced = false;
      let tapeWaited = false;
      // The picture, sampled over time: it moves, and it is stuck now and then.
      const pictures: string[] = [];
      let sampledAt = 0;
      let keepsPitch = true;
      // The texts break down with the picture: those of the page give way to those drawn into it.
      let captioned = false;

      while (tv.dataset['mode'] !== 'standby' && performance.now() < deadline) {
        slowest = Math.min(slowest, video.playbackRate);
        silenced ||= tv.dataset['mode'] === 'intro' && video.muted;

        if (video.playbackRate < 0.9) keepsPitch = video.preservesPitch;

        captioned ||=
          tv.dataset['captions'] === 'painted' &&
          getComputedStyle(tv.querySelector('[data-slot="hero-tv-ticker"]') ?? tv).opacity === '0';

        const tape = tv.querySelector<HTMLCanvasElement>('canvas[data-slot="hero-tv-tape"]');

        if (tape && light) {
          const color = light.backgroundColor;

          if (
            (color === 'rgb(76, 158, 255)' || color === 'rgb(255, 66, 75)') &&
            light.boxShadow.includes(color) &&
            beacon.at(-1) !== color
          )
            beacon.push(color);
        }

        if (tape && performance.now() - sampledAt > 300) {
          sampledAt = performance.now();
          pictures.push(tape.toDataURL());
        }

        if (!back && performance.now() - left > 1500) {
          back = true;

          // Left in the middle of the tape too: neither its sound nor its slowing goes on meanwhile.
          leave(true);
          await next();

          const { currentTime, playbackRate } = video;

          await new Promise((resolve) => setTimeout(resolve, 600));
          tapeWaited =
            video.paused && Math.abs(video.currentTime - currentTime) < 0.1 && video.playbackRate === playbackRate;
          leave(false);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }

        await next();
      }

      const lasted = performance.now() - left;

      return {
        modes,
        snow,
        lasted,
        back,
        silenced,
        waited,
        tapeWaited,
        resumed,
        pictures: new Set(pictures).size,
        beacon,
        greenAgain: green === 'rgb(34, 197, 94)' && light?.backgroundColor === green && light.boxShadow.includes(green),
        tapeLeft: tv.querySelector('[data-slot="hero-tv-tape"]') !== null,
        sound: toggle?.getAttribute('aria-pressed'),
        slowest,
        keepsPitch,
        captioned,
        paused: video.paused,
        ended: video.ended,
        rate: video.playbackRate,
      };
    }, way);

    check(
      seen?.beacon[0] === 'rgb(76, 158, 255)' && seen.beacon.length >= 4 && seen.greenAgain,
      `/: the TV light and its glow must alternate blue and red during the ${way} cut and return to green (${JSON.stringify(seen?.beacon)})`,
    );
    check(
      seen?.modes.join(' ') === 'intro static standby' &&
        seen.slowest < 0.5 &&
        seen.snow.length === 2 &&
        Math.abs((seen.snow[0] ?? 0) / 4 - (seen.snow[1] ?? 0)) < 0.01 &&
        seen.back &&
        !seen.silenced &&
        seen.waited &&
        seen.tapeWaited &&
        seen.resumed &&
        seen.pictures > 5 &&
        !seen.tapeLeft &&
        (way === 'scroll' || seen.sound === 'false') &&
        seen.lasted > 5100 &&
        !seen.keepsPitch &&
        seen.captioned &&
        seen.paused &&
        !seen.ended &&
        seen.rate === 1,
      `/: the TV clip is not cut like a tape by a ${way} (${JSON.stringify(seen)})`,
    );
    await page.close();
  }
});

// A walker of the parade is caught, carried and dropped: it follows the pointer, frightened, its shadow below it, falls
// onto that shadow and goes on. Held at an edge of the screen, it scrolls the page. A plain click still reaches what it walks over.
scenario('Effects', 'A walker caught and dropped elsewhere', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // What loops, on which clock: the music, then the sound of the one held, 4.6 seconds long.
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;

    AudioBufferSourceNode.prototype.start = function (...when) {
      if (this.loop && (this.buffer?.duration ?? 0) < 5) Reflect.set(window, '__held', this.context);

      start.apply(this, when);
    };
  });

  const heldSound = async (state: string) =>
    until(page, async () =>
      page.evaluate((wanted) => {
        const context: unknown = Reflect.get(window, '__held');

        return context instanceof AudioContext && context.state === wanted;
      }, state),
    );

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.locator('#launch').scrollIntoViewIfNeeded();

  const figure = page.locator('[data-slot="corsicamon-parade"] [data-slot="corsicamon-walk-body"]').first();

  await figure.waitFor({ state: 'attached' });

  // In front of a link, in full view: the browser once dragged that link instead, and the walker was let go at once.
  const walk = await figure.evaluateHandle((element) => element.closest('[data-slot="corsicamon-walk"]'));

  const read = async () =>
    walk.evaluate((strip) => {
      const walker = strip?.firstElementChild;
      const body = strip?.querySelector('[data-slot="corsicamon-walk-body"]')?.getBoundingClientRect();
      const crossing = walker?.getAnimations()[0];

      return {
        x: (body?.left ?? 0) + (body?.width ?? 0) / 2,
        y: (body?.top ?? 0) + (body?.height ?? 0) / 2,
        height: body?.height ?? 0,
        gap: (strip?.getBoundingClientRect().bottom ?? 0) - (body?.bottom ?? 0),
        ground: strip?.getBoundingClientRect().bottom ?? 0,
        state: crossing?.playState,
        face: strip?.querySelector('[data-shown="true"]')?.getAttribute('src') ?? '',
      };
    });

  const overLink = await walk.evaluate((strip) => {
    const crossing = strip?.firstElementChild?.getAnimations()[0];
    const body = strip?.querySelector('[data-slot="corsicamon-walk-body"]');
    const link = document.querySelector('#launch a[href]');

    if (!(strip instanceof HTMLElement) || !crossing || !body || !link) return false;

    link.scrollIntoView({ block: 'center', behavior: 'instant' });
    crossing.pause();

    const duration = Number(crossing.effect?.getComputedTiming().duration);

    const centerAt = (share: number): number => {
      crossing.currentTime = duration * share;

      const { left, width } = body.getBoundingClientRect();

      return left + width / 2;
    };

    const target = link.getBoundingClientRect();
    const [early, late] = [centerAt(0.25), centerAt(0.75)];
    const x = target.left + target.width / 2;

    centerAt(0.25 + (0.5 * (x - early)) / (late - early));

    const box = body.getBoundingClientRect();
    const y = target.top + target.height / 2;

    strip.style.top = `${String(strip.offsetTop + y - (box.top + box.height / 2))}px`;

    return document.elementsFromPoint(x, y).some((one) => link.contains(one) || one === link);
  });

  check(overLink, '/: no link behind the walker to catch it in front of');

  const at = await read();

  const scrolled = async () => page.evaluate(() => window.scrollY);

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();

  // Over its trembling, one start; none is played as it is dropped.
  const starts = async () =>
    walk.evaluate(
      (strip) =>
        (strip?.querySelector('[data-slot="corsicamon-walk-body"]')?.getAnimations() ?? []).filter(
          ({ effect }) => effect instanceof KeyframeEffect && effect.getKeyframes().some((step) => 'transform' in step),
        ).length,
    );

  check((await starts()) === 1, '/: a caught walker does not start');

  // Held at the top of the screen, it scrolls the page up; brought back from the edge, it leaves it still.
  const arrival = await scrolled();

  await page.mouse.move(300, 4, { steps: 6 });
  await page.waitForFunction((from) => window.scrollY < from - 300, arrival);
  await page.mouse.move(300, 300, { steps: 6 });
  await frames(page, 2);

  const stopped = await scrolled();

  await frames(page, 12);

  const held = await read();
  const rested = await scrolled();

  check(
    rested === stopped,
    `/: a walker held away from the edges scrolls the page (${String(stopped)} to ${String(rested)})`,
  );

  check(await heldSound('running'), '/: a caught walker makes no sound');

  await page.mouse.up();
  check((await starts()) === 0, '/: a dropped walker starts again');
  check(await heldSound('suspended'), '/: a dropped walker is still heard');
  await page.waitForFunction((strip) => strip?.firstElementChild?.getAnimations()[0]?.playState === 'running', walk);

  const landed = await read();

  check(
    held.state === 'paused' &&
      /scared|shy/.test(held.face) &&
      Math.abs(held.x - 300) < held.height &&
      Math.abs(held.y - 300) < held.height &&
      held.gap > 20,
    `/: a caught walker does not follow the pointer above its shadow (${JSON.stringify(held)})`,
  );
  check(
    Math.abs(landed.ground - held.ground) < 2 && !/scared/.test(landed.face),
    `/: a dropped walker does not land on its shadow (${JSON.stringify({ held, landed })})`,
  );

  // In front of the navbar in its place at the page's top, behind the bar that follows the scroll after it.
  const layers = await walk.evaluate(async (strip) => {
    const body = strip?.querySelector('[data-slot="corsicamon-walk-body"]');
    const crossing = strip?.firstElementChild?.getAnimations()[0];

    if (!(strip instanceof HTMLElement) || !body || !crossing) return null;

    crossing.pause();
    crossing.currentTime = Number(crossing.effect?.getComputedTiming().duration) / 2;

    const inFront = async (y: number) => {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      strip.style.top = `${String(y - 60)}px`;

      const box = body.getBoundingClientRect();
      const stack = document.elementsFromPoint(box.left + box.width / 2, 30);
      const bar = stack.findIndex((one) => one.closest('[data-slot="navbar"], [data-slot="journey-bar"]') !== null);
      const walker = stack.indexOf(body);

      return bar === -1 || walker === -1 ? null : walker < bar;
    };

    return { top: await inFront(0), scrolled: await inFront(600), again: await inFront(0) };
  });

  check(
    layers?.top === true && layers.scrolled === false && layers.again === true,
    `/: a walker is not in front of the bars at the page's top only (${JSON.stringify(layers)})`,
  );
  await page.close();
});

scenario('Effects', 'Walkers follow their band when a question opens', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.locator('#launch').scrollIntoViewIfNeeded();

  const walker = await page.locator('[data-slot="corsicamon-walk"]').first().elementHandle();

  const read = async () =>
    page.evaluate((strip) => {
      const band = document.querySelector('#launch')?.getBoundingClientRect();
      const { top, bottom } = strip?.getBoundingClientRect() ?? { top: 0, bottom: 0 };

      return {
        out: strip?.isConnected !== true,
        band: Math.round((band?.top ?? 0) + window.scrollY),
        within: Math.round(top - (band?.top ?? 0)),
        inside: band !== undefined && top >= band.top - 1 && bottom <= band.bottom + 1,
      };
    }, walker);

  // Paused: it stays on the page however long the questions take.
  await page.evaluate((strip) => {
    strip?.firstElementChild?.getAnimations()[0]?.pause();
  }, walker);

  const start = await read();
  const bands = new Set([start.band]);

  check(!start.out && start.inside, `/: a walker starts out of its band (${JSON.stringify(start)})`);

  for (const rank of [0, 1, 1]) {
    await page
      .locator('[data-slot="question"]')
      .nth(rank)
      .evaluate((question) => {
        [...question.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')]
          .find((button) => button.closest('[inert]') === null && getComputedStyle(button).visibility !== 'hidden')
          ?.click();
      });
    await page.waitForTimeout(900);

    const now = await read();

    bands.add(now.band);
    check(
      now.inside && Math.abs(now.within - start.within) <= 1,
      `/: a question leaves a walker out of its band (${JSON.stringify([start, now])})`,
    );
  }

  check(bands.size > 1, '/: no question moved the band, so that nothing was checked');
  await page.close();
});

// The window's edge dragged left and right while they walk, then its height: where a walker is drawn, not only where its
// box is. Chromium went on drawing it where it was in the old window, out of a narrower one, and the text wrapping anew
// moved the scroll under it. Everything but the walkers is hidden, so that any pixel drawn is theirs.
scenario('Effects', 'Walkers stay in view while the window changes size', async (browser) => {
  for (const url of ['/', '/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass']) {
    for (const part of [0, 0.5]) {
      const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
      const reader = await browser.newPage();
      const walker = page.locator('[data-slot="corsicamon-walk"] > div').first();

      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
      // On the home page, they only walk in the closing band.
      await page.evaluate(
        (share) => {
          window.scrollTo({
            top: (document.documentElement.scrollHeight - window.innerHeight) * share,
            behavior: 'instant',
          });
        },
        url === '/' ? 1 - part / 50 : part,
      );
      await walker.waitFor({ state: 'attached' });
      await page.addStyleTag({
        content: `body * { visibility: hidden !important; }
          [data-slot='corsicamon-walk'] * { visibility: visible !important; }
          [data-slot='corsicamon-walk']:not(:first-child) * { visibility: hidden !important; }`,
      });
      // Slowed down, not paused: a paused crossing is drawn another way. From halfway, where it is in full view.
      await walker.evaluate((element) => {
        const [crossing] = element.getAnimations();

        if (crossing === undefined) return;

        crossing.currentTime = Number(crossing.effect?.getComputedTiming().duration ?? 0) / 2;
        crossing.updatePlaybackRate(0.01);
      });
      await frames(page, 10);

      const wrong: string[] = [];

      const look = async (): Promise<void> => {
        await frames(page, 10);
        const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
        const box = await walker.evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect);
        const image = (await page.screenshot()).toString('base64');
        const drawn = await reader.evaluate(drawnBox, image);
        const at = `${String(width)}×${String(height)}`;

        if (drawn === null) wrong.push(`${at}: not drawn, its box from ${box.left.toFixed(0)}`);
        else if (Math.abs((drawn.left + drawn.right) / 2 - (box.left + box.right) / 2) > box.width / 3)
          wrong.push(
            `${at}: drawn from ${String(drawn.left)} to ${String(drawn.right)}, its box ${box.left.toFixed(0)}`,
          );
        else if (box.top < -1 || box.bottom > height + 1)
          wrong.push(`${at}: cut, from ${box.top.toFixed(0)} to ${box.bottom.toFixed(0)}`);
      };

      const drag = async (from: number, to: number): Promise<void> => {
        for (let width = from; width !== to; width += Math.sign(to - from) * 20)
          await page.setViewportSize({ width, height: 900 });

        await page.setViewportSize({ width: to, height: 900 });
        await look();
      };

      await look();
      await drag(1400, 900);
      await drag(900, 500);
      await drag(500, 1100);
      await drag(1100, 600);
      await drag(600, 1400);
      await page.setViewportSize({ width: 1400, height: 560 });
      await look();

      check(wrong.length === 0, `${url} (scrolled by ${String(part)}): a walker left the screen: ${wrong.join('; ')}`);

      // The reader scrolling on, the layout settled: the walker stays in the page, as its text does.
      const before = await settled(page, () => walker.evaluate((element) => element.getBoundingClientRect().top));

      // Up from the bottom of the home page, whose height decides what is left under it.
      const moved = await page.evaluate(
        (distance) => {
          const from = window.scrollY;

          window.scrollBy(0, distance);

          return window.scrollY - from;
        },
        url === '/' ? -300 : 300,
      );

      await frames(page);
      const after = await walker.evaluate((element) => element.getBoundingClientRect().top);

      check(
        Math.abs(moved) > 100 && Math.abs(before - moved - after) < 2,
        `${url} (scrolled by ${String(part)}): a walker followed the reader instead of the page (${String(moved)} pixels)`,
      );
      await page.close();
      await reader.close();
    }
  }
});

// What a press folds and unfolds, where nobody can press: the questions need scripts, and paper has neither.
scenario('Content', 'Folded text without scripts and on paper', async (browser) => {
  const answers = '[data-slot="question-back"]';
  const callout = 'details[data-slot="callout"]:not([open]) [data-slot="callout-content"]';

  for (const [reader, path, folded, options] of [
    ['without scripts', '/', answers, { javaScriptEnabled: false }],
    ['on paper', '/', answers, {}],
    ['on paper', '/docs/content', callout, {}],
  ] as const) {
    const page = await browser.newPage(options);

    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });

    if (reader === 'on paper') await page.emulateMedia({ media: 'print' });

    const parts = await page.locator(folded).all();
    const hidden: number[] = [];

    for (const [index, part] of parts.entries())
      if (!(await part.isVisible()) || ((await part.boundingBox())?.height ?? 0) < 10) hidden.push(index + 1);

    check(parts.length > 0, `${path}: nothing folded to read ${reader}`);
    check(hidden.length === 0, `${path} ${reader}: ${String(hidden.length)} of ${String(parts.length)} still folded`);
    await page.close();
  }
});

scenario('Effects', 'Castagna follows the motion preference', async (browser) => {
  const url = '/blog/maquis/corsicamon/evolving-castagna-without-spilling-your-kvass';
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  const stroll = page.locator('[data-slot="castagna-stroll"]');
  const walker = stroll.locator('[data-slot="corsicamon-walk"]');

  await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
  await walker.waitFor();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stroll.and(page.locator('[data-motion="reduce"]')).waitFor({ state: 'attached' });
  check((await walker.count()) === 0, `${url}: Castagna kept walking after reduced motion was requested`);
  await page.close();
});

// The Corsicamons (`components/content/corsicamon.tsx`, `questions.tsx`): a mini stands above its answer, both starting
// at the text's edge, its face 72 pixels, never less, before its bubble, at every width; the home page's questions
// turn over, every answer in the page and hidden until its question is pressed, then alone in sight until the card is
// turned back, the question with no tap highlight and each face on its own layer (iOS flashes them otherwise);
// on a phone, every question's bubble is as wide as the others. A documentation page ends on its recap, a big one
// centered under its bubble, its caption under it, the pager after it. Every sprite loads, resized by next/image, and
// on a computer each pointer entry replays a face's wobble from its start.
scenario('Content', 'Corsicamon layout and questions that turn over', async (browser) => {
  const misplaced: string[] = [];

  const facesLoaded = async (page: Page): Promise<void> => {
    // Lazy sprites load as they come into view.
    await page.evaluate(async () => {
      for (const sprite of document.querySelectorAll('[data-slot="corsicamon-sprite"]')) {
        sprite.scrollIntoView();
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    });
    // Those of the answers load as their card turns.
    await page.waitForFunction(() =>
      [...document.querySelectorAll('[data-slot="corsicamon-sprite"]')].every(
        (sprite) =>
          (sprite instanceof HTMLImageElement && sprite.complete) || getComputedStyle(sprite).visibility === 'hidden',
      ),
    );
  };

  const facesOf = async (page: Page): Promise<string[]> =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="corsicamon-sprite"]')].flatMap((sprite, index) => {
        if (getComputedStyle(sprite).visibility === 'hidden') return [];

        const { width, height } = sprite.getBoundingClientRect();
        const size = `${String(Math.round(width))}x${String(Math.round(height))}`;

        const resized =
          sprite instanceof HTMLImageElement &&
          sprite.naturalWidth > 0 &&
          sprite.currentSrc.includes('/_next/image?url=');

        const mini = sprite.closest('[data-corsicamon="big"]') === null;
        const hitbox = sprite.closest('[data-slot="corsicamon-face"]')?.getBoundingClientRect();

        const extraWidth =
          !mini && sprite instanceof HTMLImageElement && sprite.naturalHeight > 0 && hitbox !== undefined
            ? hitbox.width - Math.min(width, (height * sprite.naturalWidth) / sprite.naturalHeight)
            : 0;

        return [
          ...(size === '72x72' || !mini ? [] : [`face #${String(index + 1)} ${size}`]),
          ...(resized ? [] : [`face #${String(index + 1)} not loaded through next/image`]),
          ...(extraWidth <= 4
            ? []
            : [`face #${String(index + 1)} has ${String(Math.round(extraWidth))}px extra hover width`]),
        ];
      }),
    );

  for (const [device, width] of [
    ['desktop', 1280],
    ['phone', 390],
  ] as const) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });

    await page.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });
    await facesLoaded(page);

    const minis = await page.evaluate(() =>
      [...document.querySelectorAll('[data-corsicamon="mini"]')].map((element) => {
        const box = element.getBoundingClientRect();
        const answer = element.nextElementSibling?.getBoundingClientRect();
        const face = element.querySelector('[data-slot="corsicamon-face"]')?.getBoundingClientRect();
        const bubble = element.querySelector('[data-slot="corsicamon-bubble"]')?.getBoundingClientRect();

        return {
          aligned: Math.abs((face?.left ?? Infinity) - (answer?.left ?? -Infinity)) <= 1,
          above: (answer?.top ?? -Infinity) >= box.bottom - 1,
          faceFirst: (face?.right ?? Infinity) <= (bubble?.left ?? -Infinity),
        };
      }),
    );

    check(minis.length > 0, `/docs/installation (${device}): no mini Corsicamon to check`);

    for (const [index, mini] of minis.entries()) {
      const name = `/docs/installation ${device} mini #${String(index + 1)}`;

      if (!mini.aligned) misplaced.push(`${name}: not aligned with its answer`);

      if (!mini.above) misplaced.push(`${name}: not above its answer`);

      if (!mini.faceFirst) misplaced.push(`${name}: its face not before its bubble`);
    }

    misplaced.push(...(await facesOf(page)).map((fault) => `/docs/installation ${device}: ${fault}`));

    const recap = await page.evaluate(() => {
      const figure = document.querySelector('[data-corsicamon="big"]');

      const box = (slot: string): DOMRect | undefined =>
        figure?.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();

      const bubble = box('corsicamon-bubble');
      const sprite = box('corsicamon-sprite');
      const caption = box('corsicamon-caption');
      const pager = document.querySelector('[data-slot="pager"]')?.getBoundingClientRect();
      const middle = (rect: DOMRect | undefined): number => (rect ? rect.left + rect.width / 2 : NaN);

      return {
        found: figure !== null && bubble !== undefined && sprite !== undefined && caption !== undefined,
        stacked:
          (bubble?.bottom ?? Infinity) <= (sprite?.top ?? -Infinity) + 1 &&
          (sprite?.bottom ?? Infinity) <= (caption?.top ?? -Infinity) + 1,
        centered: Math.abs(middle(bubble) - middle(sprite)) <= 2 && Math.abs(middle(caption) - middle(sprite)) <= 2,
        beforePager: (caption?.bottom ?? Infinity) <= (pager?.top ?? -Infinity),
      };
    });

    if (!recap.found) misplaced.push(`/docs/installation ${device}: no recap with its bubble, sprite and caption`);

    if (!recap.stacked) misplaced.push(`/docs/installation ${device}: the recap not bubble, sprite, then caption`);

    if (!recap.centered) misplaced.push(`/docs/installation ${device}: the recap's parts not centered on each other`);

    if (!recap.beforePager) misplaced.push(`/docs/installation ${device}: the pager not after the recap`);

    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await facesLoaded(page);
    const question = page.locator('[data-slot="question-front"] > button').first();
    const answer = page.locator('[data-slot="question-back"]').first();

    const before = await page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="question-back"]')].map((element) => ({
        hidden: getComputedStyle(element).visibility === 'hidden',
        words: (element.textContent ?? '').trim().length > 0,
      })),
    );

    check(before.length >= 5, `/ (${device}): ${String(before.length)} frequently asked questions, expected 5 or more`);

    if (!before.every(({ hidden, words }) => hidden && words))
      misplaced.push(`/ ${device}: an answer shown before its question is pressed, or missing from the page`);

    const settled = async (): Promise<void> => {
      await answer.evaluate(async ({ parentElement: card }) => {
        const turning = [card, ...(card?.children ?? [])].flatMap((element) => element?.getAnimations() ?? []);

        await Promise.all(turning.map(async (animation) => animation.finished));
      });
    };

    const looks = await page.evaluate(() => {
      const trigger = document.querySelector('[data-slot="question-front"] > button');
      const face = trigger?.querySelector('[data-slot="corsicamon-face"]');

      const bubbles = [...document.querySelectorAll('[data-slot="question-front"] [data-slot="corsicamon-bubble"]')];

      const widths = new Set(bubbles.map((bubble) => Math.round(bubble.getBoundingClientRect().width)));

      return {
        highlight: trigger === null ? '' : getComputedStyle(trigger).getPropertyValue('-webkit-tap-highlight-color'),
        layer: face === null || face === undefined ? '' : getComputedStyle(face).willChange,
        widths: widths.size,
      };
    });

    if (looks.highlight !== 'rgba(0, 0, 0, 0)')
      misplaced.push(`/ ${device}: a question has a tap highlight (${looks.highlight})`);

    if (looks.layer !== 'transform') misplaced.push(`/ ${device}: a question's face is not on its own layer`);

    if (device === 'phone' && looks.widths !== 1)
      misplaced.push(`/ phone: the questions' bubbles have ${String(looks.widths)} widths, expected one`);

    await question.click();

    const turns = await answer.evaluate(({ parentElement: card }) =>
      (card?.getAnimations() ?? []).some(({ effect }) =>
        (effect instanceof KeyframeEffect ? effect.getKeyframes() : []).some((frame) =>
          String(frame['transform']).includes('rotateX'),
        ),
      ),
    );

    if (await question.evaluate((button) => button.closest('[inert]') === null))
      misplaced.push(`/ ${device}: the departing question can take focus during a turn`);

    if (!turns) misplaced.push(`/ ${device}: a card does not turn over as an animation`);

    await settled();

    if (
      (await answer.locator(':scope > button').getAttribute('aria-expanded')) !== 'true' ||
      !(await answer.isVisible()) ||
      (await question.isVisible())
    )
      misplaced.push(`/ ${device}: pressing a question does not leave its answer alone in sight`);

    const given = await page.evaluate(() => {
      const box = (slot: string) =>
        document.querySelector(`[data-slot="question-back"] ${slot}`)?.getBoundingClientRect();

      const whole = box('[data-slot="corsicamon-sprite"]');
      const bubble = box('[data-slot="question-words"] [data-slot="corsicamon-bubble"]');

      if (whole === undefined || bubble === undefined) return 'missing';

      return bubble.left >= whole.right ? 'beside' : bubble.bottom <= whole.top ? 'above' : 'overlapping';
    });

    if (given !== (device === 'phone' ? 'above' : 'beside'))
      misplaced.push(`/ ${device}: an opened answer ${given}, not in the bubble of its whole Corsicamon`);

    // Opening another card turns this one back, and the page goes to the one pressed, whole in the window, even when a
    // trackpad still sends a little scrolling after the press.
    const second = page.locator('[data-slot="question-front"] > button').nth(1);

    await second.click();

    if (device === 'desktop') await page.mouse.wheel(0, 3);

    await page.waitForTimeout(1000);
    const opened = page.locator('[data-slot="question"][data-open="true"]');
    const place = await opened.first().boundingBox();
    const below = (page.viewportSize()?.height ?? 0) - (place?.y ?? 0) - (place?.height ?? 0);

    if ((await opened.count()) !== 1 || (await answer.isVisible()) || (place?.y ?? -1) < 0 || below < 0)
      misplaced.push(`/ ${device}: two cards open at once, or the one pressed out of sight (${JSON.stringify(place)})`);

    await question.click();
    await settled();

    // Turned back with the keyboard: the focus is already on the button that does it, then again on the question's.
    await page.keyboard.press('Enter');
    await settled();

    if (
      (await question.getAttribute('aria-expanded')) !== 'false' ||
      (await answer.isVisible()) ||
      !(await question.evaluate((element) => element === document.activeElement))
    )
      misplaced.push(`/ ${device}: a card does not turn back on its question`);

    await question.click();
    await settled();

    misplaced.push(...(await facesOf(page)).map((fault) => `/ ${device}: ${fault}`));

    if (device === 'desktop') {
      const face = page.locator('[data-slot="corsicamon-face"]').nth(1);

      const playing = async (): Promise<number> =>
        face.evaluate((element) => {
          const time = element.getAnimations().find((animation) => animation.playState === 'running')?.currentTime;

          return typeof time === 'number' ? time : -1;
        });

      await face.hover();
      await page.mouse.move(0, 0);
      await face.hover();
      const replayed = await playing();

      if (replayed < 0 || replayed > 200)
        misplaced.push(`desktop: a hovered face does not replay its wobble (${String(replayed)})`);
    }

    await page.close();
  }

  check(misplaced.length === 0, `Corsicamons misplaced: ${misplaced.join('; ')}`);
});

// At the end of a page, the appearance changed from its dialog: the wide table of contents (sticky) stays on screen
// while each change plays, whichever it is, and closing the dialog leaves the reader where they were.
scenario('Navigation', 'Appearance changes preserve reading position', async (browser) => {
  const lost: string[] = [];

  for (const [change, option] of [
    ['brightness', 'Sombre'],
    ['layout', 'Plein'],
    ['palette', 'Calanque'],
  ] as const) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    const position = (): Promise<{ y: number; fromEnd: number }> =>
      page.evaluate(() => {
        const { scrollHeight, clientHeight } = document.documentElement;
        const y = Math.round(window.scrollY);

        return { y, fromEnd: scrollHeight - clientHeight - y };
      });

    await page.goto(`${base}/docs/tailwind`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    const bottom = await page.evaluate(() => Math.round(window.scrollY));

    // Clicked as a reader does, the page left where it is (a locator's click scrolls to the header's button).
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('header [data-slot="appearance-trigger"]')?.click();
    });
    await page.getByRole('dialog').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: option, exact: true }).click();
    const tops: number[] = [];

    // Sampled while the change plays (its view transition), then once it is over.
    for (let sample = 0; sample < 20; sample++) {
      tops.push(
        await page.evaluate(() =>
          Math.round(document.querySelector('[data-slot="toc"]')?.getBoundingClientRect().top ?? Number.NaN),
        ),
      );
      await frames(page, 6);
    }

    await page.getByRole('dialog').getByRole('button', { name: option, exact: true, pressed: true }).waitFor();
    await page.waitForFunction(
      () =>
        !document.documentElement.hasAttribute('data-theme-switch') &&
        !document.documentElement.hasAttribute('data-site-theme-switch') &&
        !document.documentElement.hasAttribute('data-site-palette-switch'),
    );
    const open = await position();

    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.locator('header [data-slot="appearance-trigger"]:focus').waitFor({ state: 'attached' });
    // Let the browser lay out the document again after the scrollbar returns.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );
    const after = await position();

    if (tops.some((top) => !(top >= 0 && top < 900)))
      lost.push(`${change}: the table of contents at ${tops.join(',')}`);

    // Restoring the scrollbar can change the document height while the reader stays in place near the footer.
    if (after.fromEnd !== open.fromEnd || open.y < bottom / 2)
      lost.push(
        `${change}: closing the dialog moved from ${String(open.fromEnd)}px to ${String(after.fromEnd)}px from the end (${String(open.y)}px to ${String(after.y)}px from the top)`,
      );

    await page.close();
  }

  check(lost.length === 0, `/docs/tailwind, at its end: ${lost.join('; ')}`);
});

// At the end of a page, the search opened then closed: the reader stays where they were, never taken back up to the
// header's button.
scenario('Search', 'Closing search preserves reading position', async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto(`${base}/docs/tailwind`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  const bottom = await page.evaluate(() => Math.round(window.scrollY));

  await page.evaluate(() => {
    document.querySelector<HTMLElement>('header [data-slot="search-dialog-trigger"]')?.click();
  });
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  const after = await page.evaluate(() => Math.round(window.scrollY));

  check(after === bottom, `/docs/tailwind: closing the search scrolled from ${String(bottom)} to ${String(after)}`);
  await page.close();
});

// A section's desktop pagination (`/docs`), a chunk of its own: fetched on a desktop, never on a phone, which
// scrolls through the batches instead and hides the pagination its HTML holds.
scenario('Listings', 'Desktop-only pagination code', async (browser) => {
  for (const [url, device, viewport, expected] of ['/docs', LISTING].flatMap(
    (path) =>
      [
        [path, 'phone', { width: 390, height: 844 }, false],
        [path, 'desktop', { width: 1280, height: 800 }, true],
      ] as const,
  )) {
    const page = await browser.newPage({ viewport, isMobile: device === 'phone', hasTouch: device === 'phone' });
    const fetched: Promise<boolean>[] = [];

    page.on('response', (response) => {
      if (response.url().endsWith('.js'))
        fetched.push(
          response.text().then(
            (code) => code.includes('page-select-trigger'),
            () => false,
          ),
        );
    });
    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    const pagination = (await Promise.all(fetched)).some(Boolean);

    check(
      pagination === expected,
      `${url} on a ${device}: the desktop pagination's chunk ${pagination ? 'fetched' : 'never fetched'}`,
    );
    await page.close();
  }
});

scenario('Listings', 'Responsive controls follow the effective batch mode', async (browser) => {
  // Before hydration the pagination waits hidden, which scrolling replaces; without scripts it is all there is.
  for (const scripts of [true, false]) {
    const initial = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: scripts });

    await initial.route('**/*.js', (route) => route.abort());
    await initial.goto(`${base}/docs`);

    const hidden = await initial
      .locator('[data-slot="pagination"]')
      .first()
      .evaluate((element) => getComputedStyle(element).display === 'none');

    check(
      hidden === scripts,
      `/docs on a phone ${scripts ? 'before hydration' : 'without scripts'}: pagination ${hidden ? 'hidden' : 'shown'}`,
    );
    await initial.close();
  }

  const customResponsive = await browser.newPage({ viewport: { width: 550, height: 800 } });

  await customResponsive.goto(`${base}/docs`, { waitUntil: 'networkidle' });
  await customResponsive
    .locator('[data-slot="section-list"][data-batch-mode]')
    .first()
    .evaluate((element) => {
      // The component test resolves a custom `(max-width: 30rem)` query to this state; here the real theme consumes it.
      element.setAttribute('data-batch-mode', 'paged');
      const pagination = document.createElement('nav');

      pagination.setAttribute('data-slot', 'pagination');
      element.append(pagination);
    });
  check(
    await customResponsive
      .locator('[data-slot="pagination"]')
      .first()
      .evaluate((element) => getComputedStyle(element).display !== 'none'),
    '/docs at 550px with a 30rem phone query: the effective paged mode keeps pagination visible',
  );
  await customResponsive.close();
});

// A phone in landscape, as short as a screen gets: the appearance's dialog and the search's within the screen, their
// last choice or result reached by scrolling inside them, never the page.
scenario('Accessibility', 'Dialogs fit landscape phones', async (browser) => {
  for (const [width, height] of [
    [667, 375],
    [852, 393],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
    const page = await context.newPage();

    const reachable = async (frame: string, item: string): Promise<string> =>
      page.evaluate(
        ([frameSlot, itemSlot]) => {
          const dialog = document.querySelector(`[data-slot="${frameSlot}"]`);
          const last = [...document.querySelectorAll(`[data-slot="${frameSlot}"] [data-slot="${itemSlot}"]`)].at(-1);

          if (dialog === null || last === undefined) return `no ${itemSlot}`;

          const box = dialog.getBoundingClientRect();

          if (box.top < -1 || box.bottom > window.innerHeight + 1)
            return `past the screen (${String(Math.round(box.bottom))})`;

          last.scrollIntoView({ block: 'nearest' });
          const reached = last.getBoundingClientRect();

          return reached.top >= box.top - 1 && reached.bottom <= Math.min(box.bottom, window.innerHeight) + 1
            ? ''
            : `its last ${itemSlot} out of reach`;
        },
        [frame, item] as const,
      );

    await page.goto(`${base}/docs`, { waitUntil: 'networkidle' });
    await page.locator('header [data-slot="appearance-trigger"]').tap();
    await page.getByRole('dialog').waitFor();
    const appearance = await reachable('appearance-dialog', 'appearance-option');

    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.locator('header [data-slot="search-dialog-trigger"]').tap();
    await page.locator('[data-slot="search-box-input"]').fill('registre');
    await page.locator('[data-slot="search-box-result"]').first().waitFor();
    const search = await reachable('search-dialog-content', 'search-box-result');

    check(
      appearance === '' && search === '',
      `${String(width)}×${String(height)}: the appearance's dialog ${appearance || 'fine'}, the search's ${search || 'fine'}`,
    );
    await context.close();
  }
});

// A phone's scroll-loaded lists, left by their last link and back: the next page opened at its top, then the list as
// the reader left it, its batches and their place.
scenario('Navigation', 'Back restores mobile batches and scroll', async (browser) => {
  for (const [url, item, link] of [
    ['/archive', '[data-slot="archive-post"]', '[data-slot="archive-link"]'],
    ['/docs', '[data-slot="folder-list"] > li', '[data-slot="folder-list"] [data-slot="entry-card-link"]'],
    ['/blog/maquis', '[data-slot="folder-section"]', '[data-slot="folder-section"] h2 a'],
  ] as const) {
    const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
    const prerendered = await browser.newPage({ ...phone, javaScriptEnabled: false });

    await prerendered.goto(`${base}${url}`, { waitUntil: 'load' });
    const first = await prerendered.locator(item).filter({ visible: true }).count();

    await prerendered.close();

    if (first === 0) throw new Error(`${url}: no prerendered items before loading mobile batches`);

    const page = await browser.newPage(phone);
    const count = (): Promise<number> => page.evaluate((selector) => document.querySelectorAll(selector).length, item);

    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

    await page
      .waitForFunction(
        ([selector, minimum]) => {
          if (document.querySelectorAll(selector).length >= minimum) return true;

          // Scrolling to the document's end can overshoot the sentinel, which sits above the footer.
          document
            .querySelector('[data-slot="section-list-status"]')
            ?.scrollIntoView({ block: 'center', behavior: 'instant' });

          return false;
        },
        [item, first * 3] as const,
      )
      .catch(async (cause: unknown) => {
        throw new Error(`${url}: loaded ${String(await count())} mobile items, expected ${String(first * 3)}`, {
          cause,
        });
      });

    // The next batch can append links between scrolling and tapping, so capture a single destination.
    const href = await page.locator(link).last().getAttribute('href');

    if (href === null) throw new Error(`${url}: the last link has no destination`);

    const target = page.locator(`${link}[href=${JSON.stringify(href)}]`);

    await target.scrollIntoViewIfNeeded();
    const left = { count: await count(), y: await page.evaluate(() => Math.round(window.scrollY)) };

    await recordScroll(page);
    await target.tap();
    await page.waitForURL(new URL(href, base).href);
    await page.waitForLoadState('networkidle');
    const forward = await stopScroll(page);
    const opened = await page.evaluate(() => Math.round(window.scrollY));

    await recordScroll(page);
    await page.goBack();
    await page
      .waitForFunction(([selector, expected]) => document.querySelectorAll(selector).length >= expected, [
        item,
        left.count,
      ] as const)
      .catch(async (cause: unknown) => {
        throw new Error(`${url}: Back restored ${String(await count())} mobile items, expected ${String(left.count)}`, {
          cause,
        });
      });
    await page
      .waitForFunction((y) => Math.abs(window.scrollY - y) <= 2, left.y)
      .catch(async (error: unknown) => {
        const restored = await page.evaluate(() => Math.round(window.scrollY));

        throw new Error(`${url}: Back scrollY was ${String(restored)}px, expected ${String(left.y)}px (±2px)`, {
          cause: error,
        });
      });
    const back = await stopScroll(page);

    check(
      left.count > first && opened === 0,
      `${url} on a phone: ${String(left.count)} items after scrolling (from ${String(first)}), the page opened at ${String(opened)}`,
    );
    check(
      !forward.some((frame) => frame.path === url && frame.y === 0),
      `${url} on a phone: the list flashed at the top before the next page`,
    );
    check(
      !back.some((frame) => frame.path === url && frame.y === 0),
      `${url} on a phone: Back flashed the restored list at the top`,
    );
    await page.close();
  }
});

// A listing's gear, wrapped by its whirl: drawn at its size, never collapsed to nothing.
scenario('Listings', 'Listing filter trigger size', async (_browser, open) => {
  const page = await open(LISTING);

  const size = await page.evaluate(() => {
    const box = document.querySelector('[data-slot="listing-options-icon"] svg')?.getBoundingClientRect();

    return box === undefined ? 0 : Math.min(box.width, box.height);
  });

  check(size >= 16, `${LISTING}: the listing options' gear drawn ${String(size)}px wide`);
  await page.close();
});

// A long listing's ellipsis: its menu of hidden pages within the screen, scrolling, the arrows moving through its
// pages, each one reached in sight; on a desktop and a phone, there on an address with a page in it.
scenario('Listings', 'Pagination menu size and keyboard access', async (browser) => {
  for (const [width, url] of [
    [1280, '/blog/empire/registry'],
    [390, '/blog/empire/registry/page/2'],
  ] as const) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });

    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    await page.locator('[data-slot="pagination-ellipsis"]:visible').first().click();
    const menu = page.locator('[data-slot="pagination-ellipsis-content"]');

    await menu.waitFor();
    const reached: string[] = [];
    const scrollSteps: number[] = [];

    for (let press = 0; press < 12; press += 1) {
      const before = await page.evaluate(() => ({
        text: document.activeElement?.textContent ?? '',
        scrollTop: document.querySelector('[data-slot="pagination-ellipsis-content"]')?.scrollTop ?? 0,
      }));

      await page.keyboard.press('ArrowDown');
      // At a reader's pace: the focus moved before the next key.
      await page.waitForFunction((previous) => (document.activeElement?.textContent ?? '') !== previous, before.text);

      const after = await page.evaluate(() => {
        const focused = document.activeElement;
        const container = document.querySelector('[data-slot="pagination-ellipsis-content"]');
        const frame = container?.getBoundingClientRect();
        const box = focused?.getBoundingClientRect();
        const seen = frame !== undefined && box !== undefined && box.top >= frame.top && box.bottom <= frame.bottom;

        return {
          text: `${focused?.textContent ?? ''}${seen ? '' : ' (out of sight)'}`,
          scrollTop: container?.scrollTop ?? 0,
          itemHeight: box?.height ?? 0,
        };
      });

      reached.push(after.text);

      const delta = after.scrollTop - before.scrollTop;

      if (delta > 0 && after.itemHeight > 0 && delta > after.itemHeight * 1.5) scrollSteps.push(Math.round(delta));
    }

    const fits = await menu.evaluate(
      (element) =>
        element.getBoundingClientRect().bottom <= window.innerHeight && element.scrollHeight > element.clientHeight,
    );

    check(fits, `${url} at ${String(width)}px: the ellipsis's menu past the screen, or not scrolling`);
    check(
      new Set(reached).size === reached.length && reached.every((page) => !page.includes('out of sight')),
      `${url} at ${String(width)}px: the arrows through the ellipsis's menu reached ${reached.join(', ')}`,
    );
    check(
      scrollSteps.length === 0,
      `${url} at ${String(width)}px: ArrowDown in the ellipsis's menu jumped by ${scrollSteps.join(', ')}px`,
    );
    await page.close();
  }
});

// Regression check: opening a filtered split-index listing must not collapse `<ol data-slot="listing-cards">`
// before the index and card chunks arrive (which pulled the footer into the viewport and caused CLS 0.77).
scenario('Listings', 'Filtered registry initial load CLS', async (browser) => {
  const path =
    '/blog/empire/registry?tags=bassoon&tags=cello&tags=flute&tags=mandolin&tags=saxophone&authors=igor&page=13';

  for (const [label, viewport] of [
    ['desktop', { width: 1350, height: 940 }],
    ['mobile', { width: 412, height: 823 }],
  ] as const) {
    const page = await browser.newPage({ viewport });

    await page.addInitScript(() => {
      const store = { cls: 0 };

      Object.defineProperty(window, '__figClsCheck', { value: store, configurable: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if ('hadRecentInput' in entry && entry.hadRecentInput) continue;

          if ('value' in entry && typeof entry.value === 'number') store.cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.documentElement.dataset['filteredListing'] === undefined);
    await page.waitForTimeout(300);

    const { cls, cardsCount } = await page.evaluate(() => {
      const store: unknown = Reflect.get(window, '__figClsCheck');

      const clsValue =
        typeof store === 'object' && store !== null && 'cls' in store && typeof store.cls === 'number' ? store.cls : 0;

      return {
        cls: clsValue,
        cardsCount: document.querySelectorAll('[data-slot="listing-cards"] > li').length,
      };
    });

    check(cardsCount > 0, `${path} (${label}): expected filtered cards to render, got ${String(cardsCount)}`);
    check(cls <= 0.01, `${path} (${label}): CLS ${cls.toFixed(4)} exceeded budget 0.01`);
    await page.close();
  }
});

// Switching locale preserves the visitor's appearance (the Calanque palette stays when moving from `/docs` to
// `/en/docs`, never reset to the default by the `[locale]` layout re-rendering `<html>`).
scenario('Appearance', 'Locale navigation preserves appearance', async (_browser, open) => {
  const switched = await open('/docs');

  await pick(switched, 'calanque');
  await switched.locator('[data-slot="locale-switcher"]').first().click();
  await switched.locator('a[hreflang="en"]').first().click();
  await switched.waitForURL('**/en/docs');
  await until(switched, () =>
    switched.evaluate(
      () =>
        document.documentElement.dataset['siteTheme'] === 'maquis' &&
        document.documentElement.dataset['sitePalette'] === 'calanque',
    ),
  );
  const after = await switched.evaluate(() => ({ ...document.documentElement.dataset }));

  check(
    after['siteTheme'] === 'maquis' && after['sitePalette'] === 'calanque',
    `/docs → /en/docs: the appearance was not preserved across locale switch (${JSON.stringify(after)})`,
  );
  await switched.close();
});

// Hovering another layout on a fresh visit (when `<html data-site-theme>` starts unset) loads it ahead but never
// takes the page over before a click, and reloading with a non-default appearance remembered blocks the first paint
// until its lazy stylesheets load (no flash of the default one).
scenario('Appearance', 'Appearance prefetch and first paint', async (browser) => {
  const stable = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await stable.goto(`${base}/docs`, { waitUntil: 'networkidle' });

  const accentBeforeHover = await stable.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--fig-accent').trim(),
  );

  const scandola = stable.locator(
    '[data-slot="appearance-group"][data-group="layout"] [data-slot="appearance-option"][value="scandola"]',
  );

  await stable.locator('header [data-slot="appearance-trigger"]').click();
  await scandola.hover();

  // Its stylesheet loaded ahead: what a hover could have applied is applied by then.
  await stable.waitForLoadState('networkidle');

  const afterHover = await settled(stable, () =>
    stable.evaluate(() => ({
      siteTheme: document.documentElement.dataset['siteTheme'] ?? null,
      accent: getComputedStyle(document.documentElement).getPropertyValue('--fig-accent').trim(),
    })),
  );

  check(
    afterHover.siteTheme === 'maquis' && afterHover.accent === accentBeforeHover,
    `/docs: hovering scandola hijacked the active appearance before clicking (${JSON.stringify({ accentBeforeHover, afterHover })})`,
  );

  await scandola.click();
  await stable.waitForFunction(() => document.documentElement.dataset['siteTheme'] === 'scandola');
  await stable.route('**/themes/*.css', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    await route.continue();
  });
  await stable.addInitScript(() => {
    requestAnimationFrame(() => {
      Reflect.set(
        window,
        '__firstPaintAccent',
        getComputedStyle(document.documentElement).getPropertyValue('--fig-accent').trim(),
      );
    });
  });
  await stable.reload({ waitUntil: 'networkidle' });
  await stable.waitForFunction(() => Reflect.get(window, '__firstPaintAccent') !== undefined);
  const firstPaintAccent: unknown = await stable.evaluate(() => Reflect.get(window, '__firstPaintAccent'));

  const settledAccent = await stable.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--fig-accent').trim(),
  );

  check(
    firstPaintAccent === settledAccent && settledAccent !== accentBeforeHover,
    `/docs reload on scandola: flashed wrong theme on first paint (${JSON.stringify({ firstPaintAccent, settledAccent, accentBeforeHover })})`,
  );
  await stable.close();
});

// A post's series box unfolds and folds its parts, in every site theme: its height grows and shrinks over frames,
// never at once (the native disclosure, animated by the stylesheet).
scenario('Content', 'Animated series disclosure and related posts', async (browser) => {
  for (const site of ['maquis', 'calanque', 'scandola'] as const) {
    const unfolding = await browser.newPage({ viewport: { width: 1280, height: 900 } });

    await unfolding.addInitScript((name) => {
      localStorage.setItem('figatellultimate-site-theme', name);
    }, site);
    await unfolding.goto(`${base}/blog/academy/typescript/diploma-of-banned-any`, { waitUntil: 'networkidle' });

    // Its series box breathes as much above, under its date and reading time, as below, above its title.
    const { above, below } = await unfolding.evaluate(() => {
      const top = (selector: string): DOMRect | undefined => document.querySelector(selector)?.getBoundingClientRect();
      const meta = top('[data-slot="post-meta-bar"]');
      const series = top('[data-slot="series"]');
      const title = top('[data-slot="mdx-h1"]');

      return {
        above: Math.round((series?.top ?? 0) - (meta?.bottom ?? 0)),
        below: Math.round((title?.top ?? 0) - (series?.bottom ?? 0)),
      };
    });

    check(
      above > 0 && above === below,
      `${site}: the series box ${String(above)}px under the date, ${String(below)}px over the title`,
    );

    for (const [slot, move] of [
      ['series-details', 'open'],
      ['series-details', 'close'],
    ] as const) {
      const steps = await unfolding.evaluate(async (name) => {
        const details = document.querySelector(`details[data-slot="${name}"]`);
        const summary = details?.querySelector('summary');

        if (!(details instanceof HTMLElement) || !(summary instanceof HTMLElement)) return 0;

        const height = (): number => Math.round(details.getBoundingClientRect().height);
        const seen = [height()];
        const start = performance.now();

        summary.click();

        while (performance.now() - start < 400) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          seen.push(height());
        }

        return new Set(seen).size;
      }, slot);

      check(steps >= 4, `${site}: ${slot} ${move}s at once instead of unfolding (${String(steps)} heights)`);
    }

    // Its related posts laid out alike at every width: their dates all on their titles' line, or all under them (on a
    // phone), never each line wrapping on its own.
    for (const width of [1280, 700, 390]) {
      await unfolding.setViewportSize({ width, height: 900 });

      const below = await unfolding.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        return [...document.querySelectorAll('[data-slot="related-item"]')].map((item) => {
          const link = item.querySelector('[data-slot="related-link"]')?.getBoundingClientRect();
          const meta = item.querySelector('[data-slot="related-meta"]')?.getBoundingClientRect();

          return (meta?.top ?? 0) >= (link?.bottom ?? 0) - 1;
        });
      });

      check(
        below.length > 1 && below.every((under) => under === below[0]) && below[0] === width <= 576,
        `${site} at ${String(width)}px: the related posts wrap each on their own (${JSON.stringify(below)})`,
      );
    }

    await unfolding.setViewportSize({ width: 1280, height: 900 });

    // Its share button at the end of the date's line, on a desktop and a phone: on screen as the post opens, level with
    // the date, against the text's edge, and large enough for a finger.
    for (const [width, height] of [
      [390, 844],
      [1280, 900],
    ] as const) {
      await unfolding.setViewportSize({ width, height });

      const place = await unfolding.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        const box = (slot: string): DOMRect | undefined =>
          document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();

        const [share, date, title] = [box('share-button'), box('post-meta-date'), box('mdx-h1')];

        if (share === undefined || date === undefined || title === undefined) return undefined;

        return {
          height: Math.round(share.height),
          offLine: Math.round(Math.abs(share.top + share.bottom - date.top - date.bottom) / 2),
          offEdge: Math.round(Math.abs(share.right - title.right)),
          bottom: Math.round(share.bottom + window.scrollY),
          labelled:
            (document.querySelector('[data-slot="share-button"] > span')?.getBoundingClientRect().width ?? 0) > 1,
        };
      });

      check(
        place !== undefined &&
          place.height >= 24 &&
          place.offLine <= 1 &&
          place.offEdge <= 1 &&
          place.bottom < height &&
          // On a phone the icon alone, whose size no label changes: the article never moves as the page hydrates.
          place.labelled === width > 576,
        `${site} at ${String(width)}px: the share button is not at the end of the date's line (${JSON.stringify(place)})`,
      );
    }

    // Its related posts, the footer's last row, are a compact list: a low line each, no image.
    const lines = await unfolding.evaluate(() => {
      return [...document.querySelectorAll('[data-slot="related-item"]')].map((item) => ({
        height: Math.round(item.getBoundingClientRect().height),
        images: item.querySelectorAll('img').length,
      }));
    });

    check(
      lines.length > 0 && lines.every(({ height, images }) => height <= 56 && images === 0),
      `${site}: the related posts are no compact list (${JSON.stringify(lines)})`,
    );

    await unfolding.close();
  }
});

// The title link owns only its text on each wrapped line. The grid cell beside the text stays inert.
scenario('Content', 'Title link hit area', async (_browser, open) => {
  for (const [path, slot] of [
    ['/blog/maquis/chestnut-grove/flour-of-build', 'related-link'],
    ['/archive', 'archive-link'],
  ] as const) {
    const page = await open(path);

    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });

      const linksFitText = await page.locator(`[data-slot="${slot}"]`).evaluateAll(
        (links) =>
          links.length > 0 &&
          links.every((link) => {
            const text = document.createRange();

            text.selectNodeContents(link);
            const lines = [...text.getClientRects()];
            const boxes = [...link.getClientRects()];

            return (
              boxes.length === lines.length &&
              boxes.every((box, index) => {
                const line = lines[index];

                return line !== undefined && Math.abs(box.left - line.left) < 1 && Math.abs(box.right - line.right) < 1;
              })
            );
          }),
      );

      check(linksFitText, `${path} at ${String(width)}px: a title link extends beyond its text`);
    }

    await page.close();
  }
});

// The table of contents opens and closes as it slides, docked or as a drawer, in every site theme: never a jump of
// the panel or of the article beside it (Scandola's docked column once vanished in one frame).
scenario('Navigation', 'Table-of-contents transitions', async (browser) => {
  for (const site of ['maquis', 'calanque', 'scandola'] as const)
    for (const width of [1440, 1100]) {
      const sliding = await browser.newPage({ viewport: { width, height: 900 } });

      await sliding.addInitScript((name) => {
        localStorage.setItem('figatellultimate-site-theme', name);
        localStorage.removeItem('figatellultimate-toc');
      }, site);
      await sliding.goto(`${base}/blog/academy/linting/workshop-on-airy-lines`, { waitUntil: 'networkidle' });

      const steps = await sliding.evaluate(async () => {
        const toc = document.querySelector('[data-layout="article"] > [data-slot="toc"]');
        const toggle = toc?.querySelector('[data-slot="toc-toggle"]');

        if (!(toc instanceof HTMLElement) || !(toggle instanceof HTMLElement)) return 0;

        const left = (): number => Math.round(toc.getBoundingClientRect().left);
        const seen = [left()];
        const start = performance.now();

        toggle.click();

        while (performance.now() - start < 400) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          seen.push(left());
        }

        return new Set(seen).size;
      });

      check(
        steps >= 4,
        `${site} at ${String(width)}px: the table of contents jumps instead of sliding (${String(steps)} positions)`,
      );
      await sliding.close();
    }

  // Closed on a phone, it waits off one edge in a layout and off the other in the next: never seen going across.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  await phone.goto(`${base}/blog/academy/linting/workshop-on-airy-lines`, { waitUntil: 'networkidle' });
  await phone.locator('header [data-slot="appearance-trigger"]').click();
  const sides: number[] = [];

  for (const option of ['Plein', 'Centré', 'Plein']) {
    const button = phone.getByRole('dialog').getByRole('button', { name: option, exact: true });

    // Its stylesheet loaded and the choice shown, the positions are read at each frame from the click on.
    const reading = phone.evaluate(async () => {
      const toc = document.querySelector('[data-layout="article"] > [data-slot="toc"]');
      const before = document.documentElement.dataset['siteTheme'];
      const seen: number[] = [];
      const start = performance.now();
      let changedAt = Infinity;

      // A layout that never changes ends the reading too, and fails the check of both sides.
      while (performance.now() - changedAt < 400 && performance.now() - start < 15_000) {
        await new Promise((resolve) => requestAnimationFrame(resolve));

        if (changedAt === Infinity && document.documentElement.dataset['siteTheme'] !== before)
          changedAt = performance.now();

        if (toc !== null) seen.push(Math.round(toc.getBoundingClientRect().left));
      }

      return [...new Set(seen)];
    });

    await button.click();
    const seen = await reading;

    check(
      seen.length <= 2 && seen.every((left) => left <= -200 || left >= 390),
      `390px, to ${option}: the closed table of contents crosses the page (${seen.join(', ')})`,
    );
    sides.push(seen.at(-1) ?? Number.NaN);
  }

  check(new Set(sides).size === 2, `390px: both layouts close the table of contents at one side (${sides.join(', ')})`);
  await phone.close();
});

// Scandola's docked table of contents on a wide desktop: under the attached bar at the page's top, then flush with
// the screen's top once the bar floats aside, never an empty band above it (it once stayed in the header's row).
// The contents' handle lies over the page's margin: never over the text, the breadcrumb first.
scenario('Navigation', 'Table-of-contents handle beside the text', async (browser) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });

  for (const width of [1280, 1300, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/docs/installation`, { waitUntil: 'networkidle' });

    const { handle, text } = await page.evaluate(() => ({
      handle: document.querySelector('[data-slot="toc-toggle"]')?.getBoundingClientRect().right ?? Infinity,
      text: document.querySelector('main [data-slot="breadcrumb"]')?.getBoundingClientRect().left ?? -1,
    }));

    check(
      handle <= text,
      `/docs/installation at ${String(width)}px: the contents' handle (${String(handle)}) over the text (${String(text)})`,
    );
  }

  await page.close();
});

scenario('Navigation', 'Docked table-of-contents position', async (browser) => {
  const docked = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  const tocTop = () =>
    docked.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const toc = document.querySelector('[data-layout="article"] > [data-slot="toc"]');
      const navbar = document.querySelector('header > [data-slot="navbar"]');

      return {
        toc: Math.round(toc?.getBoundingClientRect().top ?? -1),
        bar: Math.round(navbar?.getBoundingClientRect().bottom ?? -1),
        detached: navbar?.hasAttribute('data-scrolled') ?? false,
      };
    });

  await docked.addInitScript(() => {
    localStorage.setItem('figatellultimate-site-theme', 'scandola');
  });
  await docked.goto(`${base}/blog/academy/linting/workshop-on-airy-lines`, { waitUntil: 'networkidle' });
  const top = await tocTop();

  check(
    !top.detached && top.toc >= top.bar && top.toc - top.bar <= 2,
    `scandola toc at the page's top: ${JSON.stringify(top)}`,
  );

  // The article stays under the attached bar: its breadcrumb never under it, at every width the table docks at.
  for (const width of [1280, 1440, 1710]) {
    await docked.setViewportSize({ width, height: 900 });

    const { bar, crumb } = await docked.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      return {
        bar: Math.round(document.querySelector('header > [data-slot="navbar"]')?.getBoundingClientRect().bottom ?? -1),
        crumb: Math.round(document.querySelector('main [data-slot="breadcrumb"]')?.getBoundingClientRect().top ?? -1),
      };
    });

    check(
      crumb >= bar,
      `scandola at ${String(width)}px, the page's top: the breadcrumb (${String(crumb)}) under the bar (${String(bar)})`,
    );
  }

  await docked.setViewportSize({ width: 1440, height: 900 });

  for (const y of [30, 120]) {
    // From the top, its scroll announced: a resize may leave the page where it was, and no scroll event follows.
    await docked.evaluate((offset) => {
      window.scrollTo(0, 0);
      window.scrollTo(0, offset);
      window.dispatchEvent(new Event('scroll'));
    }, y);
    await docked.waitForFunction(
      () => document.querySelector('header > [data-slot="navbar"]')?.hasAttribute('data-scrolled') === true,
    );
    const scrolled = await tocTop();

    check(
      scrolled.toc === 0,
      `scandola toc scrolled to ${String(y)}px, the bar detached: a band above it (${JSON.stringify(scrolled)})`,
    );
  }

  await docked.close();
});

// Scandola's navbar, detached on a desktop: a resize adapts it where it floats. Never pinned back to the top to replay
// its detaching: the bar's measurement (`data-measuring`, at full width) never shows, nor starts a transition.
scenario('Navigation', 'Detached navbar resizing', async (browser) => {
  const floating = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const state = () =>
    floating.evaluate(async () => {
      // Two frames: a transition the resize started is running by then.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const navbar = document.querySelector('header > [data-slot="navbar"]');

      return {
        detached: navbar?.hasAttribute('data-scrolled') ?? false,
        top: navbar === null ? '' : getComputedStyle(navbar).top,
        running: (navbar?.getAnimations({ subtree: true }) ?? []).map((animation) =>
          animation instanceof CSSTransition ? animation.transitionProperty : 'animation',
        ),
      };
    });

  await floating.goto(`${base}/blog/academy/typescript/diploma-of-banned-any`, { waitUntil: 'networkidle' });
  await pick(floating, 'scandola');
  await floating.waitForFunction(() => document.documentElement.dataset['siteTheme'] === 'scandola');
  await floating.evaluate(() => {
    window.scrollTo(0, 1200);
  });
  // Detached, its detaching over.
  await floating.waitForFunction(() => {
    const navbar = document.querySelector('header > [data-slot="navbar"]');

    return navbar?.hasAttribute('data-scrolled') === true && navbar.getAnimations({ subtree: true }).length === 0;
  });
  const before = await state();

  for (const width of [1180, 1100, 1240]) {
    await floating.setViewportSize({ width, height: 900 });
    const after = await state();

    check(
      after.detached && after.top === before.top && after.running.length === 0,
      `scandola navbar, detached, resized to ${String(width)}px: pinned back or replaying its detaching (${JSON.stringify({ before, after })})`,
    );
  }

  await floating.close();
});

// Scandola's table of contents as a drawer (below 80rem), opened with the navbar attached at the page's top or
// detached, on a phone and wider, light and dark (whose glass lifts the navbar): its content is never under the
// navbar, its title the first thing seen in it.
scenario('Navigation', 'Table-of-contents drawer stacking', async (browser) => {
  const drawer = await browser.newPage({ viewport: { width: 1100, height: 800 } });

  await drawer.goto(`${base}/blog/maquis/corsicamon/corsicadex-entry-castagna`, { waitUntil: 'networkidle' });
  await pick(drawer, 'scandola');
  // The theme applied, its switching transition over.
  await drawer.waitForFunction(
    () =>
      document.documentElement.dataset['siteTheme'] === 'scandola' &&
      !document.documentElement.hasAttribute('data-site-theme-switch'),
  );

  for (const scheme of ['light', 'dark'] as const)
    for (const [width, height] of [
      [390, 800],
      // A phone in landscape: wider than its portrait, as short as a screen gets.
      [852, 393],
      [900, 800],
      [1100, 800],
    ] as const)
      for (const [where, y] of [
        ['at the top', 0],
        ['scrolled', 1200],
      ] as const) {
        await drawer.emulateMedia({ colorScheme: scheme });
        await drawer.setViewportSize({ width, height });

        // Closed first: an open drawer may hold the page still, and the navbar would stay as it was.
        if ((await drawer.locator('[data-slot="toc"]').getAttribute('data-open')) === 'true')
          await drawer.locator('[data-slot="toc-toggle"]').click();

        await drawer.evaluate((top) => {
          window.scrollTo(0, top);
        }, y);
        await drawer.waitForFunction(
          (detached) =>
            document.querySelector('header > [data-slot="navbar"]')?.hasAttribute('data-scrolled') === detached,
          y > 0,
        );
        await drawer.locator('[data-slot="toc-toggle"]').click();

        // Opened, the navbar and the drawer settled.
        await drawer.waitForFunction(
          () =>
            document.querySelector('[data-slot="toc"]')?.getAttribute('data-open') === 'true' &&
            ['header > [data-slot="navbar"]', '[data-slot="toc"]'].every(
              (selector) => (document.querySelector(selector)?.getAnimations({ subtree: true }) ?? []).length === 0,
            ),
        );

        const covered = await drawer.evaluate(() => {
          const title = document.querySelector('[data-slot="toc-title"]');
          const toc = document.querySelector('[data-slot="toc"]');

          if (title === null || toc === null) return 'no title';

          const box = title.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + 8, box.top + box.height / 2);
          const surface = getComputedStyle(toc);
          // Opaque, never a glass over the article and the navbar: an `rgb()` color, no blur behind it.
          const opaque = surface.backgroundColor.startsWith('rgb(') && surface.backdropFilter === 'none';

          if (!opaque) return `a glass (${surface.backgroundColor}, ${surface.backdropFilter})`;

          return hit !== null && toc.contains(hit)
            ? ''
            : (hit?.closest('[data-slot]')?.getAttribute('data-slot') ?? 'nothing');
        });

        check(
          covered === '',
          `scandola toc drawer at ${String(width)}×${String(height)}px, ${scheme}, ${where}: its title under ${covered}`,
        );
      }

  await drawer.close();
});

// Scandola's detached navbar never lets its content out: where it no longer fits the detached bar (narrower than
// the attached one, beside the table of contents' handle), the bar stays attached instead.
scenario('Navigation', 'Detached navbar overflow', async (browser) => {
  const narrow = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  await narrow.goto(`${base}/blog/academy/linting/rule-written-then-checked`, { waitUntil: 'networkidle' });
  await pick(narrow, 'scandola');
  await narrow.waitForFunction(
    () =>
      document.documentElement.dataset['siteTheme'] === 'scandola' &&
      !document.documentElement.hasAttribute('data-site-theme-switch'),
  );
  await narrow.evaluate(() => {
    window.scrollTo(0, 1200);
  });
  const escaped: string[] = [];
  const pinned: string[] = [];
  let cramped = 0;

  for (let width = 900; width >= 640; width -= 10) {
    await narrow.setViewportSize({ width, height: 800 });
    // Two frames: the bar's resize observer, which measures it again, runs before the next one paints.
    await narrow.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await narrow.waitForFunction(
      () =>
        (document.querySelector('header > [data-slot="navbar"]')?.getAnimations({ subtree: true }) ?? []).length === 0,
    );

    const out = await narrow.evaluate(() => {
      const navbar = document.querySelector('header > [data-slot="navbar"]');
      const toggle = navbar?.querySelector('[data-slot="appearance-trigger"]');

      if (navbar === null || navbar === undefined || toggle === null || toggle === undefined) return 'no navbar';

      const bar = navbar.getBoundingClientRect();
      const button = toggle.getBoundingClientRect();

      return navbar.scrollWidth > navbar.clientWidth + 1 ||
        button.right > bar.right + 0.5 ||
        button.left < bar.left - 0.5
        ? `${String(Math.round(button.right - bar.right))}px out`
        : '';
    });

    if (out !== '') escaped.push(`${String(width)}px: ${out}`);

    // Too narrow to detach: in the page, as on a phone, scrolled away with it, never pinned to the screen's top.
    const left = await narrow.evaluate(() => {
      const navbar = document.querySelector('header > [data-slot="navbar"]');

      return navbar?.hasAttribute('data-cramped') === true
        ? { fixed: getComputedStyle(navbar).position === 'fixed', bottom: navbar.getBoundingClientRect().bottom }
        : undefined;
    });

    if (left !== undefined) {
      cramped += 1;

      if (left.fixed || left.bottom > 0) pinned.push(`${String(width)}px`);
    }
  }

  check(escaped.length === 0, `scandola navbar, detached: its appearance button out of it at ${escaped.join(', ')}`);
  check(cramped > 0, 'scandola navbar: never too narrow to detach between 900px and 640px');
  check(pinned.length === 0, `scandola navbar, too narrow to detach, still pinned at ${pinned.join(', ')}`);
  await narrow.close();
});

// A footer link's keyboard focus, in every theme: the design system's outline, the breadcrumb's, never the
// browser's own ring.
scenario('Accessibility', 'Footer keyboard focus ring', async (browser) => {
  const focus = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const differs: string[] = [];

  await focus.goto(`${base}/docs/configuration`, { waitUntil: 'networkidle' });

  for (const site of ['maquis', 'calanque', 'scandola'] as const) {
    await focus.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    if (site !== 'maquis') await pick(focus, site);

    // A key pressed: a focus given afterwards is a keyboard's (`:focus-visible`).
    await focus.keyboard.press('Shift');

    const outlines = await focus.evaluate(() =>
      ['[data-slot="breadcrumb"] a', '[data-slot="site-footer"] a'].map((selector) => {
        const link = document.querySelector(selector);

        if (!(link instanceof HTMLElement)) return 'no link';

        link.focus();
        const style = getComputedStyle(link);

        return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor} ${style.outlineOffset}`;
      }),
    );

    if (outlines[0] !== outlines[1]) differs.push(`${site}: ${outlines.join(' / ')}`);
  }

  check(differs.length === 0, `footer link focus outline unlike the breadcrumb's: ${differs.join('; ')}`);
  await focus.close();
});

checkFooter(base, scenario, check);

checkDiscovery(base, scenario, check);

checkReaders(base, scenario, check);

// The search's shortcut after its label, the reader's keys (⌘K on an Apple device, Ctrl K elsewhere) on the
// trigger's line, on a desktop; never on a touch screen, where no keyboard is at hand.
scenario('Search', 'Desktop search shortcut', async (browser) => {
  for (const [device, options, shown] of [
    ['a desktop', { viewport: { width: 1280, height: 900 } }, true],
    ['a phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, false],
  ] as const) {
    const search = await browser.newPage(options);

    await search.goto(`${base}/docs`, { waitUntil: 'load' });
    const shortcut = search.locator('[data-slot="search-dialog-shortcut"]');
    const apple = /Mac|iPhone|iPad|iPod/.test(await search.evaluate(() => navigator.userAgent));
    const keys = (await shortcut.isVisible()) ? await shortcut.innerText() : '';

    const [label, kbd] = await Promise.all([
      search.locator('[data-slot="search-dialog-label"]').boundingBox(),
      shortcut.boundingBox(),
    ]);

    check(
      shown
        ? keys === (apple ? '⌘K' : 'Ctrl K') &&
            label !== null &&
            kbd !== null &&
            kbd.x > label.x + label.width &&
            Math.abs(kbd.y + kbd.height / 2 - (label.y + label.height / 2)) < 2
        : keys === '',
      `/docs on ${device}: the search's shortcut « ${keys} »${shown ? ', not the reader’s keys after its label' : ', shown on a touch screen'}`,
    );
    await search.close();
  }
});

// The search field's placeholder shown where typed text begins, never heard (its ellipsis read aloud once): the
// field described by its spoken text instead.
scenario('Search', 'Search accessible label and input', async (browser) => {
  const dialog = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // Settled first, as every other page here: a card's image still moving under the trigger once took its click.
  await dialog.goto(`${base}/docs`, { waitUntil: 'networkidle' });
  await dialog.getByRole('button', { name: 'Rechercher' }).click();
  const field = dialog.getByRole('combobox', { name: 'Termes de recherche' });

  await field.waitFor();

  const placed = await dialog.evaluate(() => {
    const input = document.querySelector('[data-slot="search-box-input"]');
    const shown = document.querySelector('[data-slot="search-box-placeholder"]');

    if (input === null || shown === null) return undefined;

    const begins = (element: Element): number =>
      element.getBoundingClientRect().left + Number.parseFloat(getComputedStyle(element).paddingLeft);

    return {
      aligned: Math.abs(begins(input) - begins(shown)) < 1,
      text: shown.textContent,
      hidden: shown.getAttribute('aria-hidden') === 'true',
      attribute: input.hasAttribute('placeholder'),
    };
  });

  const described = await field.evaluate((input) =>
    (input.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' '),
  );

  check(
    placed !== undefined &&
      placed.aligned &&
      placed.text === 'Rechercher…' &&
      placed.hidden &&
      !placed.attribute &&
      described === 'Tapez au moins 3 caractères.',
    `/docs: the search placeholder not shown where typed text begins, or heard (${JSON.stringify({ placed, described })})`,
  );

  // On a desktop, the field and every result span the dialog's whole width with equal padding on both sides, while the
  // floating close button stays anchored on the outer top-right corner even while scrolling.
  await searchEverything(dialog);
  await field.fill('figatellu');
  await dialog.locator('[data-slot="search-box-result"]').first().waitFor();

  const layout = await dialog.evaluate(() => {
    const content = document.querySelector('[data-slot="search-dialog-content"]');
    const body = document.querySelector('[data-slot="search-dialog-body"]');
    const row = document.querySelector('[data-slot="search-box-field"]');
    const close = document.querySelector('[data-slot="search-dialog-close"]');
    const results = [...document.querySelectorAll('[data-slot="search-box-result"]')];

    if (content === null || body === null || row === null || close === null || results.length === 0) return undefined;

    const contentBox = content.getBoundingClientRect();
    const bodyBox = body.getBoundingClientRect();
    const innerLeft = bodyBox.left + body.clientLeft;
    const innerRight = innerLeft + body.clientWidth;
    const closeBox = close.getBoundingClientRect();
    const fieldBox = row.getBoundingClientRect();

    const closeBorderRadius = Number.parseFloat(getComputedStyle(close).borderRadius);
    const fieldBorderRadius = Number.parseFloat(getComputedStyle(row).borderRadius);
    // The field's focus outline sits 4px outside its border (2px offset + 2px width); check clearance between the
    // rounded corners of the close button and the focus outline.
    const outlineCornerRadius = fieldBorderRadius + 4;

    const clearOfOutline =
      Math.hypot(
        closeBox.left + closeBorderRadius - (fieldBox.right - fieldBorderRadius),
        closeBox.bottom - closeBorderRadius - (fieldBox.top + fieldBorderRadius),
      ) >
      closeBorderRadius + outlineCornerRadius;

    return {
      closeBeforeScroll: { top: Math.round(closeBox.top), right: Math.round(closeBox.right) },
      floatingCorner:
        closeBox.top < contentBox.top &&
        closeBox.right > contentBox.right &&
        clearOfOutline &&
        Math.abs(closeBorderRadius - fieldBorderRadius) <= 1,
      fieldFullWidth: Math.abs(fieldBox.left - innerLeft - (innerRight - fieldBox.right)) <= 1,
      symmetric: results.every((result) => {
        const rect = result.getBoundingClientRect();

        return (
          Math.abs(rect.left - innerLeft - (innerRight - rect.right)) <= 1 &&
          Math.abs(rect.left - fieldBox.left) <= 1 &&
          Math.abs(rect.right - fieldBox.right) <= 1
        );
      }),
    };
  });

  check(
    layout !== undefined && layout.floatingCorner && layout.fieldFullWidth && layout.symmetric,
    `/docs: desktop search dialog field/results not full width or close button not floating on corner (${JSON.stringify(layout)})`,
  );
  // ↓ past the last result focuses "see more" alone (no result highlighted); Enter activates it instead of navigating.
  await dialog.keyboard.press('End');
  await dialog.keyboard.press('ArrowDown');

  const onMore = await dialog.evaluate(() => ({
    focused: document.activeElement === document.querySelector('[data-slot="search-box-more"]'),
    selected: document.querySelector('[data-slot="search-box-result"][aria-selected="true"]') !== null,
  }));

  check(
    onMore.focused && !onMore.selected,
    `/docs: arrowing down to "see more" left a result highlighted (${JSON.stringify(onMore)})`,
  );
  const initialResults = await dialog.locator('[data-slot="search-box-result"]').count();

  await dialog.keyboard.press('Enter');
  await dialog.waitForFunction(
    (previous) => document.querySelectorAll('[data-slot="search-box-result"]').length > previous,
    initialResults,
  );
  check(
    new URL(dialog.url()).pathname === '/docs',
    `/docs: pressing Enter on "see more" navigated away (${dialog.url()})`,
  );
  const total = await dialog.locator('[data-slot="search-box-result"]').count();

  await dialog.keyboard.press('End');

  const scrolledAway = await dialog.evaluate(() => {
    const body = document.querySelector('[data-slot="search-dialog-body"]');
    const row = document.querySelector('[data-slot="search-box-field"]');
    const close = document.querySelector('[data-slot="search-dialog-close"]');

    if (body === null || row === null || close === null) return undefined;

    const closeBox = close.getBoundingClientRect();

    return {
      fieldOffTop: body.scrollTop > 0 && row.getBoundingClientRect().top < body.getBoundingClientRect().top,
      closeAfterScroll: { top: Math.round(closeBox.top), right: Math.round(closeBox.right) },
    };
  });

  for (let step = 0; step < total; step += 1) await dialog.keyboard.press('ArrowUp');

  const returned = await dialog.evaluate(() => {
    const body = document.querySelector('[data-slot="search-dialog-body"]');
    const row = document.querySelector('[data-slot="search-box-field"]');
    const input = document.querySelector('[data-slot="search-box-input"]');

    if (body === null || row === null || input === null) return undefined;

    const box = body.getBoundingClientRect();
    const fieldBox = row.getBoundingClientRect();

    return {
      focused: document.activeElement === input,
      selected: document.querySelector('[data-slot="search-box-result"][aria-selected="true"]') !== null,
      scrollTop: Math.round(body.scrollTop),
      visible: fieldBox.top >= box.top && fieldBox.bottom <= box.bottom,
    };
  });

  check(
    layout !== undefined &&
      scrolledAway !== undefined &&
      scrolledAway.fieldOffTop &&
      Math.abs(scrolledAway.closeAfterScroll.top - layout.closeBeforeScroll.top) <= 1 &&
      Math.abs(scrolledAway.closeAfterScroll.right - layout.closeBeforeScroll.right) <= 1 &&
      returned !== undefined &&
      returned.focused &&
      !returned.selected &&
      returned.scrollTop === 0 &&
      returned.visible,
    `/docs: arrowing back up past the first search result did not reveal the focused field, or close button moved on scroll (${JSON.stringify({ layout, scrolledAway, returned })})`,
  );
  // The Calanque palette, picked: `/themes/palette-calanque.css` loaded.
  await dialog.locator('[data-slot="search-dialog-close"]').click();
  await pick(dialog, 'calanque');
  // With the Calanque palette, dark: tags and author pills inside a card stand out from the card's own background.
  await dialog.goto(`${base}/blog/maquis/corsicamon`, { waitUntil: 'networkidle' });

  const darkCardPills = await dialog.evaluate(() => {
    document.documentElement.dataset['siteTheme'] = 'maquis';
    document.documentElement.dataset['sitePalette'] = 'calanque';
    document.documentElement.dataset['theme'] = 'dark';
    const card = document.querySelector('[data-slot="entry-card"]');
    const tag = card?.querySelector('[data-slot="entry-card-tag"]');
    const author = card?.querySelector('[data-slot="entry-card-author"]');

    if (card === null || tag === null || tag === undefined || author === null || author === undefined) return undefined;

    const cardBg = getComputedStyle(card).backgroundColor;
    const tagBg = getComputedStyle(tag).backgroundColor;
    const authorBg = getComputedStyle(author).backgroundColor;

    return { cardBg, tagBg, authorBg, distinct: tagBg !== cardBg && authorBg !== cardBg };
  });

  check(
    darkCardPills !== undefined && darkCardPills.distinct,
    `/blog/maquis/corsicamon on calanque dark: tag/author pills blend into card background (${JSON.stringify(darkCardPills)})`,
  );
  // Switching to Scandola loads `/themes/scandola.css`, expands listings into a multi-column adaptive grid of
  // uniform cards, and keeps dark card pills contrasted against the card surface.
  await pick(dialog, 'scandola');

  const scandolaLayout = await dialog.evaluate(() => {
    document.documentElement.dataset['theme'] = 'dark';
    const main = document.querySelector('main');
    const cards = [...document.querySelectorAll('[data-slot="listing-cards"] > li')];
    const rects = cards.map((card) => card.getBoundingClientRect());
    const first = rects[0];
    const second = rects[1];
    const card = document.querySelector('[data-slot="entry-card"]');
    const tag = card?.querySelector('[data-slot="entry-card-tag"]');

    if (
      main === null ||
      first === undefined ||
      second === undefined ||
      card === null ||
      tag === null ||
      tag === undefined
    )
      return undefined;

    const rowSizes = new Map<number, number>();

    for (const rect of rects) {
      const key = [...rowSizes.keys()].find((top) => Math.abs(top - rect.top) < 5) ?? Math.round(rect.top);

      rowSizes.set(key, (rowSizes.get(key) ?? 0) + 1);
    }

    const counts = [...rowSizes.values()];

    return {
      mainWidth: Math.round(main.getBoundingClientRect().width),
      sameWidth: rects.every((rect) => Math.abs(rect.width - first.width) <= 2),
      multiColumn: Math.abs(first.top - second.top) < 5,
      balancedRows: counts.length >= 2 && counts.every((count) => count === counts[0]),
      distinctTag: getComputedStyle(tag).backgroundColor !== getComputedStyle(card).backgroundColor,
    };
  });

  check(
    scandolaLayout !== undefined &&
      scandolaLayout.mainWidth > 900 &&
      scandolaLayout.sameWidth &&
      scandolaLayout.multiColumn &&
      scandolaLayout.balancedRows &&
      scandolaLayout.distinctTag,
    `/blog/maquis/corsicamon on scandola: fluid balanced grid or dark card pill contrast failed (${JSON.stringify(scandolaLayout)})`,
  );
  // On an article in Scandola, the table of contents docks on the right edge beside the full-width article and
  // collapses without horizontal overflow.
  await dialog.goto(`${base}/blog/maquis/chestnut-grove/harvest-that-delayed-work`, { waitUntil: 'networkidle' });

  const scandolaArticleOpen = await dialog.evaluate(() => {
    const main = document.querySelector('[data-layout="article"] > main')?.getBoundingClientRect();
    const toc = document.querySelector('[data-slot="toc"]')?.getBoundingClientRect();
    const toggle = document.querySelector('[data-slot="toc-toggle"]')?.getBoundingClientRect();

    if (main === undefined || toc === undefined || toggle === undefined) return undefined;

    return {
      tocOnRight: toc.left >= main.right - 1 && Math.abs(toc.right - window.innerWidth) <= 2,
      toggleOnInnerEdge: Math.abs(toggle.right - toc.left) <= 2,
      mainWidth: Math.round(main.width),
      noSideScroll: document.documentElement.scrollWidth <= window.innerWidth,
    };
  });

  await dialog.locator('[data-slot="toc-toggle"]').click();
  await dialog.waitForFunction(
    () => document.querySelector('[data-slot="toc"]')?.getAttribute('data-open') === 'false',
  );

  const scandolaArticleClosed = await settled(dialog, () =>
    dialog.evaluate(() => {
      const main = document.querySelector('[data-layout="article"] > main')?.getBoundingClientRect();
      const toggle = document.querySelector('[data-slot="toc-toggle"]')?.getBoundingClientRect();

      if (main === undefined || toggle === undefined) return undefined;

      return {
        mainWidth: Math.round(main.width),
        toggleAtRightEdge: Math.abs(toggle.right - window.innerWidth) <= 2,
        noSideScroll: document.documentElement.scrollWidth <= window.innerWidth,
      };
    }),
  );

  check(
    scandolaArticleOpen !== undefined &&
      scandolaArticleClosed !== undefined &&
      scandolaArticleOpen.tocOnRight &&
      scandolaArticleOpen.toggleOnInnerEdge &&
      scandolaArticleOpen.noSideScroll &&
      scandolaArticleClosed.mainWidth > scandolaArticleOpen.mainWidth + 100 &&
      scandolaArticleClosed.toggleAtRightEdge &&
      scandolaArticleClosed.noSideScroll,
    `article on scandola: right-docked table of contents or collapse check failed (${JSON.stringify({ scandolaArticleOpen, scandolaArticleClosed })})`,
  );
  // In Scandola's 3-column search gallery, all four arrow keys navigate between preview cards.
  await dialog.getByRole('button', { name: 'Rechercher' }).click();
  const scandolaInput = dialog.getByRole('combobox', { name: 'Termes de recherche' });

  await scandolaInput.waitFor();
  await searchEverything(dialog);
  await scandolaInput.fill('figatellu');
  await dialog.locator('[data-slot="search-box-result"][aria-selected="true"]').first().waitFor();

  const activeIndex = (): Promise<number> =>
    dialog.evaluate(() =>
      [...document.querySelectorAll('[data-slot="search-box-result"]')].findIndex(
        (item) => item.getAttribute('aria-selected') === 'true',
      ),
    );

  const step0 = await activeIndex();

  await dialog.keyboard.press('ArrowRight');
  const stepRight = await activeIndex();

  await dialog.keyboard.press('ArrowDown');
  const stepDown = await activeIndex();

  await dialog.keyboard.press('ArrowUp');
  const stepUp = await activeIndex();

  await dialog.keyboard.press('ArrowLeft');
  const stepLeft = await activeIndex();

  check(
    step0 === 0 && stepRight === 1 && stepDown === 4 && stepUp === 1 && stepLeft === 0,
    `scandola search gallery: 4-way arrow navigation failed (${JSON.stringify({ step0, stepRight, stepDown, stepUp, stepLeft })})`,
  );
  await dialog.close();
});

// A uniform gradient makes axe defer to the picture while keeping the expected background white.
scenario('Accessibility', 'Field contrast follows the visible text and skips empty rectangles', async (browser) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });

  await page.setContent(`
    <style>
      input, textarea { background: linear-gradient(white, white); color: black; }
      input::placeholder { color: #ddd; }
      .dim::placeholder { color: black; opacity: 0.2; }
      .large::placeholder { color: #888; font-size: 24px; }
      textarea { color: #ddd; }
      textarea::placeholder { color: black; }
    </style>
    <input placeholder="Faint">
    <textarea placeholder="Legible"></textarea>
    <input class="dim" placeholder="Translucent">
    <input class="large" placeholder="Large">
    <input placeholder="Faint" value="Typed">
  `);
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });

  const { measured, unseen } = await contrastsOf(page);
  const passes = measured.map(({ ratio, needed }) => ratio >= needed);

  check(
    unseen.length === 0 && passes.join() === 'false,true,false,true,true',
    `Field contrast: ${JSON.stringify(measured)}`,
  );

  await page
    .locator('input')
    .last()
    .evaluate((field) => {
      field.style.cssText = 'box-sizing: content-box; width: 0; padding: 10px';
    });
  const narrow = await contrastsOf(page);

  check(narrow.unseen.length === 1 && narrow.measured.length === 4, 'The zero-width field should be unseen');
  await page.close();
});

// Whole pages pass axe (WCAG 2.1 A and AA, and its best practices), as a reader meets them: every kind of page in
// the default theme, and an article and the documentation's callouts in every site theme, light and dark. Each
// component passes on its own; this catches what breaks once they are put together (landmarks, headings, a theme's
// real contrast). Over a blur or a gradient axe cannot tell a contrast: those texts are measured on the page's picture.
scenario('Accessibility', 'Full pages pass axe', async (browser) => {
  const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
  const article = '/blog/academy/linting/rule-written-then-checked';

  type Look = readonly ['maquis' | 'scandola', 'maquis' | 'calanque' | 'scandola'];

  const audits: readonly (readonly [string, Look, 'light' | 'dark'])[] = [
    ...[
      '/',
      '/blog',
      LISTING,
      article,
      '/docs',
      '/docs/content',
      '/archive',
      '/en/archive',
      AUTHOR_LISTING,
      '/series/type-discipline',
      '/no-such-page',
    ].map((url) => [url, ['maquis', 'maquis'], 'light'] as const),
    // The glass theme, where axe can tell the contrast of almost no text.
    ...['/', '/blog', '/archive'].map((url) => [url, ['scandola', 'scandola'], 'dark'] as const),
    // Every layout with every palette, light and dark: any combination a visitor can pick.
    ...(['maquis', 'scandola'] as const).flatMap((layout) =>
      (['maquis', 'calanque', 'scandola'] as const).flatMap((palette) =>
        (['light', 'dark'] as const).flatMap((scheme) => [
          [article, [layout, palette], scheme] as const,
          ['/docs/content', [layout, palette], scheme] as const,
        ]),
      ),
    ),
  ];

  for (const [url, look, scheme] of audits) {
    const site = look.join(' + ');

    // The policy bypassed for axe's injected script: the policy has its own check, on the pages as served.
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      colorScheme: scheme,
      reducedMotion: 'reduce',
      bypassCSP: true,
    });

    await page.addInitScript(([layout, palette]) => {
      localStorage.setItem('figatellultimate-site-theme', layout);
      localStorage.setItem('figatellultimate-site-palette', palette);
    }, look);
    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    // Wait for the page and its deferred controls before axe checks keyboard access to scrollable code blocks.
    await page.locator('main').first().waitFor();
    await page.waitForFunction(() => document.title !== '' && document.documentElement.lang !== '');
    await page.addScriptTag({ path: axePath });

    const { passed, violations } = await page.evaluate(async () => {
      const results = await window.axe.run(document, {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      });

      return {
        passed: results.passes.length,
        violations: results.violations.map(
          (rule) =>
            `${rule.id} (${rule.nodes
              .map((node) => node.target.join(' '))
              .slice(0, 2)
              .join(' | ')})`,
        ),
      };
    });

    check(passed > 0, `${url}, ${site} ${scheme}: axe checked nothing`);
    check(violations.length === 0, `${url}, ${site} ${scheme}: ${violations.join('; ')}`);

    // Old messages of the pretend chat rest under the streamer's face: without it, they are measured too.
    await page.addStyleTag({ content: '[data-slot="ai-ready-camera"] { visibility: hidden !important; }' });

    const { measured, unseen } = await contrastsOf(page);
    const faint = measured.filter(({ ratio, needed }) => ratio < needed);

    check(
      faint.length === 0,
      `${url}, ${site} ${scheme}: below AA contrast on the page as drawn: ${faint
        .map(({ text, ratio, needed }) => `"${text}" ${String(ratio)}, ${String(needed)} needed`)
        .join('; ')}`,
    );
    check(unseen.length === 0, `${url}, ${site} ${scheme}: contrast not measured: ${unseen.join('; ')}`);
    await page.close();
  }
});

// The code readable in every site theme, light and dark: axe's color contrast (WCAG AA) on every token of the code
// blocks, and on the page's picture for those it cannot tell. A highlighter's palette drawn for white once fell below
// it on a theme's tinted surface.
const CODE = '[data-slot="code-block-pre"]';

scenario('Accessibility', 'Code contrast across themes', async (browser) => {
  // The policy bypassed for axe's injected script: the policy has its own check, on the pages as served.
  const code = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    bypassCSP: true,
  });

  await code.goto(`${base}/docs/installation`, { waitUntil: 'load' });
  await code.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });

  // The two measures agree where axe can tell, or the one on the picture proves nothing elsewhere.
  const known = await contrastsOf(code, { calibrate: true });
  const apart = known.measured.filter(({ ratio, axe }) => axe !== undefined && Math.abs(ratio - axe) > 0.3);

  check(known.measured.length > 100, `/docs/installation: ${String(known.measured.length)} texts measured twice`);
  check(
    apart.length === 0,
    `/docs/installation: the contrast on the picture is not axe's: ${apart
      .map(({ text, ratio, axe }) => `"${text}" ${String(ratio)}, axe ${String(axe)}`)
      .join('; ')}`,
  );

  for (const site of ['maquis', 'calanque', 'scandola'] as const) {
    if (site !== 'maquis') await pick(code, site);

    for (const theme of ['light', 'dark'] as const) {
      // The look picked above, in the system's brightness: the site puts back an attribute written by hand.
      await code.emulateMedia({ colorScheme: theme });
      await code.waitForFunction((scheme) => document.documentElement.dataset['theme'] === scheme, theme);

      const { checked, failing } = await code.evaluate(async (selector) => {
        const results = await window.axe.run({ include: [[selector]] }, { runOnly: ['color-contrast'] });

        return {
          checked: results.passes.reduce((count, rule) => count + rule.nodes.length, 0),
          failing: results.violations.flatMap((rule) =>
            rule.nodes.map((node) => `${node.html.slice(0, 60)} (${node.any[0]?.message ?? ''})`),
          ),
        };
      }, CODE);

      // Scandola's dark code blocks are blurred glass over the page's gradient, which axe leaves out.
      const { measured, unseen } = await contrastsOf(code, { within: CODE });

      const faint = measured
        .filter(({ ratio, needed }) => ratio < needed)
        .map(({ text, ratio }) => `${text} (${String(ratio)} on the page as drawn)`);

      failing.push(...faint);
      check(
        checked + measured.length > 0,
        `/docs/installation: no code token checked for contrast (${site}, ${theme})`,
      );
      check(unseen.length === 0, `/docs/installation, ${site} ${theme}: contrast not measured: ${unseen.join('; ')}`);
      check(
        (await code.evaluate(() => document.documentElement.dataset['theme'])) === theme,
        `/docs/installation, ${site} ${theme}: the brightness changed during the measure`,
      );

      check(
        failing.length === 0,
        `/docs/installation, ${site} ${theme}: code below AA contrast: ${failing.join('; ')}`,
      );
    }
  }

  await code.close();
});

// The footer revealed from under the page on a desktop only: on a phone, it scrolls in as any content.
scenario('Footer', 'Desktop Reveal and responsive controls', async (browser) => {
  for (const [device, options, revealed] of [
    ['a desktop', { viewport: { width: 1280, height: 900 } }, true],
    ['a phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, false],
  ] as const) {
    const phone = await browser.newPage(options);

    // Page 1 loads on scroll on a phone: its pagination is on an address with a page in it.
    const listing = revealed ? LISTING : `${LISTING}/page/2`;

    await phone.goto(`${base}${listing}`, { waitUntil: 'networkidle' });

    // Every control its own box, a mouse or not: it once sat with its hover, kept to a mouse, and a phone's buttons
    // fell back to the browser's own look.
    const unstyled = await phone.evaluate(() =>
      [
        'navbar-toggle',
        'search-dialog-trigger',
        'sort-select-trigger',
        'listing-options-trigger',
        'page-select-trigger',
        'pagination-next',
      ]
        .map((slot) => [slot, document.querySelector(`[data-slot="${slot}"]`)] as const)
        .filter(([, element]) => {
          const style = element === null ? undefined : getComputedStyle(element);

          // The system's control height, and no background of the browser's own (its buttons are gray).
          return style === undefined || style.minHeight === 'auto' || style.backgroundColor !== 'rgba(0, 0, 0, 0)';
        })
        .map(([slot]) => slot),
    );

    check(unstyled.length === 0, `${listing} on ${device}: controls without their box: ${unstyled.join(', ')}`);

    // The heading and the compact pagination on one line when they fit (a desktop, and a phone for a short heading),
    // the pagination below when they do not: always at the end of its line.
    {
      await phone.goto(`${base}${listing}`, { waitUntil: 'networkidle' });

      const placed = await phone.evaluate(() => {
        const row = document.querySelector('[data-slot="listing-toolbar"]')?.getBoundingClientRect();
        const heading = document.querySelector('[data-slot="listing-toolbar"] > h1')?.getBoundingClientRect();
        const select = document.querySelector('[data-slot="page-select-trigger"]')?.getBoundingClientRect();

        return row === undefined || heading === undefined || select === undefined
          ? undefined
          : {
              sameLine: Math.abs(heading.top + heading.height / 2 - (select.top + select.height / 2)) < 2,
              below: select.top >= heading.bottom,
              end: Math.round(row.right - select.right),
            };
      });

      check(
        placed !== undefined && placed.end === 0 && (revealed ? placed.sameLine : placed.sameLine || placed.below),
        `${listing} on ${device}: the heading and the compact pagination not as expected (${JSON.stringify(placed)})`,
      );
    }

    // A category's pages as a listing's: on a desktop, the compact pagination on its first section's heading line and
    // the full one on the last section's "see more" line; on a phone, page 1 scroll-loads (below) while a direct visit
    // to `/page/2` keeps pagination with the full one below "see more".
    {
      const categoryUrl = revealed ? '/blog/maquis' : '/blog/maquis/page/2';

      await phone.goto(`${base}${categoryUrl}`, { waitUntil: 'networkidle' });

      const placed = await phone.evaluate(() => {
        const row = document.querySelector('[data-slot="folder-heading"]')?.getBoundingClientRect();
        const heading = document.querySelector('[data-slot="folder-heading"] > h2')?.getBoundingClientRect();
        const select = document.querySelector('[data-slot="folder-heading"] > [data-slot="page-select-trigger"]');
        const box = select?.getBoundingClientRect();
        const end = document.querySelector('[data-slot="folder-end"]')?.getBoundingClientRect();

        const more = document
          .querySelector('[data-slot="folder-end"] [data-slot="folder-more"]')
          ?.getBoundingClientRect();

        const pagination = document
          .querySelector('[data-slot="folder-end"] > [data-slot="pagination"] [data-slot="pagination-content"]')
          ?.getBoundingClientRect();

        const center = (rect: DOMRect): number => rect.top + rect.height / 2;

        // Each section's "see more" as far below its cards: the last one's, beside the pagination, too.
        const gaps = [...document.querySelectorAll('[data-slot="folder-section"]')].flatMap((section) => {
          const cards = section.querySelector('[data-slot="listing-cards"]')?.getBoundingClientRect();
          const link = section.querySelector('[data-slot="folder-more"]')?.getBoundingClientRect();

          return cards === undefined || link === undefined ? [] : [link.top - cards.bottom];
        });

        return row === undefined ||
          heading === undefined ||
          box === undefined ||
          end === undefined ||
          more === undefined ||
          pagination === undefined
          ? undefined
          : {
              sameLine: Math.abs(center(heading) - center(box)) < 2,
              end: Math.round(row.right - box.right),
              // On the link's line: beside it, its top at the line's (never centred, which would move it up).
              bottomLine: pagination.top < more.bottom && pagination.bottom > more.top,
              bottomBelow: pagination.top >= more.bottom,
              bottomEnd: Math.round(end.right - pagination.right),
              gaps: gaps.length === 1 || gaps.every((gap) => Math.abs(gap - (gaps[0] ?? 0)) < 1),
            };
      });

      check(
        placed !== undefined &&
          placed.sameLine &&
          placed.end === 0 &&
          placed.bottomEnd === 0 &&
          placed.gaps &&
          (revealed ? placed.bottomLine : placed.bottomBelow),
        `${categoryUrl} on ${device}: its paginations not as expected (${JSON.stringify(placed)})`,
      );
    }

    // The full pagination below the cards at the end of its line, on every screen: the blog's and an author's (page 2
    // on a phone, where page 1 scroll-loads).
    for (const first of ['/blog', AUTHOR_LISTING]) {
      const url = revealed ? first : `${first}/page/2`;

      await phone.goto(`${base}${url}`, { waitUntil: 'networkidle' });

      const gap = await phone.evaluate(() => {
        const pagination = [...document.querySelectorAll('main [data-slot="pagination"]')].at(-1);
        const last = pagination?.querySelector('[data-slot="pagination-content"] > :last-child');

        return pagination === undefined || last === null || last === undefined
          ? undefined
          : Math.round(pagination.getBoundingClientRect().right - last.getBoundingClientRect().right);
      });

      check(
        gap === 0,
        `${url} on ${device}: its pagination below the cards not at the end of its line (${String(gap)})`,
      );
    }

    // The list's controls on one line on a phone, whatever the sort's name: the count at the start, the sort and the
    // gear holding the filters at the end (the longest sort's name once pushed the page select onto a line of its own).
    if (!revealed) {
      await phone.goto(`${base}${LISTING}?sort=title-asc`, { waitUntil: 'networkidle' });

      const line = await phone.evaluate(() => {
        const row = document.querySelector('[data-slot="listing-controls"]')?.getBoundingClientRect();
        const box = (slot: string) => document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();
        const parts = ['listing-total', 'sort-select-trigger', 'listing-options-trigger'].map(box);

        return {
          centers: parts.map((part) => (part === undefined ? -1 : Math.round(part.top + part.height / 2))),
          start: Math.round((parts[0]?.left ?? -1) - (row?.left ?? 0)),
          end: Math.round((row?.right ?? 0) - (parts[2]?.right ?? -1)),
        };
      });

      check(
        new Set(line.centers).size === 1 && !line.centers.includes(-1) && line.start === 0 && line.end === 0,
        `${LISTING}?sort=title-asc on ${device}: the count, the sort and the gear are not one line, end to end (${JSON.stringify(line)})`,
      );
    }

    // Next tapped on a phone keeps the pagination in its place, page after page: the sort's name, once filled by Radix a
    // render after the page's, rewrapped the toolbar above the posts and pushed the pagination 44px down each time.
    if (!revealed) {
      await phone.goto(`${base}${LISTING}/page/6`, { waitUntil: 'networkidle' });
      const steps = phone.locator('[data-slot="pagination"]').first();

      await steps.evaluate((nav) => {
        window.scrollBy(0, nav.getBoundingClientRect().top - window.innerHeight * 0.6);
      });

      for (const page of [7, 8]) {
        const before = await settled(phone, () => steps.evaluate((nav) => nav.getBoundingClientRect().top));

        await phone.locator('[data-slot="pagination-next"]').first().tap();
        await phone.waitForURL((next) => next.pathname.endsWith(`/page/${String(page)}`));
        const after = await settled(phone, () => steps.evaluate((nav) => nav.getBoundingClientRect().top));

        check(
          Math.abs(after - before) <= 1,
          `${LISTING}/page/${String(page - 1)} on ${device}: next moved the pagination (${String(before)} → ${String(after)})`,
        );
      }
    }

    // The search dialog on the screen, its close button too, once results with long words have come.
    if (!revealed) {
      await phone.goto(`${base}/blog`, { waitUntil: 'networkidle' });
      await phone
        .getByRole('button', { name: /Rechercher/ })
        .first()
        .tap();
      // Once the dialog's field is there: a keystroke before it would be lost.
      await searchEverything(phone);
      await phone.locator('[data-slot="search-box-input"]').fill('figatellu');
      await phone.locator('[data-slot="search-box-result"]').first().waitFor();

      const fits = await phone.evaluate(() => {
        const box = (slot: string): DOMRect | undefined =>
          document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();

        const dialog = box('search-dialog-content');
        const field = box('search-box-field');
        const close = box('search-dialog-close');

        return (
          dialog !== undefined &&
          field !== undefined &&
          close !== undefined &&
          dialog.left >= 0 &&
          dialog.right <= window.innerWidth &&
          close.right <= dialog.right &&
          field.right <= close.left &&
          // The results the dialog's whole width, under the field and the close button alike.
          [...document.querySelectorAll('[data-slot="search-box-result"]')].every(
            (result) => result.getBoundingClientRect().right > close.left,
          )
        );
      });

      check(fits, `/blog on ${device}: the search dialog or its close button leaves the screen`);
    }

    // A card's hover effects with a mouse only: on a phone, a tap (a hover) zooms no image and lights no rim.
    await phone.goto(`${base}/blog`, { waitUntil: 'networkidle' });
    await phone.locator('[data-slot="entry-card-media"]').first().hover();

    const [zoom, rim] = await settled(phone, () =>
      phone.evaluate(() => [
        getComputedStyle(document.querySelector('[data-slot="entry-card-image"]') ?? document.body).transform,
        getComputedStyle(document.querySelector('[data-slot="collector"]') ?? document.body, '::after').opacity,
      ]),
    );

    check(
      (zoom !== 'none') === revealed && (rim !== '0') === revealed,
      `/blog on ${device}: a hovered card's zoom is ${zoom}, its rim's opacity ${rim}`,
    );
    await phone.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });

    // On a phone, an author's many pages fit one line (no sibling around the current page), and an ellipsis's menu
    // lists the siblings hidden beside it: `1 … 10 … 21`, the first menu reaching 9.
    if (!revealed) {
      await phone.goto(`${base}/authors/igor/page/10`, { waitUntil: 'networkidle' });
      const pagination = phone.getByRole('navigation', { name: 'Pagination' }).last();

      const lines = await pagination.evaluate((nav) => {
        const shown = [...nav.querySelectorAll('[data-slot="pagination-item"]')].filter(
          (item) => getComputedStyle(item).display !== 'none',
        );

        return new Set(shown.map((item) => Math.round(item.getBoundingClientRect().top))).size;
      });

      check(lines === 1, `/authors/igor/page/10 on ${device}: its pagination wraps onto ${String(lines)} lines`);

      // At the end of the line: its last item on the list's own end.
      const [listEnd, lastEnd] = await pagination.evaluate((nav) => {
        const content = nav.querySelector('[data-slot="pagination-content"]');

        const shown = [...nav.querySelectorAll('[data-slot="pagination-item"]')].filter(
          (item) => getComputedStyle(item).display !== 'none',
        );

        return [content?.getBoundingClientRect().right ?? 0, shown.at(-1)?.getBoundingClientRect().right ?? -1];
      });

      check(
        Math.abs(listEnd - lastEnd) < 1,
        `/authors/igor/page/10 on ${device}: its pagination is not at the line's end`,
      );
      await pagination.getByRole('button').first().tap();
      check(
        (await phone.getByRole('menuitem', { name: 'Page 9' }).count()) === 1,
        `/authors/igor/page/10 on ${device}: the ellipsis does not list the hidden page 9`,
      );
      await phone.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });
    }

    // On a phone, a compact card's tags on the same center line as its avatars, side by side.
    if (!revealed) {
      await phone.goto(`${base}/blog/academy`, { waitUntil: 'networkidle' });

      const [tagMiddle, authorMiddle] = await phone.evaluate(() => {
        const middle = (slot: string): number => {
          const box = document.querySelector(`[data-slot="entry-card"] [data-slot="${slot}"]`)?.getBoundingClientRect();

          return box === undefined ? Number.NaN : (box.top + box.bottom) / 2;
        };

        return [middle('entry-card-tag'), middle('entry-card-author')];
      });

      check(
        Math.abs(tagMiddle - authorMiddle) < 1,
        `/blog/academy on ${device}: a card's tags ${String(Math.round(authorMiddle - tagMiddle))}px off its avatars`,
      );
      await phone.goto(`${base}${LISTING}`, { waitUntil: 'networkidle' });
    }

    // On a phone, the menu's toggle: two lines, crossed while the menu is open.
    if (!revealed) {
      const lineAngle = () =>
        phone.evaluate(() => {
          const icon = document.querySelector('[data-slot="navbar-toggle-icon"]');
          const matrix = icon === null ? 'none' : getComputedStyle(icon, '::before').transform;
          const [a = 1, b = 0] = matrix === 'none' ? [] : matrix.slice(7, -1).split(',').map(Number);

          return Math.round((Math.atan2(b, a) * 180) / Math.PI);
        });

      const closed = await lineAngle();

      await phone.locator('[data-slot="navbar-toggle"]').tap();
      const open = await settled(phone, lineAngle);

      await phone.locator('[data-slot="navbar-toggle"]').tap();
      check(
        closed === 0 && open === 45,
        `${LISTING} on ${device}: the toggle's lines at ${String(closed)}° closed, ${String(open)}° open`,
      );
    }

    // On a phone, the closed navbar as much room above its controls as below: no empty line for its closed menu.
    if (!revealed) {
      const [above, below] = await phone.evaluate(() => {
        const bar = document.querySelector('[data-slot="navbar"]')?.getBoundingClientRect();
        const toggle = document.querySelector('[data-slot="navbar-toggle"]')?.getBoundingClientRect();

        return [(toggle?.top ?? 0) - (bar?.top ?? 0), (bar?.bottom ?? 0) - (toggle?.bottom ?? 0)];
      });

      check(
        Math.abs(above - below) < 2,
        `${LISTING} on ${device}: the navbar's padding is ${String(above)} above, ${String(below)} below`,
      );
    }

    // On a phone, the navbar's toggle at the line's start and its extras at its end: never all packed at the start.
    if (!revealed) {
      const edges = await phone.evaluate(() => {
        const box = (slot: string): DOMRect | undefined =>
          document.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect();

        const navbar = document.querySelector('[data-slot="navbar"]');
        const padding = navbar === null ? 0 : Number.parseFloat(getComputedStyle(navbar).paddingInlineEnd);

        return { toggle: box('navbar-toggle'), extras: box('navbar-extras'), navbar: box('navbar'), padding };
      });

      const { toggle, extras, navbar } = edges;

      check(
        toggle !== undefined &&
          navbar !== undefined &&
          extras !== undefined &&
          Math.abs(navbar.right - edges.padding - extras.right) < 1 &&
          toggle.left < extras.left,
        `${LISTING} on ${device}: the navbar's extras are not at the end of its line`,
      );
    }

    const animation = await phone
      .locator('[data-slot="reveal-content"]')
      .evaluate((element) => getComputedStyle(element).animationName);

    check(
      (animation === 'fig-reveal') === revealed,
      `${LISTING} on ${device}: the footer's reveal is ${animation === 'fig-reveal' ? 'on' : 'off'}`,
    );
    await phone.close();
  }
});

// The documentation's section list (`/docs`): four cards prerendered on arrival; on a phone, pagination controls
// stay hidden and scrolling to the bottom fetches each static JSON batch until every card is rendered and the
// spinner sentinel disappears; on a desktop, the observer stays off (four cards remain on arrival) and pagination
// controls switch pages via `?page=N`.
scenario('Listings', 'Documentation batches and pagination', async (browser) => {
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  await phone.goto(`${base}/docs`, { waitUntil: 'networkidle' });
  const countCards = () => phone.locator('[data-slot="folder-list"] [data-slot="entry-card"]').count();
  const initial = await countCards();

  check(initial === 4, `/docs on a phone: expected 4 prerendered cards on arrival, got ${String(initial)}`);
  check(
    !(await phone.locator('[data-slot="section-list"] [data-slot="pagination"]').isVisible()),
    '/docs on a phone: desktop pagination should be hidden',
  );

  let shown = initial;

  while ((await phone.locator('[data-slot="section-list-status"]').count()) > 0) {
    const before = shown;

    await phone.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await phone.waitForFunction(
      (previous) => document.querySelectorAll('[data-slot="folder-list"] [data-slot="entry-card"]').length > previous,
      before,
    );
    shown = await countCards();
  }

  check(shown > 4, `/docs on a phone: expected more than 4 cards after scrolling, got ${String(shown)}`);

  // The blog's root (`/blog`) and category pages (`/blog/maquis`), without filters or sorting, share the same
  // mobile scroll-loading behavior: initial page 1 prerendered without pagination controls, remaining pages revealed
  // incrementally on scroll.
  for (const [url, selector, maxInitial, expectedTotal] of [
    // Every subfolder's own card or section, as the build lists them: never a count written by hand.
    [
      '/blog',
      '[data-slot="folder-list"] [data-slot="entry-card"]',
      4,
      findBlogFolderByUrl('/blog')?.subfolders.length ?? 0,
    ],
    ['/blog/maquis', '[data-slot="folder-section"]', 4, findBlogFolderByUrl('/blog/maquis')?.subfolders.length ?? 0],
  ] as const) {
    await phone.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    const startCount = await phone.locator(selector).count();

    check(
      startCount > 0 && startCount <= maxInitial && startCount < expectedTotal,
      `${url} on a phone: expected fewer than ${String(expectedTotal)} items before scrolling (at most ${String(maxInitial)}), got ${String(startCount)}`,
    );
    check(
      (await phone.locator('main [data-slot="page-select-trigger"], main [data-slot="pagination"]').count()) === 0,
      `${url} on a phone: pagination controls should be unmounted in scroll mode`,
    );
    let current = startCount;

    while ((await phone.locator('[data-slot="section-list-status"]').count()) > 0) {
      const before = current;

      await phone.evaluate(() => {
        window.scrollTo(0, document.documentElement.scrollHeight);
      });
      await phone.waitForFunction(([listSelector, prev]) => document.querySelectorAll(listSelector).length > prev, [
        selector,
        before,
      ] as const);
      current = await phone.locator(selector).count();
    }

    check(
      current === expectedTotal,
      `${url} on a phone: expected ${String(expectedTotal)} items after scrolling, got ${String(current)}`,
    );
  }

  await phone.close();

  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  const titles = (): Promise<string[]> =>
    desktop.evaluate(() =>
      [...document.querySelectorAll('[data-slot="folder-list"] [data-slot="entry-card-title"]')].map(
        (title) => title.textContent,
      ),
    );

  for (const route of ['/blog', '/docs']) {
    await desktop.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await desktop.evaluate(() => {
      document.documentElement.dataset['siteTheme'] = 'scandola';
      const main = document.querySelector('main');

      if (!(main instanceof HTMLElement)) throw new Error('Missing main');

      main.tabIndex = -1;
      main.focus();
    });
    await desktop.keyboard.press('Tab');
    check(
      await desktop.locator('main [data-slot="page-select-trigger"]').evaluate((select) => select.matches(':focus')),
      `${route}: the compact page select should receive Tab before the cards in the full layout`,
    );
  }

  await desktop.goto(`${base}/docs`, { waitUntil: 'networkidle' });
  const page1 = await titles();

  check(page1.length === 4, `/docs on a desktop: expected 4 cards on page 1, got ${String(page1.length)}`);
  check(
    (await desktop.locator('[data-slot="section-list-status"]').count()) === 0,
    '/docs on a desktop: scroll-loading sentinel should not be mounted',
  );
  check(
    (await desktop.locator('[data-slot="section-list"] [data-slot="page-select-trigger"]').isVisible()) &&
      (await desktop.locator('[data-slot="section-list"] [data-slot="pagination"]').isVisible()),
    '/docs on a desktop: pagination controls should be visible',
  );

  const sameLine = await desktop.evaluate(() => {
    const heading = document.querySelector('[data-slot="mdx-h1"]')?.getBoundingClientRect();

    const select = document
      .querySelector('[data-slot="section-list"] [data-slot="page-select-trigger"]')
      ?.getBoundingClientRect();

    return (
      heading !== undefined &&
      select !== undefined &&
      Math.abs(heading.top + heading.height / 2 - (select.top + select.height / 2)) < 2
    );
  });

  check(sameLine, '/docs on a desktop: page select should sit on the same line as the heading');
  await desktop.locator('[data-slot="section-list"] [data-slot="pagination-next"]').click();
  await desktop.waitForURL('**/docs/page/2');
  await desktop
    .waitForFunction(
      (first) =>
        document.querySelector('[data-slot="folder-list"] [data-slot="entry-card-title"]')?.textContent !== first,
      page1[0] ?? '',
    )
    .catch(() => undefined);
  const page2 = await titles();

  check(
    page2.length > 0 && JSON.stringify(page2) !== JSON.stringify(page1),
    `/docs on a desktop: page 2 did not replace page 1 cards (${JSON.stringify(page2)})`,
  );
  await desktop.goBack();
  await desktop.waitForURL((next) => next.pathname === '/docs' && !next.searchParams.has('page'));
  await until(desktop, async () => JSON.stringify(await titles()) === JSON.stringify(page1));
  check(
    JSON.stringify(await titles()) === JSON.stringify(page1),
    '/docs on a desktop: Back did not restore page 1 cards',
  );
  // Direct visit to prerendered `/docs/page/2` renders page 2 cards and navigates back to `/docs` via Previous.
  await desktop.goto(`${base}/docs/page/2`, { waitUntil: 'networkidle' });
  check(
    JSON.stringify(await titles()) === JSON.stringify(page2),
    '/docs/page/2 on a desktop: direct visit did not prerender page 2 cards',
  );
  // Every hub/listing page aligns its top `<h1>` at the same vertical position (`margin-block-start: 0`),
  // including category pages (`/blog/academy`) and prerendered section pages (`/docs/page/2`).
  const headingTops: Record<string, number> = {};

  for (const url of ['/blog', '/blog/academy', '/blog/academy/linting', '/docs', '/docs/page/2']) {
    await desktop.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    headingTops[url] = await desktop.evaluate(() =>
      Math.round(document.querySelector('main h1')?.getBoundingClientRect().top ?? -1),
    );
  }

  const expectedTop = headingTops['/blog'] ?? -1;

  check(
    expectedTop > 0 && Object.values(headingTops).every((top) => Math.abs(top - expectedTop) <= 1),
    `hub/listing pages do not align their top <h1> at the same height (${JSON.stringify(headingTops)})`,
  );
  // A tall table of contents on a long article stops its scrolling panel above the revealed footer so its last links
  // and scrollbar are never covered by the footer on a desktop.
  await desktop.goto(`${base}/blog/maquis/kitchen/serving-myrtle-liqueur-in-production`, {
    waitUntil: 'networkidle',
  });
  await desktop.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    window.dispatchEvent(new Event('scroll'));
  });

  const tocAboveFooter = await settled(desktop, () =>
    desktop.evaluate(() => {
      const panel = document.querySelector<HTMLElement>('[data-slot="toc-panel"]');
      const reveal = document.querySelector<HTMLElement>('[data-slot="reveal"]');
      const links = [...document.querySelectorAll<HTMLElement>('[data-slot="toc-link"]')];
      const last = links.at(-1);

      if (panel === null || reveal === null || last === undefined) return { ok: false, reason: 'missing elements' };

      panel.scrollTop = panel.scrollHeight;
      const panelRect = panel.getBoundingClientRect();
      const revealRect = reveal.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const hit = document.elementFromPoint(lastRect.left + 8, lastRect.top + lastRect.height / 2);

      return {
        ok: panelRect.bottom <= revealRect.top + 1 && lastRect.bottom <= revealRect.top + 1 && hit === last,
        panelBottom: Math.round(panelRect.bottom),
        revealTop: Math.round(revealRect.top),
        lastBottom: Math.round(lastRect.bottom),
        hitSlot: hit?.closest('[data-slot]')?.getAttribute('data-slot') ?? hit?.tagName ?? null,
      };
    }),
  );

  check(
    tocAboveFooter.ok,
    `/blog/maquis/kitchen/serving-myrtle-liqueur-in-production: footer overlaps table of contents (${JSON.stringify(tocAboveFooter)})`,
  );
  await desktop.goto(`${base}/docs/page/2`, { waitUntil: 'networkidle' });
  await desktop.locator('[data-slot="section-list"] [data-slot="pagination-previous"]').click();
  await desktop.waitForURL((next) => next.pathname === '/docs');
  await desktop
    .waitForFunction(
      (first) =>
        document.querySelector('[data-slot="folder-list"] [data-slot="entry-card-title"]')?.textContent === first,
      page1[0] ?? '',
    )
    .catch(() => undefined);
  check(
    JSON.stringify(await titles()) === JSON.stringify(page1),
    '/docs/page/2 on a desktop: Previous did not load page 1 cards from batch 0',
  );
  await desktop.close();
});

// The blog's archive: scroll-loaded in batches on a phone (merging consecutive batches of the same year without
// duplicating headings) and paginated on a desktop.
scenario('Listings', 'Archive batches, years and pagination', async (browser) => {
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  await phone.goto(`${base}/archive`, { waitUntil: 'networkidle' });
  const initialCount = await phone.locator('[data-slot="archive-post"]').count();

  check(initialCount === 50, `/archive on a phone: expected 50 initial posts, got ${String(initialCount)}`);
  check(
    (await phone.locator('[data-slot="section-list"] [data-slot="pagination"]:visible').count()) === 0 &&
      (await phone.locator('[data-slot="archive-toggle"]:visible').count()) === 0,
    '/archive on a phone: desktop pagination or show-all toggle is visible',
  );
  await phone.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await phone.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length >= 100);

  const afterScroll = await phone.evaluate(() => {
    const headings = [...document.querySelectorAll('[data-slot="archive-year"] h2')].map((h) => h.textContent ?? '');

    return {
      count: document.querySelectorAll('[data-slot="archive-post"]').length,
      headings,
      uniqueHeadings: new Set(headings).size,
    };
  });

  check(
    afterScroll.count >= 100 && afterScroll.uniqueHeadings === afterScroll.headings.length,
    `/archive on a phone: scroll batch failed or duplicated a year heading (${JSON.stringify(afterScroll)})`,
  );
  // Mobile recovery after a failed scroll batch: abort the next batch once, verify the retry alert appears,
  // click retry and confirm the next batch appends without duplicating year headings.
  let failOnce = true;

  await phone.route('**/archive-batches/**', async (route) => {
    if (failOnce) {
      failOnce = false;
      await route.abort();

      return;
    }

    await route.continue();
  });
  const beforeFailureCount = afterScroll.count;

  await phone.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await phone.locator('[data-slot="section-list-failure"]').waitFor({ state: 'visible' });
  await phone.locator('[data-slot="section-list-retry"]').click();
  await phone.waitForFunction(
    (previous) => document.querySelectorAll('[data-slot="archive-post"]').length >= previous + 50,
    beforeFailureCount,
  );
  await phone.unroute('**/archive-batches/**');

  const afterRetry = await phone.evaluate(() => {
    const headings = [...document.querySelectorAll('[data-slot="archive-year"] h2')].map((h) => h.textContent ?? '');

    return {
      count: document.querySelectorAll('[data-slot="archive-post"]').length,
      headings,
      uniqueHeadings: new Set(headings).size,
      failureVisible: document.querySelectorAll('[data-slot="section-list-failure"]').length,
    };
  });

  check(
    afterRetry.count >= beforeFailureCount + 50 &&
      afterRetry.uniqueHeadings === afterRetry.headings.length &&
      afterRetry.failureVisible === 0,
    `/archive on a phone: retry after batch failure did not recover (${JSON.stringify(afterRetry)})`,
  );
  const deepLink = phone.locator('[data-slot="archive-link"]').nth(beforeFailureCount + 49);
  const articleUrl = await deepLink.getAttribute('href');

  if (articleUrl === null) throw new Error('/archive on a phone: archive link has no destination');

  await deepLink.scrollIntoViewIfNeeded();
  check(
    await phone.evaluate(() => window.scrollY > window.innerHeight),
    '/archive on a phone: link is too near the top',
  );
  const destination = new URL(articleUrl, base).href;
  const archiveDocument = await phone.evaluate(() => performance.timeOrigin);

  await deepLink.tap();
  await phone.waitForURL(destination, { waitUntil: 'networkidle' });
  await phone.locator('[data-layout="article"] main').waitFor();
  const articleScroll = await phone.evaluate(() => window.scrollY);

  check(
    (await phone.evaluate(() => performance.timeOrigin)) === archiveDocument,
    '/archive on a phone: opening the article reloaded the document',
  );
  check(articleScroll === 0, `/archive on a phone: the article opened at scrollY=${String(articleScroll)}`);
  await phone.close();

  const desktop = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await desktop.goto(`${base}/archive`, { waitUntil: 'networkidle' });

  const firstPageLinks = await desktop
    .locator('[data-slot="archive-link"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

  check(
    firstPageLinks.length === 50,
    `/archive on a desktop: expected 50 posts on page 1, got ${String(firstPageLinks.length)}`,
  );
  // Toggle "Tout afficher" loads every post across all batches with unique year headings and hides pagination;
  // clicking again ("Paginer") returns to the paginated view.
  const toggle = desktop.locator('[data-slot="archive-toggle"]');

  check((await toggle.getAttribute('aria-pressed')) === 'false', '/archive on a desktop: toggle initially pressed');
  await toggle.click();
  await desktop.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length > 100);

  const allView = await desktop.evaluate(() => {
    const headings = [...document.querySelectorAll('[data-slot="archive-year"] h2')].map((h) => h.textContent ?? '');

    return {
      count: document.querySelectorAll('[data-slot="archive-post"]').length,
      headings,
      uniqueHeadings: new Set(headings).size,
      paginationVisible: document.querySelectorAll('[data-slot="section-list"] [data-slot="pagination"]').length,
      pressed: document.querySelector('[data-slot="archive-toggle"]')?.getAttribute('aria-pressed'),
    };
  });

  check(
    allView.count > 500 &&
      allView.uniqueHeadings === allView.headings.length &&
      allView.paginationVisible === 0 &&
      allView.pressed === 'true',
    `/archive on a desktop: show-all toggle failed (${JSON.stringify(allView)})`,
  );
  await toggle.click();
  await desktop.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length === 50);
  check(
    (await toggle.getAttribute('aria-pressed')) === 'false' &&
      (await desktop.locator('[data-slot="section-list"] [data-slot="pagination"]').count()) === 1,
    '/archive on a desktop: toggling back to paginated mode failed',
  );

  // The archive's layout: the pagination at least 24px below the last entry, entries at least 16px apart, and Next
  // keeping its button under the mouse, the viewport left where it was.
  const archiveSpacing = await desktop.evaluate(() => {
    const posts = [...document.querySelectorAll('[data-slot="archive-post"]')];
    const lastPost = posts.at(-1);
    const nav = document.querySelector('[data-slot="section-list"] [data-slot="pagination"]');
    const list = document.querySelector('[data-slot="archive-posts"]');

    return {
      paginationGap:
        lastPost && nav ? Math.round(nav.getBoundingClientRect().top - lastPost.getBoundingClientRect().bottom) : -1,
      rowGap: list ? Number.parseFloat(getComputedStyle(list).rowGap) : -1,
    };
  });

  check(
    archiveSpacing.paginationGap >= 24 && archiveSpacing.rowGap >= 16,
    `/archive on a desktop: pagination or entries too tight (${JSON.stringify(archiveSpacing)})`,
  );

  await desktop.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight - 120);
  });
  const beforeArchiveNext = await settled(desktop, () => placeOf(desktop, 'pagination-next'));

  await desktop.locator('[data-slot="section-list"] [data-slot="pagination-next"]').click();
  await desktop.waitForURL((next) => next.pathname === '/archive/page/2');
  await desktop.waitForFunction(
    (firstHref) => document.querySelector('[data-slot="archive-link"]')?.getAttribute('href') !== firstHref,
    firstPageLinks[0] ?? '',
  );
  const afterArchiveNext = await settled(desktop, () => placeOf(desktop, 'pagination-next'));

  check(
    Math.abs(afterArchiveNext.top - beforeArchiveNext.top) <= 1,
    `/archive on a desktop: clicking Next shifted the pagination (${JSON.stringify(beforeArchiveNext)} → ${JSON.stringify(afterArchiveNext)})`,
  );

  const secondPageLinks = await desktop
    .locator('[data-slot="archive-link"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

  check(
    secondPageLinks.length === 50 && secondPageLinks[0] !== firstPageLinks[0],
    `/archive on a desktop: page 2 did not replace page 1 posts`,
  );
  await desktop.goto(`${base}/archive/page/2`, { waitUntil: 'networkidle' });

  const directPage2Links = await desktop
    .locator('[data-slot="archive-link"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

  check(
    JSON.stringify(directPage2Links) === JSON.stringify(secondPageLinks),
    '/archive/page/2 on a desktop: direct visit did not prerender page 2 posts',
  );
  await desktop.close();
});

// The archive's controls hold still from the first paint to the end of hydration: the menus' code arrives later, and
// once left every control of the server's page blank meanwhile, or showed a remembered view late. The address of a page
// opens on that page, paginated, whatever the reader chose last; the toggle still works from there. On a slowed-down
// processor: a fast one hydrates before the first frame now and then, and hides what the prerendered page shows.
scenario('Listings', 'Archive controls on arrival', async (browser) => {
  for (const [path, remembered, all] of [
    ['/archive', 'paginate', false],
    ['/archive', 'all', true],
    ['/archive/page/16', 'all', false],
  ] as const) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

    await context.addInitScript((view) => {
      if (localStorage.getItem('figatellultimate-archive-view') === null)
        localStorage.setItem('figatellultimate-archive-view', view);

      // What a reader sees of the controls at each frame, from the parsed page on.
      const seen: string[] = [];

      const record = (): void => {
        const controls = [...document.querySelectorAll('[data-slot="archive-controls"] > *')]
          .filter((control) => getComputedStyle(control).display !== 'none' && control.tagName !== 'SELECT')
          .map((control) => {
            const box = control.getBoundingClientRect();
            const label = (control as HTMLElement).innerText.split('\n')[0]?.trim() ?? '';

            return `${label}@${String(Math.round(box.x))},${String(Math.round(box.y))}`;
          });

        const now = `${controls.join(' ')} ${getComputedStyle(controlsOf()).visibility}`;

        if (document.readyState !== 'loading' && seen.at(-1) !== now) seen.push(now);

        requestAnimationFrame(record);
      };

      const controlsOf = (): Element =>
        document.querySelector('[data-slot="archive-controls"]') ?? document.documentElement;

      Object.assign(window, { __archiveControls: seen });
      requestAnimationFrame(record);
    }, remembered);

    const page = await context.newPage();
    const devtools = await context.newCDPSession(page);

    await devtools.send('Emulation.setCPUThrottlingRate', { rate: 6 });

    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    const name = `${path} (last view: ${remembered})`;
    const toggle = page.locator('[data-slot="archive-toggle"]');

    // `data-batch-mode` comes with hydration. The prerendered page has the same controls: a click on them is lost.
    await page.waitForFunction(
      (shown) =>
        document.querySelector('[data-slot="section-list"][data-batch-mode]') !== null &&
        (shown
          ? document.querySelectorAll('[data-slot="archive-post"]').length > 100
          : document.querySelector('[data-slot="page-select-trigger"]') !== null),
      all,
    );
    const seen = await page.evaluate(() => (window as unknown as { __archiveControls: string[] }).__archiveControls);

    check(seen.length === 1, `${name}: the controls changed on arrival (${JSON.stringify(seen)})`);
    check((await toggle.getAttribute('aria-pressed')) === String(all), `${name}: the wrong view on arrival`);
    check(new URL(page.url()).pathname === path, `${name}: the address changed on arrival, to ${page.url()}`);

    if (path !== '/archive') {
      await toggle.click();
      await page.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length > 100);
      check(new URL(page.url()).pathname === '/archive', `${name}: everything shown at ${page.url()}`);
      await toggle.click();
      await page.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length === 50);
      check(
        (await page.locator('[data-slot="archive-controls"]').innerText()).includes('1 / 16') &&
          new URL(page.url()).pathname === '/archive',
        `${name}: paginating again did not give the first page (${page.url()})`,
      );
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });

      // From a last page shorter than the screen: the footer gains a button once the page is long, and shows in full.
      await page.locator('[data-slot="pagination-previous"]').click();
      await page.waitForURL(`${base}/archive/page/15`);
      await page.waitForFunction(() => document.querySelectorAll('[data-slot="archive-post"]').length === 50);

      const footer = await settled(page, () =>
        page.locator('[data-slot="site-footer"]').evaluate((element) => {
          const box = element.getBoundingClientRect();

          return { bottom: Math.round(box.bottom), height: Math.round(box.height), screen: window.innerHeight };
        }),
      );

      check(
        footer.bottom <= footer.screen + 1,
        `${name}: the footer is cut after Previous (${JSON.stringify(footer)})`,
      );
    }

    await context.close();
  }
});

// A phone keeps the archive's heading whole: the controls sit beside its first year, even with huge page numbers.
scenario('Layout', 'Archive controls on a phone', async (browser) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();

  await page.goto(`${base}/archive/page/16`, { waitUntil: 'networkidle' });
  await page.locator('[data-slot="page-select-value"]').evaluate((value) => {
    value.textContent = '5888885 / 5888886';
  });

  const layout = await page.evaluate(() => {
    const heading = document.querySelector('main h1');
    const year = document.querySelector('[data-slot="archive-year"] h2');
    const controls = document.querySelector('[data-slot="archive-controls"]');

    if (heading === null || year === null || controls === null) throw new Error('archive controls expected');

    const text = document.createRange();

    text.selectNodeContents(heading);

    return {
      headingLines: text.getClientRects().length,
      headingBottom: text.getBoundingClientRect().bottom,
      controlsTop: controls.getBoundingClientRect().top,
      sameYearRow: getComputedStyle(year).gridRowStart === getComputedStyle(controls).gridRowStart,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  check(layout.headingLines === 1, `/archive on a phone: the title wraps (${JSON.stringify(layout)})`);
  check(
    layout.controlsTop >= layout.headingBottom - 1 && layout.sameYearRow,
    `/archive on a phone: the controls do not sit beside the first year (${JSON.stringify(layout)})`,
  );
  check(layout.overflow <= 0, `/archive on a phone: huge page numbers overflow (${JSON.stringify(layout)})`);
  await context.close();
});

// A full-width listing shorter than the screen starts at the top, as any page: centered, its heading moved from one page
// of the same list to the next.
scenario('Layout', 'Short listings at the top in full width', async (browser) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  await context.addInitScript(() => {
    localStorage.setItem('figatellultimate-site-theme', 'scandola');
  });
  const page = await context.newPage();
  const tops: number[] = [];

  for (const path of ['/archive', '/archive/page/16']) {
    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    tops.push(await page.locator('main h1').evaluate((heading) => Math.round(heading.getBoundingClientRect().top)));
  }

  check(
    tops[0] === tops[1],
    `/archive/page/16 in full width: its heading at ${String(tops[1])}, at ${String(tops[0])} on the first page`,
  );
  await context.close();
});

// Navbar keyboard navigation: on a wide bar, ArrowRight/ArrowLeft traverse every top-level control including extras
// (search, locale switcher, appearance picker) and ArrowDown opens a closed section submenu; in the compact
// (hamburger) menu, ArrowDown on a closed section trigger moves down without opening its submenu.
scenario('Accessibility', 'Navbar keyboard navigation', async (browser, open) => {
  const wide = await open('/');

  const activeControl = (): Promise<{ slot: string | null; label: string }> =>
    wide.evaluate(() => {
      const active = document.activeElement;

      return {
        slot: active?.getAttribute('data-slot') ?? null,
        label: (active?.getAttribute('aria-label') ?? active?.textContent ?? '').trim(),
      };
    });

  await wide.locator('[data-slot="navbar-list"] [data-slot="navbar-link"]').first().focus();
  const visited: { slot: string | null; label: string }[] = [await activeControl()];

  for (let step = 0; step < 12; step++) {
    await wide.keyboard.press('ArrowRight');
    const next = await activeControl();
    const prev = visited.at(-1);

    if (next.slot === prev?.slot && next.label === prev.label) break;

    visited.push(next);
  }

  const visitedSlots = visited.map((entry) => entry.slot);

  check(
    visitedSlots.includes('navbar-trigger') &&
      visitedSlots.includes('search-dialog-trigger') &&
      visitedSlots.includes('locale-switcher') &&
      visitedSlots.at(-1) === 'appearance-trigger',
    `wide navbar ArrowRight did not traverse all controls (${JSON.stringify(visited)})`,
  );

  await wide.keyboard.press('ArrowLeft');
  const afterLeft = await activeControl();

  check(
    afterLeft.slot === 'locale-switcher',
    `wide navbar ArrowLeft did not move back from appearance-trigger (${JSON.stringify(afterLeft)})`,
  );

  const blogTrigger = wide.locator('[data-slot="navbar-trigger"]').first();

  await blogTrigger.focus();
  await wide.keyboard.press('ArrowDown');
  check(
    (await blogTrigger.getAttribute('aria-expanded')) === 'true',
    'wide navbar ArrowDown on closed section trigger did not open submenu',
  );
  await wide.close();

  const compact = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  await compact.goto(`${base}/`, { waitUntil: 'networkidle' });
  await compact.locator('[data-slot="navbar-toggle"]').click();

  for (const slot of ['navbar-toggle', 'search-dialog-trigger', 'locale-switcher', 'appearance-trigger'] as const) {
    await compact.locator(`[data-slot="${slot}"]`).focus();
    await compact.keyboard.press('ArrowDown');

    const landed = await compact.evaluate(() => ({
      slot: document.activeElement?.getAttribute('data-slot') ?? null,
      href: document.activeElement?.getAttribute('href') ?? null,
    }));

    check(
      landed.slot === 'navbar-link' && landed.href === '/',
      `compact navbar ArrowDown from ${slot} did not focus Accueil (${JSON.stringify(landed)})`,
    );
    await compact.keyboard.press('ArrowUp');
    const returned = await compact.evaluate(() => document.activeElement?.getAttribute('data-slot') ?? null);

    check(returned === slot, `compact navbar ArrowUp from Accueil did not return to ${slot} (${String(returned)})`);
  }

  const compactTrigger = compact.locator('[data-slot="navbar-trigger"]').first();

  await compactTrigger.focus();
  await compact.keyboard.press('ArrowDown');
  check(
    (await compactTrigger.getAttribute('aria-expanded')) === 'false',
    'compact navbar ArrowDown on closed section trigger opened its submenu',
  );
  const compactNextHref = await compact.evaluate(() => document.activeElement?.getAttribute('href') ?? null);

  check(
    compactNextHref !== null && new URL(compactNextHref, base).host === 'github.com',
    `compact navbar ArrowDown on closed Blog trigger did not move to menuEnd (${String(compactNextHref)})`,
  );
  await compact.close();
});

// An unknown URL: a real 404, yet a page of the site in its locale, with the navigation and a link home.
scenario('Navigation', 'Localized 404 status and links', async (browser) => {
  for (const [url, lang, title, home, link] of [
    ['/nope/never', 'fr', 'Page introuvable · Figatellultimate', '/', 'Retour à l’accueil'],
    ['/en/nope/never', 'en', 'Page not found · Figatellultimate', '/en', 'Back to the home page'],
  ] as const) {
    const missing = await browser.newPage();
    const response = await missing.goto(`${base}${url}`, { waitUntil: 'networkidle' });

    check(response?.status() === 404, `${url}: status ${String(response?.status())}, not 404`);
    check((await missing.locator('html').getAttribute('lang')) === lang, `${url}: not in ${lang}`);
    check((await missing.title()) === title, `${url}: titled « ${await missing.title()} »`);
    check((await missing.getByRole('navigation').count()) > 0, `${url}: without the site's navigation`);
    check((await missing.locator('[aria-current="page"]').count()) === 0, `${url}: a navigation item marked current`);
    check(
      (await missing.getByRole('link', { name: link }).getAttribute('href')) === home,
      `${url}: no link to ${home}`,
    );
    check(
      // Through next/image: `/_next/image?url=%2Fcovers%2Fplaceholder-151.jpeg&w=…`.
      decodeURIComponent((await missing.locator('[data-slot="backdrop-image"]').getAttribute('src')) ?? '').includes(
        '/_next/image?url=/covers/placeholder-151.jpeg',
      ),
      `${url}: without its backdrop through next/image`,
    );
    await missing.close();
  }
});

let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
let server: ReturnType<typeof spawn> | undefined;

try {
  await run(
    async () => {
      const nextCli = createRequire(import.meta.url).resolve('next/dist/bin/next');

      const child = spawn(process.execPath, [nextCli, 'start', '-p', values.port], {
        cwd: join(import.meta.dirname, '..'),
        stdio: 'ignore',
      });

      server = child;
      await once(child, 'spawn');
      let ready = false;

      for (let i = 0; i < 60; i++) {
        if (child.exitCode !== null) throw new Error(`next start exited early with code ${String(child.exitCode)}`);

        const up = await fetch(`${base}/`).then(
          (response) => response.ok,
          () => false,
        );

        if (up) {
          ready = true;
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      if (!ready) throw new Error(`next start did not respond on ${base} within 30s`);

      browser = await chromium.launch();

      return browser;
    },
    { isAlive: () => server?.exitCode === null },
  );
} finally {
  try {
    await browser?.close();
  } finally {
    server?.kill();
    suite.finish(process.env['EXAMPLE_BROWSE_REPORT']);
  }
}
