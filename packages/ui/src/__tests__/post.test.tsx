// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { LinkProvider, PostFooter, PostMeta, RelatedPosts, TermList } from '../index.js';

afterEach(cleanup);

describe('PostMeta', () => {
  it('renders publication date, optional update date (skipped when equal to date) and reading time', () => {
    const { container, rerender } = render(
      <PostMeta
        date="2026-03-01"
        updated="2026-03-10"
        updatedLabel="Updated March 10"
        reading="4 min read"
        locale="en"
      />,
    );

    expect(container.querySelector('[data-slot="post-meta"]')?.getAttribute('data-pagefind-ignore')).toBe('all');
    expect(container.querySelector('[data-slot="post-meta-date"]')?.getAttribute('datetime')).toBe('2026-03-01');
    expect(container.querySelector('[data-slot="post-meta-updated"]')?.textContent).toBe('Updated March 10');
    expect(container.querySelector('[data-slot="post-meta-reading"]')?.textContent).toBe('4 min read');

    expect(container.querySelector('button')).toBeNull();

    rerender(
      <PostMeta
        date="2026-03-01"
        locale="en"
        share={{
          url: 'https://example.com/blog/a',
          title: 'Alpha',
          labels: { share: 'Share', copy: 'Copy link', copied: 'Copied' },
        }}
      />,
    );

    // On the line of the date, and out of the search's text as the line is.
    const bar = container.querySelector('[data-slot="post-meta-bar"]');

    expect([...(bar?.children ?? [])].map((child) => child.getAttribute('data-slot'))).toEqual([
      'post-meta',
      'post-share',
    ]);
    expect(within(container).getByRole('button', { name: 'Copy link' }).closest('[data-pagefind-ignore="all"]')).toBe(
      bar,
    );

    rerender(<PostMeta date="2026-03-01" updated="2026-03-01" updatedLabel="Updated March 1" locale="en" />);
    expect(container.querySelector('[data-slot="post-meta-updated"]')).toBeNull();
    expect(container.querySelector('[data-slot="post-meta-reading"]')).toBeNull();
  });
});

describe('RelatedPosts and PostFooter', () => {
  it('omits empty publication dates throughout the post and its related links', () => {
    const { container } = render(
      <>
        <PostMeta date="" locale="en" reading="4 min read" />
        <PostFooter
          date=""
          locale="en"
          related={[{ url: '/blog/b', title: 'Beta', date: '', reading: '3 min read' }]}
          labels={{ tags: 'Tags', authors: 'Authors', related: 'Related posts' }}
        />
      </>,
    );

    expect(container.querySelectorAll('time')).toHaveLength(0);
    expect(screen.getByText('4 min read')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Beta' })).toBeTruthy();
    expect(screen.getByText('3 min read')).toBeTruthy();
  });

  it('renders nothing for empty related items and routes links through LinkProvider', () => {
    const { container, rerender } = render(<RelatedPosts items={[]} locale="en" title="Related" />);

    expect(container.innerHTML).toBe('');

    rerender(
      <LinkProvider component={({ href, ...rest }) => <a data-custom-link="" href={href} {...rest} />}>
        <RelatedPosts
          items={[{ url: '/blog/a', title: 'Alpha', date: '2026-01-15', reading: '3 min' }]}
          locale="en"
          title="Related"
        />
      </LinkProvider>,
    );

    const link = screen.getByRole('link', { name: 'Alpha' });

    expect(link.getAttribute('data-slot')).toBe('related-link');
    expect(link.hasAttribute('data-custom-link')).toBe(true);
    expect(container.querySelector('[data-slot="related-meta"]')?.textContent).toContain('3 min');
  });

  it('renders tags, authors, signature date, related posts and share button; passes axe @allure.label.tag:accessibility', async () => {
    const { container } = render(
      <main>
        <PostFooter
          date="2026-03-01"
          locale="en"
          tags={[
            { key: 'release', label: 'Release', href: '/tags/release' },
            { key: 'draft', label: 'Draft' },
          ]}
          authors={[{ key: 'ada', name: 'Ada', href: '/authors/ada' }]}
          related={[{ url: '/blog/b', title: 'Beta', date: '2026-02-01' }]}
          share={{
            url: 'https://example.com/blog/a',
            title: 'Alpha',
            labels: { share: 'Share', copy: 'Copy link', copied: 'Copied' },
          }}
          labels={{ tags: 'Tags', authors: 'Authors', related: 'Related posts' }}
        />
      </main>,
    );

    const footer = container.querySelector('[data-slot="post-footer"]');

    expect(footer).not.toBeNull();
    const tags = within(screen.getByRole('list', { name: 'Tags' }));

    // A tag leads to its page, one without a page to none.
    expect(tags.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Release', '/tags/release'],
    ]);
    expect(tags.getByText('Draft')).toBeDefined();
    expect(within(screen.getByRole('list', { name: 'Authors' })).getByRole('link', { name: 'Ada' })).toBeDefined();
    expect(screen.getByRole('heading', { name: 'Related posts' })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeDefined();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});

describe('TermList', () => {
  it('names each link by its term and, in full, its number of entries, the short number shown; passes axe @allure.label.tag:accessibility', async () => {
    const { container, rerender } = render(
      <main>
        <TermList
          terms={[
            { key: 'guide', label: 'Guide', href: '/tags/guide', count: { short: '3', full: '3 posts' } },
            { key: 'news', label: 'News', href: '/tags/news' },
          ]}
          label="Tags"
        />
      </main>,
    );

    const list = within(screen.getByRole('list', { name: 'Tags' }));

    expect(list.getByRole('link', { name: 'Guide 3 posts' }).getAttribute('href')).toBe('/tags/guide');
    expect(list.getByRole('link', { name: 'News' }).querySelector('[data-slot="term-list-count"]')).toBeNull();
    expect(container.querySelector('[data-slot="term-list-count"]')?.textContent).toBe('3');
    expect((await axe.run(container)).violations).toEqual([]);

    rerender(<TermList terms={[]} label="Tags" />);
    expect(container.innerHTML).toBe('');
  });
});
