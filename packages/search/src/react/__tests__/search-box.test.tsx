// @vitest-environment happy-dom
import { act, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { createSearch, type Search } from '../../index.js';
import {
  SearchBox,
  SearchBoxField,
  SearchBoxFilter,
  SearchBoxInput,
  SearchBoxMore,
  SearchBoxResult,
  SearchBoxResults,
  SearchBoxSort,
} from '../index.js';
import {
  type Collection,
  pagefind,
  LABELS,
  renderBox,
  status,
  options,
  active,
  violations,
} from './search-box-harness.js';

describe('SearchBox', () => {
  it('passes axe, empty and with results @allure.label.tag:accessibility', async () => {
    const { user, field } = renderBox();

    expect(await violations()).toEqual([]);
    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(status()).toBe('«7 trouvés»');
    });
    expect(await violations()).toEqual([]);
  });

  it('announces its status politely: too short, then found', async () => {
    const { user, field } = renderBox();

    expect(status()).toBe('');
    await user.type(field(), 'ch');
    await waitFor(() => {
      expect(status()).toBe('«au moins 3»');
    });
    await user.type(field(), 'evaux');
    await waitFor(() => {
      expect(status()).toBe('«7 trouvés»');
    });
    expect(screen.getByRole('status').getAttribute('data-status')).toBe('done');
  });

  it('announces the highlighted result, once each time it changes, for the app to prefetch it', async () => {
    const { user, field, highlighted } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    // The query's first result is highlighted by itself.
    expect(highlighted).toEqual(['/doc/0']);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    expect(highlighted).toEqual(['/doc/0', '/doc/1', '/doc/2', '/doc/1']);
    const fourth = options()[3];

    if (fourth === undefined) throw new Error('no fourth result');

    await user.hover(fourth);
    expect(highlighted.at(-1)).toBe('/doc/3');
  });

  it.each([
    ['fr', '4 novembre 2026'],
    ['en', 'November 4, 2026'],
  ])("shows a dated result's date for its locale, %s, on its trail line", async (locale, shown) => {
    const { user, field } = renderBox({ locale });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    const blog = options()[0];
    const time = blog?.querySelector('time[data-slot="search-box-result-date"]');

    expect(time?.getAttribute('datetime')).toBe('2026-11-04');
    expect(time?.textContent).toBe(shown);
    // A page has no date.
    expect(options()[4]?.querySelector('time')).toBeNull();
  });

  it('does not reinterpret an invalid indexed calendar time', async () => {
    const invalid = {
      search: () =>
        Promise.resolve({
          results: [
            {
              data: () =>
                Promise.resolve({
                  url: '/blog/invalid',
                  excerpt: 'chevaux',
                  meta: { title: 'Invalid', date: '2026-12-01 24:00' },
                  filters: { collection: ['blog'] },
                }),
            },
          ],
        }),
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(invalid),
    });

    const { user, field } = renderBox({ search, locale: 'fr' });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(1);
    });
    expect(options()[0]?.querySelector('time')).toBeNull();
  });

  it('shows no date without a locale', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(document.querySelector('time')).toBeNull();
  });

  it('has a decorative spinner in its field, shown by the stylesheet while it searches', async () => {
    const { user, field } = renderBox();
    const spinner = document.querySelector('[data-slot="search-box-spinner"]');

    expect(spinner?.closest('[data-slot="search-box-field"]')).toBe(field().closest('[data-slot="search-box-field"]'));
    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(document.querySelector('[data-slot="search-box"]')?.getAttribute('data-status')).toBe('done');
    });
  });

  it('allows transient mouse hover over results while focus is outside the field without setting aria-activedescendant @allure.label.tag:accessibility', async () => {
    const { user, field, highlighted } = renderBox({ sort: true });
    const select = screen.getByRole('combobox', { name: '«trier»' });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(select);
    expect(active()).toBeNull();

    const third = options()[2];

    if (third === undefined) throw new Error('no third result');

    await user.hover(third);
    expect(active()).toBe('/doc/2');
    expect(highlighted.at(-1)).toBe('/doc/2');
    expect(field().hasAttribute('aria-activedescendant')).toBe(false);
    await user.unhover(third);
    expect(active()).toBeNull();

    // Pressing a key while focus is on the sort select also clears any transient pointer hover.
    await user.hover(third);
    expect(active()).toBe('/doc/2');
    await user.keyboard('{Escape}');
    expect(active()).toBeNull();
  });

  it('a modifier opens the result in a new tab: Ctrl or Shift + Enter, a modified or middle click', async () => {
    const { user, field, opened, tabs } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    await user.keyboard('{ArrowDown}{Control>}{Enter}{/Control}');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    const third = options()[2];

    if (third === undefined) throw new Error('no third result');

    await user.keyboard('{Meta>}');
    await user.click(third);
    await user.keyboard('{/Meta}');
    await user.pointer({ keys: '[MouseMiddle]', target: third });
    expect(tabs).toEqual(['/doc/1', '/doc/1', '/doc/2', '/doc/2']);
    expect(opened).toEqual([]);
  });

  it('says the search is unavailable when the bundle is missing', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.reject(new Error('404')),
    });

    const { user, field } = renderBox({ search });

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(status()).toBe('«indisponible»');
    });
  });

  it('shows its placeholder and reads it as the field placeheld, with no spoken one', () => {
    const { field } = renderBox();

    expect(field().getAttribute('placeholder')).toBe('«tapez»');
    expect(document.querySelector('[data-slot="search-box-placeholder"]')).toBeNull();
  });

  it('with a spoken placeholder, shows its placeholder never heard, the field described by the spoken one', async () => {
    const { user, field } = renderBox({ labels: { ...LABELS, spoken: { placeholder: '«au moins trois lettres»' } } });
    const shown = (): Element | null => document.querySelector('[data-slot="search-box-placeholder"]');

    expect(field().hasAttribute('placeholder')).toBe(false);
    expect(shown()?.textContent).toBe('«tapez»');
    expect(shown()?.getAttribute('aria-hidden')).toBe('true');
    expect(
      (field().getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent)
        .join(' '),
    ).toBe('«au moins trois lettres»');
    expect(await violations()).toEqual([]);
    // Gone once typed, as a placeholder.
    await user.type(field(), 'ch');
    expect(shown()).toBeNull();
  });

  it('renders no text of its own, and its parts carry their data-slot', async () => {
    const { user, field } = renderBox();

    await user.type(field(), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      if (['STYLE', 'SCRIPT'].includes(node.parentElement?.tagName ?? '')) continue;

      const text = node.textContent?.trim() ?? '';

      if (text !== '') found.push(text);
    }

    for (const element of document.body.querySelectorAll('*')) {
      for (const name of ['aria-label', 'placeholder', 'title']) {
        const value = element.getAttribute(name)?.trim();

        if (value !== undefined && value !== '') found.push(value);
      }
    }

    // Every text is a label's marker, or the content: titles, excerpts (split around <mark>), the typed term.
    expect(found.length).toBeGreaterThan(10);
    expect(found.filter((text) => !/^«.*»$/.test(text) && !['«extrait', 'chevaux', '»'].includes(text))).toEqual([]);

    for (const slot of [
      'search-box',
      'search-box-input',
      'search-box-filter',
      'search-box-status',
      'search-box-results',
      'search-box-result',
      'search-box-more',
    ])
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
  });

  it("shows each result's trail when the app gives one, its collection otherwise", async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(<SearchBox search={search} labels={LABELS} trail={(result) => result.meta['breadcrumb']} />);
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    });
    const first = screen.getAllByRole('option')[0];

    // Precondition: the first result is a post, which carries a breadcrumb.
    expect(first?.getAttribute('data-collection')).toBe('blog');
    expect(first?.querySelector('[data-slot="search-box-result-trail"]')?.textContent).toBe('«blog › /doc/0»');
    expect(first?.querySelector('[data-slot="search-box-result-collection"]')).toBeNull();
    // A page carries none: its collection, as without a trail.
    await user.click(screen.getByRole('button', { name: '«voir plus»' }));
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBe(7);
    });
    const page = screen.getAllByRole('option').find((option) => option.getAttribute('data-collection') === 'pages');

    expect(page?.querySelector('[data-slot="search-box-result-collection"]')?.textContent).toBe('«collection pages»');
  });

  it('names a result by its title, place and date, its excerpt its description, a trail read without separators', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        locale="fr"
        trail={(result) => result.meta['breadcrumb']?.split(' › ')}
      />,
    );
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    });
    const first = screen.getAllByRole('option')[0];
    const title = first?.querySelector('[data-slot="search-box-result-title"]')?.textContent ?? '';
    const date = first?.querySelector('[data-slot="search-box-result-date"]')?.textContent ?? '';
    const description = document.getElementById(first?.getAttribute('aria-describedby') ?? '')?.textContent;

    // Precondition: a dated post with a trail.
    expect(title !== '' && date !== '').toBe(true);
    // Short: what it is and where it sits, as a list's item; the excerpt heard after a pause, as its description.
    expect(first?.textContent).toContain('«, »');
    // Spaces aside: happy-dom spaces out elements a browser runs together.
    const spaced = (text: string): string => text.replaceAll(/\s+/g, '');
    const name = `${title}«, »«blog«, »/doc/0»«, »${date}`;

    expect(screen.getByRole('option', { name: (given) => spaced(given) === spaced(name) })).toBe(first);
    expect(description).toBe('«extrait chevaux»');
    // The trail's separators are seen, not heard.
    expect(
      [...(first?.querySelectorAll('[data-slot="search-box-result-separator"]') ?? [])].map((separator) =>
        separator.getAttribute('aria-hidden'),
      ),
    ).toEqual(['true']);
  });

  it('marks the result of the page being read (`current`), and only it', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(<SearchBox search={search} labels={LABELS} current="/doc/1" />);
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(screen.getAllByRole('option').length).toBe(5);
    });
    const marked = screen.getAllByRole('option').filter((option) => option.hasAttribute('data-current'));

    expect(marked.map((option) => option.getAttribute('data-value') ?? option.textContent)).toHaveLength(1);
    expect(marked[0]?.getAttribute('aria-current')).toBe('page');
    expect(marked[0]?.textContent).toContain('«titre 1»');
  });

  it.each([
    ['collections', '/docs/config#collections'],
    ['col\u0001lections', '/docs/config'],
  ])(
    'navigates and opens in a new tab with the matching section anchor %j, or the page when the anchor is unsafe, while keeping the page URL for current @allure.label.tag:security',
    async (anchor, expected) => {
      const anchored = {
        search: () =>
          Promise.resolve({
            results: [
              {
                data: () =>
                  Promise.resolve({
                    url: '/docs/config',
                    excerpt: '…<mark>collections</mark>…',
                    meta: { title: 'Configuration' },
                    filters: { collection: ['pages'] },
                    sub_results: [{ anchor: { id: anchor } }],
                  }),
              },
            ],
          }),
      };

      const search = createSearch<Collection>({
        collections: ['pages', 'blog'],
        locale: 'fr',
        throttle: 0,
        load: () => Promise.resolve(anchored),
      });

      const navigated: string[] = [];
      const opened: string[] = [];
      const user = userEvent.setup();

      render(
        <SearchBox
          search={search}
          current="/docs/config"
          labels={LABELS}
          onNavigate={(url) => {
            navigated.push(url);
          }}
          onOpenInNewTab={(url) => {
            opened.push(url);
          }}
        />,
      );
      await user.type(screen.getByRole('combobox'), 'collections');
      await waitFor(() => {
        expect(options()).toHaveLength(1);
      });
      expect(options()[0]?.getAttribute('aria-current')).toBe('page');
      await user.keyboard('{Control>}{Enter}{/Control}');
      expect(opened).toEqual([expected]);
      await user.keyboard('{Enter}');
      expect(navigated).toEqual([expected]);
    },
  );

  it('composes from its parts, forwarding className', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox search={search} filter={{ collections: ['blog'], label: '«collections»' }} labels={LABELS}>
        <SearchBoxInput className="field" />
        <SearchBoxResults className="list" />
      </SearchBox>,
    );
    await user.type(screen.getByRole('combobox'), 'chevaux');
    await waitFor(() => {
      expect(options()).toHaveLength(5);
    });
    expect(document.querySelector('[data-slot="search-box-input"]')?.classList.contains('field')).toBe(true);
    expect(document.querySelector('[data-slot="search-box-results"]')?.classList.contains('list')).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
    // Without SearchBoxField, ↑ on the first result falls back to scrolling the input itself into view.
    const input = screen.getByRole('combobox');
    const scroll = vi.spyOn(input, 'scrollIntoView');

    await user.keyboard('{ArrowUp}');
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('a part keeps its own behavior beside its caller’s ref and handlers, which run too', async () => {
    const seen: string[] = [];
    const elements = new Map<string, HTMLElement | null>();
    const tabs: string[] = [];

    const keep = (name: string) => (element: HTMLElement | null) => {
      elements.set(name, element);
    };

    const note = (name: string) => () => {
      seen.push(name);
    };

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <div onKeyDown={note('bubbled')}>
        <SearchBox
          search={search}
          filter={{ collections: ['blog', 'pages'], label: '«collections»' }}
          sort={{ sorts: ['relevance', 'title-desc'], labels: { trigger: '«trier»', sort: (sort) => `«tri ${sort}»` } }}
          labels={LABELS}
          onNavigate={vi.fn()}
          onOpenInNewTab={(url) => tabs.push(url)}
        >
          <SearchBoxField ref={keep('field')}>
            <SearchBoxInput ref={keep('input')} onValueChange={note('value')} />
            <SearchBoxFilter ref={keep('filter')} onKeyDown={note('filter')} />
            <SearchBoxSort ref={keep('sort')} onKeyDown={note('sort')} />
          </SearchBoxField>
          <SearchBoxResults>
            <SearchBoxResult
              ref={keep('result')}
              result={{ url: '/doc/0', title: '«titre»', collection: 'blog', excerpt: '«extrait»', meta: {} }}
              onClickCapture={note('click')}
              onAuxClick={note('middle')}
            />
          </SearchBoxResults>
          <SearchBoxMore ref={keep('more')} />
        </SearchBox>
      </div>,
    );
    const input = screen.getByRole('combobox', { name: '«rechercher»' });

    // The input's own handler searches; its ref takes the focus back after "see more".
    await user.type(input, 'chevaux');
    const more = await screen.findByRole('button', { name: '«voir plus»' });

    expect(elements.get('more')).toBe(more);
    expect(elements.get('more')?.getAttribute('data-slot')).toBe('search-box-more');

    await user.click(more);
    expect(document.activeElement).toBe(input);
    expect(seen.filter((event) => event === 'value')).toHaveLength('chevaux'.length);

    // A result's own handlers open a new tab.
    const [result] = options();

    if (result === undefined) throw new Error('no result');

    seen.length = 0;
    await user.keyboard('{Meta>}');
    await user.click(result);
    await user.keyboard('{/Meta}');
    await user.pointer({ keys: '[MouseMiddle]', target: result });
    expect(tabs).toEqual(['/doc/0', '/doc/0']);
    expect(seen.filter((event) => event !== 'bubbled')).toEqual(['click', 'middle']);

    // Filter and sort keep their own stopPropagation beside the caller's onKeyDown.
    const filter = elements.get('filter');
    const sort = elements.get('sort');

    if (filter === null || filter === undefined) throw new Error('no filter');

    if (sort === null || sort === undefined) throw new Error('no sort');

    seen.length = 0;
    act(() => {
      filter.focus();
    });
    await user.keyboard('a');
    act(() => {
      sort.focus();
    });
    await user.keyboard('a');
    expect(seen).toEqual(['filter', 'sort']);

    // The field's own ref brings it back into view on ↑ from the first result.
    const scroll = vi.spyOn(input.closest('[data-slot="search-box-field"]') ?? input, 'scrollIntoView');

    await user.click(input);
    await user.keyboard('{ArrowUp}');
    expect(scroll).toHaveBeenCalled();

    const slots = [...elements].map(([name, element]) => [name, element?.getAttribute('data-slot')]);

    expect(Object.fromEntries(slots)).toMatchObject({
      field: 'search-box-field',
      input: 'search-box-input',
      filter: 'search-box-filter',
      sort: 'search-box-sort',
      result: 'search-box-result',
    });
  });

  it('lets a caller’s prevented click or middle-click suppress opening a result in a new tab', async () => {
    const tabs: string[] = [];

    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () => Promise.resolve(pagefind),
    });

    const user = userEvent.setup();

    render(
      <SearchBox search={search} labels={LABELS} onNavigate={vi.fn()} onOpenInNewTab={(url) => tabs.push(url)}>
        <SearchBoxInput />
        <SearchBoxResults>
          <SearchBoxResult
            result={{ url: '/doc/0', title: '«titre»', collection: 'blog', excerpt: '«extrait»', meta: {} }}
            onClickCapture={(event) => {
              event.preventDefault();
            }}
            onAuxClick={(event) => {
              event.preventDefault();
            }}
          />
        </SearchBoxResults>
      </SearchBox>,
    );

    const [result] = options();

    if (result === undefined) throw new Error('no result');

    await user.keyboard('{Meta>}');
    await user.click(result);
    await user.keyboard('{/Meta}');
    await user.pointer({ keys: '[MouseMiddle]', target: result });
    expect(tabs).toEqual([]);
  });

  it('renders optional decorative media per result without altering its accessible name @allure.label.tag:accessibility', async () => {
    const search = createSearch<Collection>({
      collections: ['pages', 'blog'],
      locale: 'fr',
      throttle: 0,
      load: () =>
        Promise.resolve({
          search: () =>
            Promise.resolve({
              results: [
                {
                  data: () =>
                    Promise.resolve({
                      url: '/blog/post',
                      excerpt: 'Extrait',
                      meta: { title: 'Avec couverture', cover: '/covers/post.jpg' },
                      filters: { collection: ['blog'] },
                    }),
                },
                {
                  data: () =>
                    Promise.resolve({
                      url: '/docs/plain',
                      excerpt: 'Extrait',
                      meta: { title: 'Sans couverture' },
                      filters: { collection: ['pages'] },
                    }),
                },
              ],
            }),
        }),
    });

    const user = userEvent.setup();

    render(
      <SearchBox
        search={search}
        labels={LABELS}
        media={(result) => (result.meta['cover'] === undefined ? undefined : <img src={result.meta['cover']} alt="" />)}
      />,
    );
    await user.type(screen.getByRole('combobox'), 'couverture');
    await waitFor(() => {
      expect(options()).toHaveLength(2);
    });
    const [withCover, plain] = options();

    expect(withCover?.querySelector('[data-slot="search-box-result-media"]')?.getAttribute('aria-hidden')).toBe('true');
    expect(withCover?.querySelector('[data-slot="search-box-result-media"] img')?.getAttribute('src')).toBe(
      '/covers/post.jpg',
    );
    expect(plain?.querySelector('[data-slot="search-box-result-media"]')).toBeNull();
  });

  it('renders <mark> highlights and HTML entities safely without interpreting arbitrary HTML or unsafe URLs @allure.label.severity:critical @allure.label.tag:security', async () => {
    const navigate = vi.fn();

    const customSearch: Search<Collection> = {
      minLength: 1,
      preload: () => Promise.resolve(),
      query: () =>
        Promise.resolve({
          status: 'done',
          total: 4,
          results: [
            {
              url: '/docs/safe',
              title: 'Safe',
              excerpt:
                'L&#39;été, l&#x2019;hiver &#0; Q&amp;A <mark>alert</mark> &lt;tag&gt; <img src="x" onerror="boom()">',
              collection: 'pages',
              meta: {},
            },
            {
              url: 'javascript:alert(1)',
              title: 'Unsafe',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
            {
              url: '/\\evil.com',
              title: 'Backslash',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
            {
              url: '/\t/evil.com',
              title: 'ControlChar',
              excerpt: 'blocked',
              collection: 'pages',
              meta: {},
            },
          ],
          more: undefined,
        }),
    };

    const user = userEvent.setup();
    const { container } = render(<SearchBox search={customSearch} labels={LABELS} onNavigate={navigate} />);

    await user.type(screen.getByRole('combobox'), 'xss');
    await waitFor(() => {
      expect(options()).toHaveLength(4);
    });

    const excerpt = container.querySelector('[data-slot="search-box-result-excerpt"]');

    expect(excerpt?.querySelector('mark')?.textContent).toBe('alert');
    expect(excerpt?.querySelector('img')).toBeNull();
    expect(excerpt?.textContent).toBe('L\'été, l’hiver &#0; Q&A alert <tag> <img src="x" onerror="boom()">');

    const [safeOption, unsafeOption, backslashOption, controlOption] = options();

    expect(safeOption).toBeDefined();
    expect(unsafeOption).toBeDefined();
    expect(backslashOption).toBeDefined();
    expect(controlOption).toBeDefined();

    for (const bad of [unsafeOption, backslashOption, controlOption]) {
      if (bad !== undefined) await user.click(bad);
    }

    expect(navigate).not.toHaveBeenCalled();

    if (safeOption !== undefined) await user.click(safeOption);

    expect(navigate).toHaveBeenCalledWith('/docs/safe');
  });
});
