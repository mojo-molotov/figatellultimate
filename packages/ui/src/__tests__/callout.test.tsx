// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { Callout } from '../index.js';

const LABELS = { note: '«Remarque»', warning: '«Attention»' };

afterEach(() => {
  cleanup();
});

describe('Callout', () => {
  it('is a note titled by its kind’s label, its content after it, and passes axe @allure.label.tag:accessibility', async () => {
    render(
      <Callout kind="note" labels={LABELS}>
        <p>«Sauvegardez d’abord.»</p>
      </Callout>,
    );
    const note = screen.getByRole('note');

    expect(note.textContent).toBe('«Remarque»«Sauvegardez d’abord.»');
    expect(note.getAttribute('data-kind')).toBe('note');

    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it('is titled by its own title when the content gives one', () => {
    render(
      <Callout kind="warning" title="«Avant de migrer»" labels={LABELS}>
        «Texte»
      </Callout>,
    );

    expect(screen.getByRole('note').textContent).toBe('«Avant de migrer»«Texte»');
  });

  it.each([
    ['closed', false],
    ['open', true],
  ] as const)('folds in a disclosure %s at first, its title the summary', (fold, open) => {
    const { container } = render(
      <Callout kind="warning" fold={fold} labels={LABELS}>
        «Texte»
      </Callout>,
    );

    const details = container.querySelector('details[data-slot="callout"]');

    expect(details?.hasAttribute('open')).toBe(open);
    expect(details?.querySelector('summary')?.textContent).toBe('«Attention»');
  });

  it("gives GitHub's kinds an icon hidden from assistive technologies, another kind none, its key its title", () => {
    const { container } = render(
      <>
        <Callout kind="warning" labels={LABELS}>
          «A»
        </Callout>
        <Callout kind="custom" labels={LABELS}>
          «B»
        </Callout>
      </>,
    );

    const [warning, custom] = screen.getAllByRole('note');

    expect(warning?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(custom?.querySelector('svg')).toBeNull();
    expect(custom?.textContent).toBe('custom«B»');
    expect(container.querySelectorAll('[data-slot="callout-icon"]')).toHaveLength(1);
  });
});
