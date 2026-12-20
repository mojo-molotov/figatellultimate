// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cleanup, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { Pager } from '../index.js';

const CONTENT_CSS = readFileSync(resolve(import.meta.dirname, '../styles/content.css'), 'utf8');

function ruleBody(selector: string): string {
  const escaped = selector.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  const match = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(CONTENT_CSS);

  return match?.[1] ?? '';
}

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

  it('shows only the side that exists, and nothing without a page on either side @allure.label.tag:navigation', () => {
    const { rerender, container } = render(<Pager next={CONFIGURATION} labels={LABELS} />);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/docs/configuration']);

    rerender(<Pager labels={{ ...LABELS, progress: '«1 sur 1»' }} />);

    expect(container.innerHTML).toBe('');
  });

  it('stretches both links to equal height with vertically centered content and keeps progress centered @allure.label.tag:layout', () => {
    expect(ruleBody("[data-slot='pager']")).toMatch(/align-items:\s*stretch;/);
    expect(ruleBody("[data-slot='pager-link']")).toMatch(/align-content:\s*center;/);
    expect(ruleBody("[data-slot='pager-progress']")).toMatch(/align-self:\s*center;/);
  });
});
