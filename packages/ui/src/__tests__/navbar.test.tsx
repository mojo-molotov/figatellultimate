// @vitest-environment happy-dom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { LocaleSwitcher, Navbar, type NavbarLabels, type NavigationNode } from '../index.js';

const ITEMS: readonly NavigationNode[] = [
  { kind: 'entry', url: '/', title: '«Accueil»', key: '' },
  { kind: 'entry', url: '/about', title: '«À propos»', key: 'about' },
  {
    kind: 'section',
    label: 'content.pages.docs.$.title',
    url: '/docs',
    children: [
      { kind: 'entry', url: '/docs/setup', title: '«Installation»', key: 'docs/setup' },
      {
        kind: 'section',
        label: 'content.pages.docs.deep.$.title',
        children: [{ kind: 'entry', url: '/docs/deep/inner', title: '«Au fond»', key: 'docs/deep/inner' }],
      },
    ],
  },
  {
    kind: 'section',
    label: 'nav.blog',
    url: '/blog',
    children: [{ kind: 'section', label: 'content.blog.news.$.title', url: '/blog/news', children: [] }],
  },
];

const LABELS: NavbarLabels = { nav: '«navigation»', menu: '«menu»' };
const translate = (key: string): string => `«${key}»`;
const inBrowser = !navigator.userAgent.includes('HappyDOM');

function renderNavbar(current?: string, dir?: 'ltr' | 'rtl') {
  const user = userEvent.setup();

  const navbar = (at?: string) => (
    <header>
      <Navbar items={ITEMS} current={at} t={translate} labels={LABELS} dir={dir}>
        <span>«extra»</span>
      </Navbar>
    </header>
  );

  const { rerender } = render(navbar(current));

  /** The app moved to another page, as its router gives the navbar its new `current`. */
  const navigate = (at: string): void => {
    rerender(navbar(at));
  };

  return { user, navigate };
}

/**
 * axe-core on the document. An open section has Radix NavigationMenu's focus proxy after its trigger, an `aria-hidden`
 * span with `tabindex="0"` that moves Tab into the content, and `aria-hidden-focus` reports it. This is Radix's
 * behavior, accepted like its focus guards, so that one element is excluded and the rest is checked.
 */
