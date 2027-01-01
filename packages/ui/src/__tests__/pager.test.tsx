// @vitest-environment happy-dom
import '../styles.css';

import { cleanup, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { Pager } from '../index.js';

const LABELS = { nav: '«pages»', previous: '«précédent»', next: '«suivant»' };
const INSTALLATION = { url: '/docs/installation', title: 'Installation' };
const CONFIGURATION = { url: '/docs/configuration', title: 'Configuration' };

afterEach(() => {
  cleanup();
});

describe('Pager', () => {
  it('links the previous then the next page, each named by its word and its title, and passes axe @allure.label.tag:accessibility', async () => {
    render(<Pager previous={INSTALLATION} next={CONFIGURATION} labels={LABELS} />);
    const nav = screen.getByRole('navigation', { name: '«pages»' });
    const links = within(nav).getAllByRole('link');

    expect(links.map((link) => [link.textContent, link.getAttribute('href'), link.getAttribute('rel')])).toEqual([
      ['«précédent»Installation', '/docs/installation', 'prev'],
      ['«suivant»Configuration', '/docs/configuration', 'next'],
    ]);

    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it('shows the page’s place in its section between the two links, given as a label @allure.label.tag:navigation', () => {
    render(<Pager previous={INSTALLATION} next={CONFIGURATION} labels={{ ...LABELS, progress: '«4 sur 12»' }} />);
    const nav = screen.getByRole('navigation', { name: '«pages»' });

    expect([...nav.children].map((child) => child.textContent)).toEqual([
      '«précédent»Installation',
      '«4 sur 12»',
      '«suivant»Configuration',
    ]);
  });

  it.skipIf(navigator.userAgent.includes('HappyDOM'))(
    'keeps equal columns for documentation and series links, even at either end @allure.label.tag:layout',
    async () => {
      const { page } = await import('vitest/browser');
      const short = { url: '/blog', title: 'Blog' };

      try {
        for (const width of [320, 1280]) {
          await page.viewport(width, 800);

          for (const [labels, title] of [
            [{ nav: 'Pages', previous: 'Précédent', next: 'Suivant', progress: '2 / 12' }, 'Rédaction du contenu'],
            [{ nav: 'Series', previous: 'Previous', next: 'Next' }, 'TypeScriptConfiguration'],
          ] as const) {
            const long = { url: '/guide', title };
            const { rerender, unmount } = render(<Pager previous={long} next={short} labels={labels} />);
            const nav = screen.getByRole('navigation');
            const links = within(nav).getAllByRole('link');

            expect(links).toHaveLength(2);

            const left = within(nav)
              .getByRole('link', { name: labels.previous + ' ' + title })
              .getBoundingClientRect();

            const right = within(nav)
              .getByRole('link', { name: labels.next + ' Blog' })
              .getBoundingClientRect();

            expect(left.width).toBeGreaterThan(0);
            expect(left.width).toBeCloseTo(right.width, 0);
            expect(left.height).toBe(right.height);
            expect(left.right).toBeLessThan(right.left);
            expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);

            for (const link of links) expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth);

            rerender(<Pager next={long} labels={labels} />);
            expect(within(nav).getByRole('link').getBoundingClientRect().left).toBeCloseTo(right.left, 0);
            rerender(<Pager previous={short} labels={labels} />);
            expect(within(nav).getByRole('link').getBoundingClientRect().width).toBeCloseTo(left.width, 0);
            unmount();
          }
        }
      } finally {
        await page.viewport(1280, 800);
      }
    },
  );

  it('shows only the side that exists, and nothing without a page on either side @allure.label.tag:navigation', () => {
    const { rerender, container } = render(<Pager next={CONFIGURATION} labels={LABELS} />);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/docs/configuration']);

    rerender(<Pager labels={{ ...LABELS, progress: '«1 sur 1»' }} />);

    expect(container.innerHTML).toBe('');
  });
});
