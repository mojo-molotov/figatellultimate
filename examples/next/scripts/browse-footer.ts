import type { AcceptanceSuite } from './acceptance.ts';
import type { RegisterBrowseScenario } from './browse-scenarios.ts';

/** Checks footer behavior against the running example. */
export function checkFooter(base: string, scenario: RegisterBrowseScenario, check: AcceptanceSuite['check']): void {
  // The footer return button follows the room measured by Reveal as the viewport changes.
  scenario('Footer', 'Inline return button visibility', async (browser) => {
    const wide = { width: 1280, height: 1200 };
    const page = await browser.newPage({ viewport: wide, reducedMotion: 'reduce' });
    const returnButton = page.locator('[data-slot="site-footer"]').getByRole('button', { name: 'Retour haut de page' });

    for (const url of ['/blog', '/docs']) {
      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
      check(!(await returnButton.isVisible()), `${url}: the footer return button is visible on a short page`);

      await page.setViewportSize({ ...wide, height: 420 });
      await returnButton.waitFor({ state: 'visible' });

      await page.setViewportSize(wide);
      await returnButton.waitFor({ state: 'hidden' });
    }

    await page.close();
  });

  // The return button slides in after some scrolling and starts sliding out when the footer reaches it.
  scenario('Footer', 'Return button animation and focus', async (browser) => {
    for (const [url, label, viewport] of [
      ['/', 'Revenir en haut de page', { width: 1280, height: 900 }],
      ['/en', 'Back to top', { width: 390, height: 844 }],
    ] as const) {
      const page = await browser.newPage({ viewport, hasTouch: url === '/en', reducedMotion: 'no-preference' });
      const button = page.locator('[data-slot="back-to-top"]');
      const frame = page.locator('[data-slot="back-to-top-frame"]');

      const scrollTo = async (top: number): Promise<void> => {
        await page.evaluate((position) => window.scrollTo({ top: position, behavior: 'instant' }), top);
      };

      const offscreen = () => button.evaluate((element) => element.getBoundingClientRect().top >= window.innerHeight);

      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
      await scrollTo(100);
      check(!(await button.isVisible()) && (await offscreen()), `${url}: the back-to-top button appears too early`);

      await scrollTo(480);
      await button.and(page.getByRole('button', { name: label })).waitFor();
      check(await button.isEnabled(), `${url}: the back-to-top button cannot be used while reading`);

      const slide = await button.evaluate(async (element) => {
        await Promise.all(element.getAnimations().map((animation) => animation.finished));
        const style = getComputedStyle(element);

        return {
          animated: style.transitionProperty.includes('translate'),
          bottom: element.getBoundingClientRect().bottom,
          viewport: window.innerHeight,
        };
      });

      check(
        slide.animated && slide.bottom < slide.viewport,
        `${url}: the back-to-top button did not slide into the viewport (${JSON.stringify(slide)})`,
      );

      const exit = await frame.evaluate((element) => {
        const footer = document.querySelector('[data-slot="reveal"]:has([data-slot="site-footer"])');
        const control = element.querySelector<HTMLButtonElement>('[data-slot="back-to-top"]');

        if (footer === null || control === null) throw new Error('Missing footer reveal or return button');

        const overlap = footer.getBoundingClientRect().top - element.getBoundingClientRect().bottom + 6;
        const controller = new AbortController();

        return new Promise<boolean>((resolve) => {
          const timeout = window.setTimeout(() => {
            controller.abort();
            resolve(false);
          }, 1500);

          control.addEventListener(
            'transitionrun',
            (event) => {
              if (event.propertyName !== 'translate') return;

              window.clearTimeout(timeout);
              controller.abort();
              const style = getComputedStyle(control);

              resolve(control.disabled && style.pointerEvents === 'none' && style.visibility === 'visible');
            },
            { signal: controller.signal },
          );
          window.scrollBy({ top: overlap, behavior: 'instant' });
        });
      });

      check(exit, `${url}: the back-to-top button did not stay visible and disabled while sliding out at the footer`);

      await button.waitFor({ state: 'hidden' });
      check(await offscreen(), `${url}: the hidden back-to-top button did not leave the viewport`);

      await scrollTo(1_000_000);

      const footerReceivesPointer = await page
        .waitForFunction(
          () => {
            const element = document.querySelector('[data-slot="back-to-top-frame"]');

            if (element === null) return false;

            const { x, y, width, height } = element.getBoundingClientRect();
            const hit = document.elementFromPoint(x + width / 2, y + height / 2);

            return hit !== null && hit.closest('[data-slot="site-footer"]') !== null;
          },
          null,
          { timeout: 5000 },
        )
        .then(
          () => true,
          () => false,
        );

      check(footerReceivesPointer, `${url}: the footer did not receive the pointer at the bottom of the page`);

      await scrollTo(480);
      await page.waitForFunction(() => document.querySelector('[data-slot="back-to-top"]:enabled') !== null);
      await button.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(
        () => window.scrollY < 1 && document.querySelector('[data-slot="back-to-top"]:disabled'),
      );
      check(
        await page.evaluate(() => document.activeElement === document.getElementById('content')),
        `${url}: the back-to-top button left keyboard focus away from the top of the page`,
      );

      const footer = page.locator('[data-slot="site-footer"]');
      const logo = footer.getByRole('link', { name: 'GitHub', exact: true });
      const returnButton = footer.getByRole('button', { name: url === '/en' ? 'Back to top' : 'Retour haut de page' });

      for (const look of ['maquis', 'scandola'] as const) {
        if (look === 'scandola') {
          await page.evaluate(() => localStorage.setItem('figatellultimate-site-theme', 'scandola'));
          await page.reload({ waitUntil: 'networkidle' });
          await page.waitForFunction(() => document.documentElement.dataset['siteTheme'] === 'scandola');
        }

        await scrollTo(1_000_000);
        await returnButton.focus();
        // Let the browser settle the footer's scroll-driven position before measuring and pressing Space.
        await page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => resolve());
              });
            }),
        );
        const [returnBox, logoBox] = await Promise.all([returnButton.boundingBox(), logo.boundingBox()]);
        const beside = look === 'scandola' && url === '/';

        check(
          returnBox !== null &&
            logoBox !== null &&
            (beside
              ? returnBox.x + returnBox.width <= logoBox.x && Math.abs(returnBox.y - logoBox.y) < 2
              : returnBox.y >= logoBox.y + logoBox.height),
          `${url} (${look}): the footer return button is misplaced relative to GitHub`,
        );

        const before = page.url();

        await page.keyboard.press('Space');
        await page.waitForFunction(
          () => window.scrollY < 2 && document.activeElement === document.getElementById('content'),
        );
        check(page.url() === before, `${url} (${look}): the footer return button changed the URL`);
      }

      await page.close();
    }
  });

  // Pressing a button in the exposed part of the footer must leave the page in place until the click fires.
  scenario('Footer', 'Return button with partial Reveal', async (browser) => {
    const url = '/blog/academy';
    const page = await browser.newPage({ viewport: { width: 1280, height: 600 }, reducedMotion: 'no-preference' });

    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
    const footer = page.locator('#figatellultimate-site-footer[data-revealing]');
    const button = footer.getByRole('button', { name: 'Retour haut de page' });

    const position = await button.evaluate(async (control) => {
      const slot = control.closest('[data-slot="reveal"]');
      const sheet = slot?.querySelector('[data-slot="reveal-content"]');
      const github = slot?.querySelector('a[aria-label="GitHub"]');

      if (slot === null || sheet == null || github == null) throw new Error('Missing footer reveal or GitHub link');

      const amount = sheet.getBoundingClientRect().bottom - control.getBoundingClientRect().top + 2;
      const top = window.scrollY + slot.getBoundingClientRect().top - window.innerHeight + amount;

      window.scrollTo({ top, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const clip = slot.getBoundingClientRect();
      const box = control.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;

      return {
        x,
        y,
        scroll: window.scrollY,
        partlyRevealed:
          clip.bottom > window.innerHeight &&
          github.getBoundingClientRect().bottom < clip.top &&
          control.contains(document.elementFromPoint(x, y)),
      };
    });

    check(position.partlyRevealed, `${url}: the test did not expose the return button alone`);
    await page.mouse.move(position.x, position.y);
    await page.mouse.down();

    const afterPress = await page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => requestAnimationFrame(resolve));

      return window.scrollY;
    });

    await page.mouse.up();
    check(Math.abs(afterPress - position.scroll) < 2, `${url}: pressing the return button scrolled to the footer`);
    await page.waitForFunction(() => window.scrollY < 2 && document.activeElement?.id === 'content');
    await page.close();
  });
}