async function violations(): Promise<string[]> {
  const result = await axe.run(
    { include: [['body']], exclude: [['span[aria-hidden="true"][tabindex="0"]']] },
    { rules: { region: { enabled: false } } },
  );

  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`);
}

const focused = (): Element | null => document.activeElement;

afterEach(() => {
  cleanup();
});

describe('Navbar', () => {
  it('is a navigation landmark of entry links and section triggers, named by their visible text @allure.label.tag:accessibility', () => {
    renderNavbar('/about');
    const nav = screen.getByRole('navigation', { name: '«navigation»' });

    const home = within(nav).getByRole('link', { name: '«Accueil»' });

    expect(home.getAttribute('href')).toBe('/');
    expect(home.getAttribute('aria-label')).toBe('«Accueil»');
    expect(home.getAttribute('data-home')).toBe('');
    expect(within(nav).getByRole('link', { name: '«À propos»' }).getAttribute('aria-current')).toBe('page');
    expect(within(nav).getByRole('button', { name: '«content.pages.docs.$.title»' })).toBeDefined();
    expect(within(nav).getByRole('button', { name: '«nav.blog»' })).toBeDefined();
  });

  it('settles around a measurement: its transitions off while it is measured whole, and until its own look is back @allure.label.tag:navigation', async () => {
    const changes: string[] = [];

    const observer = new MutationObserver((records) => {
      for (const record of records)
        if (record.target instanceof HTMLElement && record.target.dataset['slot'] === 'navbar')
          changes.push(record.attributeName ?? '');
    });

    observer.observe(document.body, {
      subtree: true,
      attributeFilter: ['data-measuring', 'data-settling'],
    });
    renderNavbar();
    // Each attribute set, then removed: settling around measuring, for every measurement (a browser measures again
    // once its fonts load), neither left once measured.
    const settled = ['data-settling', 'data-measuring', 'data-measuring', 'data-settling'];

    await waitFor(() => {
      expect(changes.length).toBeGreaterThan(0);
    });
    expect(changes.length % settled.length).toBe(0);
    expect(changes).toEqual(changes.map((_, index) => settled[index % settled.length]));
    const navbar = screen.getByRole('navigation', { name: LABELS.nav }).closest('[data-slot="navbar"]');

    expect([navbar?.hasAttribute('data-measuring'), navbar?.hasAttribute('data-settling')]).toEqual([false, false]);
    observer.disconnect();
  });

  it('passes axe, closed and with a section open @allure.label.severity:critical @allure.label.tag:accessibility', async () => {
    const { user } = renderNavbar('/docs/setup');

    expect(await violations()).toEqual([]);
    await user.click(screen.getByRole('button', { name: '«content.pages.docs.$.title»' }));
    expect(screen.getByRole('link', { name: '«Installation»' })).toBeDefined();
    expect(await violations()).toEqual([]);
  });

  it('keyboard: Enter opens a section, Tab enters it, Escape closes it back to its trigger @allure.label.severity:critical @allure.label.tag:accessibility', async () => {
    const { user } = renderNavbar();
    const trigger = screen.getByRole('button', { name: '«content.pages.docs.$.title»' });

    trigger.focus();
    await user.keyboard('{Enter}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await user.tab();
    // The section's own page first, then its entries.
    expect(focused()?.textContent).toBe('«content.pages.docs.$.title»');
    expect(focused()?.getAttribute('href')).toBe('/docs');
    await user.tab();
    expect(focused()?.getAttribute('href')).toBe('/docs/setup');
    await user.keyboard('{Escape}');
    expect(focused()).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('keyboard: ↓ opens a closed section into its first link, ↓/↑/Home/End move between links, Escape returns to the trigger @allure.label.tag:accessibility', async () => {
    const { user } = renderNavbar();
    const trigger = screen.getByRole('button', { name: '«content.pages.docs.$.title»' });

    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focused()?.getAttribute('href')).toBe('/docs');
    await user.keyboard('{ArrowDown}');
    expect(focused()?.getAttribute('href')).toBe('/docs/setup');
    await user.keyboard('{End}');
    expect(focused()?.getAttribute('href')).toBe('/docs/deep/inner');
    await user.keyboard('{ArrowUp}');
    expect(focused()?.getAttribute('href')).toBe('/docs/setup');
    await user.keyboard('{Home}');
    expect(focused()?.getAttribute('href')).toBe('/docs');
    await user.keyboard('{Escape}');
    expect(focused()).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    // Reopening with ↓ still focuses the first link.
    await user.keyboard('{ArrowDown}');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focused()?.getAttribute('href')).toBe('/docs');
  });

  it('keyboard: →/←/Home/End move across the whole wide navbar including extras, reversed right to left @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(
      <header>
        <Navbar items={ITEMS} t={translate} labels={LABELS} menuEnd={<a href="/github">«GitHub»</a>}>
          <button type="button">«Rechercher»</button>
          <button type="button">«Français»</button>
          <button type="button">«Apparence»</button>
        </Navbar>
      </header>,
    );

    const expected = [
      '«Accueil»',
      '«À propos»',
      '«content.pages.docs.$.title»',
      '«nav.blog»',
      '«Rechercher»',
      '«Français»',
      '«Apparence»',
    ];

    screen.getByRole('link', { name: '«Accueil»' }).focus();

    for (const label of expected.slice(1)) {
      await user.keyboard('{ArrowRight}');
      expect(focused()?.textContent).toBe(label);
    }

    // Stays on the last extra button rather than wrapping or jumping back.
    await user.keyboard('{ArrowRight}');
    expect(focused()?.textContent).toBe('«Apparence»');

    // Moving back with ← crosses from extras back into the navigation list.
    for (const label of expected.slice(0, -1).reverse()) {
      await user.keyboard('{ArrowLeft}');
      expect(focused()?.textContent).toBe(label);
    }

    await user.keyboard('{End}');
    expect(focused()?.textContent).toBe('«Apparence»');
    await user.keyboard('{Home}');
    expect(focused()?.textContent).toBe('«Accueil»');

    cleanup();
    const rtlUser = userEvent.setup();

    render(
      <header>
        <Navbar items={ITEMS} t={translate} labels={LABELS} dir="rtl">
          <button type="button">«Rechercher»</button>
          <button type="button">«Apparence»</button>
        </Navbar>
      </header>,
    );

    screen.getByRole('link', { name: '«Accueil»' }).focus();
    await rtlUser.keyboard('{ArrowLeft}');
    expect(focused()?.textContent).toBe('«À propos»');
    await rtlUser.keyboard('{End}');
    expect(focused()?.textContent).toBe('«Apparence»');
    await rtlUser.keyboard('{ArrowRight}');
    expect(focused()?.textContent).toBe('«Rechercher»');
    await rtlUser.keyboard('{ArrowRight}');
    expect(focused()?.textContent).toBe('«nav.blog»');
  });

  it('keyboard: ↑/↓ never move between the wide navbar’s links, in its list as in its extras @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(
      <header>
        <Navbar items={ITEMS} t={translate} labels={LABELS}>
          <button type="button">«Rechercher»</button>
        </Navbar>
      </header>,
    );

    for (const name of ['«Accueil»', '«À propos»', '«Rechercher»']) {
      const control = screen.getByRole(name === '«Rechercher»' ? 'button' : 'link', { name });

      control.focus();
      await user.keyboard('{ArrowDown}');
      expect(focused()).toBe(control);
      await user.keyboard('{ArrowUp}');
      expect(focused()).toBe(control);
    }
  });

  it('keyboard: ↓ opens the wide navbar’s locale menu and focuses its first language @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(
      <header>
        <Navbar items={ITEMS} t={translate} labels={LABELS}>
          <LocaleSwitcher
            links={[
              { locale: 'fr', url: '/', kind: 'entry', current: true },
              { locale: 'en', url: '/en', kind: 'entry', current: false },
            ]}
            names={(locale) => (locale === 'fr' ? 'Français' : 'English')}
            labels={{ language: 'Langue' }}
          />
        </Navbar>
      </header>,
    );
    // Found again each time: the menu's own trigger takes the button's place as it opens.
    const trigger = () => screen.getByRole('button', { name: 'Langue Français', hidden: true });

    trigger().focus();
    await user.keyboard('{ArrowDown}');
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(await screen.findByRole('menuitem', { name: 'Français' })).toBe(focused());
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe(screen.getByRole('menuitem', { name: 'English' }));
    await user.keyboard('{Escape}');
    expect(focused()).toBe(trigger());
  });

  // Without styles.css, real browsers measure scrollWidth <= clientWidth on a 1280px viewport and strip a forced
  // `data-compact`; real-browser compact keyboard coverage lives in `navbar-layout.test.tsx` with natural layout overflow.
  it.skipIf(inBrowser)(
    'keyboard (compact): ↓ on a closed section trigger moves down without opening it, while Enter opens it @allure.label.tag:accessibility',
    async () => {
      const user = userEvent.setup();

      render(
        <header>
          <Navbar items={ITEMS} t={translate} labels={LABELS} menuEnd={<a href="/github">«GitHub»</a>}>
            <button type="button">«Rechercher»</button>
            <button type="button">«Apparence»</button>
          </Navbar>
        </header>,
      );

      const navbar = document.querySelector('[data-slot="navbar"]');

      if (!(navbar instanceof HTMLElement)) throw new Error('no navbar');

      navbar.setAttribute('data-compact', '');

      // Top row: ←/→ move between the compact menu toggle and the extras.
      const toggle = screen.getByRole('button', { name: '«menu»' });

      toggle.focus();
      await user.keyboard('{ArrowRight}');
      expect(focused()?.textContent).toBe('«Rechercher»');
      await user.keyboard('{ArrowRight}');
      expect(focused()?.textContent).toBe('«Apparence»');
      await user.keyboard('{Home}');
      expect(focused()).toBe(toggle);

      // Open the compact menu: ↓ from the close toggle or any top-bar control enters the first menu item, and ↑ from
      // the first item returns to the control it came from.
      await user.click(toggle);
      toggle.focus();
      await user.keyboard('{ArrowDown}');
      expect(focused()?.textContent).toBe('«Accueil»');
      await user.keyboard('{ArrowUp}');
      expect(focused()).toBe(toggle);

      const searchButton = screen.getByRole('button', { name: '«Rechercher»' });

      searchButton.focus();
      await user.keyboard('{ArrowDown}');
      expect(focused()?.textContent).toBe('«Accueil»');
      await user.keyboard('{ArrowUp}');
      expect(focused()).toBe(searchButton);

      const docsTrigger = screen.getByRole('button', { name: '«content.pages.docs.$.title»' });
      const blogTrigger = screen.getByRole('button', { name: '«nav.blog»' });

      docsTrigger.focus();
      await user.keyboard('{ArrowDown}');
      expect(docsTrigger.getAttribute('aria-expanded')).toBe('false');
      expect(focused()).toBe(blogTrigger);

      // Pressing ↓ on the closed Blog trigger must not open its submenu; it moves down to menuEnd instead.
      await user.keyboard('{ArrowDown}');
      expect(blogTrigger.getAttribute('aria-expanded')).toBe('false');
      expect(focused()?.textContent).toBe('«GitHub»');

      // ↑ returns to Blog; Enter opens it, and ↓ on the open trigger enters its inline submenu.
      await user.keyboard('{ArrowUp}');
      expect(focused()).toBe(blogTrigger);
      await user.keyboard('{Enter}');
      expect(blogTrigger.getAttribute('aria-expanded')).toBe('true');
      await user.keyboard('{ArrowDown}');
      expect(focused()?.getAttribute('href')).toBe('/blog');
    },
  );

  it('marks the section holding the current page, and nests subsections as groups @allure.label.tag:navigation', async () => {
    const { user } = renderNavbar('/docs/deep/inner');

    const item = screen
      .getByRole('button', { name: '«content.pages.docs.$.title»' })
      .closest('[data-slot="navbar-item"]');

    expect(item?.hasAttribute('data-active')).toBe(true);
    await user.click(screen.getByRole('button', { name: '«content.pages.docs.$.title»' }));
    expect(screen.getByRole('link', { name: '«Au fond»' }).getAttribute('aria-current')).toBe('page');
  });

  it('marks the section holding a page it does not list (a post under its listing) @allure.label.tag:navigation', () => {
    renderNavbar('/blog/news/a-post');
    const item = screen.getByRole('button', { name: '«nav.blog»' }).closest('[data-slot="navbar-item"]');

    expect(item?.hasAttribute('data-active')).toBe(true);
    // A mere prefix of a name is not a section's page: `/docsy` is not under `/docs`.
    cleanup();
    renderNavbar('/docsy');

    const docs = screen
      .getByRole('button', { name: '«content.pages.docs.$.title»' })
      .closest('[data-slot="navbar-item"]');

    expect(docs?.hasAttribute('data-active')).toBe(false);
  });

  it('marks a section active below its URL with trailing slashes @allure.label.tag:navigation', () => {
    render(
      <Navbar
        items={[{ kind: 'section', label: 'Blog', url: '/blog/', children: [] }]}
        current="/blog/a-post/"
        t={translate}
        labels={LABELS}
      />,
    );

    expect(
      screen.getByRole('button', { name: '«Blog»' }).closest('[data-slot="navbar-item"]')?.hasAttribute('data-active'),
    ).toBe(true);
  });

  it('a section’s content is flat: linked subsections are hoisted, folders without a page add nothing @allure.label.tag:navigation', async () => {
    const user = userEvent.setup();

    render(
      <Navbar
        items={[
          {
            kind: 'section',
            label: 'blog',
            children: [
              {
                kind: 'section',
                label: 'news',
                children: [
                  { kind: 'section', label: 'bot', url: '/blog/news/bot', children: [] },
                  { kind: 'section', label: 'site', url: '/blog/news/site', children: [] },
                ],
              },
              {
                kind: 'section',
                label: 'guides',
                children: [{ kind: 'section', label: 'start', url: '/blog/guides/start', children: [] }],
              },
            ],
          },
        ]}
        t={translate}
        labels={LABELS}
      />,
    );
    await user.click(screen.getByRole('button', { name: '«blog»' }));
    const content = document.querySelector('[data-slot="navbar-content"]');

    if (!(content instanceof HTMLElement)) throw new Error('not open');

    // One list, three links, no nested list and no heading for the folders without a page.
    expect(content.querySelectorAll('ul')).toHaveLength(1);
    expect(
      within(content)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['«bot»', '«site»', '«start»']);
    expect(content.textContent).not.toContain('«news»');
  });

  it('menuDepth limits how many levels a menu lists: the categories only, at 1 @allure.label.tag:navigation', async () => {
    const user = userEvent.setup();

    render(
      <Navbar
        menuDepth={1}
        items={[
          {
            kind: 'section',
            label: 'blog',
            url: '/blog',
            children: [
              {
                kind: 'section',
                label: 'news',
                url: '/blog/news',
                children: [{ kind: 'section', label: 'bot', url: '/blog/news/bot', children: [] }],
              },
            ],
          },
        ]}
        t={translate}
        labels={LABELS}
      />,
    );
    await user.click(screen.getByRole('button', { name: '«blog»' }));
    const content = document.querySelector('[data-slot="navbar-content"]');

    if (!(content instanceof HTMLElement)) throw new Error('not open');

    expect(
      within(content)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['«blog»', '«news»']);
  });

  it('a section with `menu: false` is a link to its page; without a page, it keeps its menu @allure.label.tag:navigation', () => {
    const docs = (url?: string): NavigationNode => ({
      kind: 'section',
      label: 'docs',
      ...(url === undefined ? {} : { url }),
      menu: false,
      children: [{ kind: 'entry', url: '/docs/setup', title: '«setup»', key: 'docs/setup' }],
    });

    render(<Navbar items={[docs('/docs')]} t={translate} labels={LABELS} current="/docs/setup" />);
    const link = screen.getByRole('link', { name: '«docs»' });

    expect(link.getAttribute('href')).toBe('/docs');
    expect(screen.queryByRole('button', { name: '«docs»' })).toBeNull();
    // Its page holds the current one: still the active item.
    expect(link.closest('[data-slot="navbar-item"]')?.hasAttribute('data-active')).toBe(true);
    cleanup();
    render(<Navbar items={[docs()]} t={translate} labels={LABELS} />);
    expect(screen.getByRole('button', { name: '«docs»' })).not.toBeNull();
  });

  it('a section opens on a click, never on hover @allure.label.tag:navigation', async () => {
    const { user } = renderNavbar();
    const trigger = screen.getByRole('button', { name: '«nav.blog»' });

    await user.hover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // Moving the pointer away does not close it either.
    await user.unhover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('the narrow-screen toggle says whether the list is shown, and the list closes for good on another page @allure.label.tag:navigation', async () => {
    const { user, navigate } = renderNavbar('/about');
    const toggle = screen.getByRole('button', { name: '«menu»' });

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(toggle.getAttribute('aria-controls') ?? '')).not.toBeNull();
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('[data-slot="navbar"]')?.getAttribute('data-state')).toBe('open');
    navigate('/blog');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    // Back to the page it was opened on, through the history: it stays closed.
    navigate('/about');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders no text of its own: every text and aria attribute comes from the content, the labels or the app @allure.label.tag:navigation', async () => {
    const { user } = renderNavbar('/about');

    await user.click(screen.getByRole('button', { name: '«content.pages.docs.$.title»' }));
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      if (['STYLE', 'SCRIPT'].includes(node.parentElement?.tagName ?? '')) continue;

      const text = node.textContent?.trim() ?? '';

      if (text !== '') found.push(text);
    }

    for (const element of document.body.querySelectorAll('*'))
      for (const name of ['aria-label', 'title', 'placeholder']) {
        const value = element.getAttribute(name)?.trim();

        if (value !== undefined && value !== '') found.push(value);
      }

    expect(found.length).toBeGreaterThan(5);
    expect(found.filter((text) => !/^«[^«»]*»$/.test(text))).toEqual([]);
  });

  it.each([
    ['page', true],
    ['sticky', false],
  ] as const)('never detaches at the position %s', (position, inPage) => {
    const bar = <Navbar items={[]} t={String} labels={{ nav: 'Navigation', menu: 'Menu' }} position={position} />;

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    const { container } = render(bar);
    const navbar = container.querySelector('[data-slot="navbar"]');

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 400 });
    window.dispatchEvent(new Event('scroll'));
    expect(navbar?.getAttribute('data-position')).toBe(position);
    expect([navbar?.hasAttribute('data-scrolled'), navbar?.hasAttribute('data-cramped')]).toEqual([false, inPage]);
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('marks data-scrolled once the page scrolls past the threshold and clears it back near the top @allure.label.tag:navigation', () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    renderNavbar();
    const navbar = document.querySelector('[data-slot="navbar"]');

    expect(navbar?.hasAttribute('data-scrolled')).toBe(false);

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 24 });
    window.dispatchEvent(new Event('scroll'));
    expect(navbar?.hasAttribute('data-scrolled')).toBe(true);

    // Hysteresis: staying above the re-attach threshold keeps `data-scrolled` set.
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 8 });
    window.dispatchEvent(new Event('scroll'));
    expect(navbar?.hasAttribute('data-scrolled')).toBe(true);

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    window.dispatchEvent(new Event('scroll'));
    expect(navbar?.hasAttribute('data-scrolled')).toBe(false);
  });
});
