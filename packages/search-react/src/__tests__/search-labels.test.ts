// Conventional searchLabelsFrom + formatSearchLabels unit tests.
import { describe, expect, it } from 'vitest';

import { formatSearchLabels, searchLabelsFrom } from '../index.js';

describe('searchLabelsFrom and formatSearchLabels', () => {
  it('builds serializable search labels and formats them into SearchDialog props', () => {
    const t = (key: string): string => `t:${key}`;
    const compile = <K extends 'ui.search.tooShort' | 'ui.search.found'>(key: K): { readonly key: K } => ({ key });
    const serialized = searchLabelsFrom({
      t,
      compile,
      collections: { pages: 'Pages', blog: 'Blog' },
    });

    expect(serialized.trigger).toBe('t:ui.search.trigger');
    expect(serialized.sorts['relevance']).toBe('t:ui.search.sort.relevance');
    expect(serialized.sorts['date-desc']).toBe('t:ui.sort.date-desc');
    expect(serialized.spoken['title-asc']).toBe('t:ui.sort.spoken.title-asc');
    expect(serialized.tooShort).toEqual({ key: 'ui.search.tooShort' });
    expect(serialized.found).toEqual({ key: 'ui.search.found' });

    const formatted = formatSearchLabels(serialized, {
      minLength: 2,
      format: (message, values) => `${message.key}:${JSON.stringify(values)}`,
    });

    expect(formatted.dialog.trigger).toBe('t:ui.search.trigger');
    expect(formatted.box.collection('blog')).toBe('Blog');
    expect(formatted.box.collection('unknown')).toBe('unknown');
    expect(formatted.box.status.tooShort(2)).toBe('ui.search.tooShort:{"minimum":2}');
    expect(formatted.box.status.found(7)).toBe('ui.search.found:{"count":7}');
    expect(formatted.box.spoken?.placeholder).toBe('ui.search.tooShort:{"minimum":2}');
    expect(formatted.sort.labels.sort('date-desc')).toBe('t:ui.sort.date-desc');
    expect(formatted.sort.labels.spoken?.('title-asc')).toBe('t:ui.sort.spoken.title-asc');
    expect(formatted.sort.labels.spoken?.('date-desc')).toBe('t:ui.sort.date-desc');
  });
});
