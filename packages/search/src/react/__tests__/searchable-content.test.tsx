// @vitest-environment happy-dom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SearchableContent } from '../index.js';

afterEach(cleanup);

describe('SearchableContent', () => {
  it('marks indexed content with data-pagefind-body, trail, cover and custom meta', () => {
    const { container } = render(
      <SearchableContent trail="Blog › News" cover="/covers/a.jpg" meta={{ section: 'guides', empty: undefined }}>
        <p>Body</p>
      </SearchableContent>,
    );

    const root = container.firstElementChild;

    expect(root?.hasAttribute('data-pagefind-body')).toBe(true);
    expect(root?.getAttribute('data-pagefind-meta')).toBe('breadcrumb:Blog › News');
    expect(root?.querySelector('[data-pagefind-meta="cover:/covers/a.jpg"]')?.hasAttribute('hidden')).toBe(true);
    expect(root?.querySelector('[data-pagefind-meta="section:guides"]')?.getAttribute('data-pagefind-ignore')).toBe('');
    expect(root?.querySelectorAll('[data-pagefind-meta]')).toHaveLength(2);
  });

  it('excludes unindexed slices with data-pagefind-ignore="all" and omits meta spans', () => {
    const { container } = render(
      <SearchableContent indexed={false} trail="Docs" cover="/covers/a.jpg">
        <p>Page 2</p>
      </SearchableContent>,
    );

    const root = container.firstElementChild;

    expect(root?.hasAttribute('data-pagefind-body')).toBe(false);
    expect(root?.getAttribute('data-pagefind-ignore')).toBe('all');
    expect(root?.querySelector('[data-pagefind-meta]')).toBeNull();
  });
});
