// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { SkipLink } from '../index.js';

afterEach(() => {
  cleanup();
});

describe('SkipLink', () => {
  it('is the first link the keyboard reaches, to the content by its label; axe passes @allure.label.severity:critical @allure.label.tag:accessibility', async () => {
    const user = userEvent.setup();

    render(
      <>
        <SkipLink label="«Aller au contenu»" />
        <header>
          <a href="/">«Accueil»</a>
        </header>
        <main id="content">«Contenu»</main>
      </>,
    );
    await user.tab();

    expect(document.activeElement).toBe(screen.getByRole('link', { name: '«Aller au contenu»' }));
    expect(document.activeElement?.getAttribute('href')).toBe('#content');
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
  });

  it('leads to the content id it is given @allure.label.tag:accessibility', () => {
    render(<SkipLink label="«Aller à l’article»" target="article" />);

    expect(screen.getByRole('link', { name: '«Aller à l’article»' }).getAttribute('href')).toBe('#article');
  });
});
