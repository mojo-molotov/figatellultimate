// @vitest-environment happy-dom
// A folded callout's native disclosure and the share button's real media query: only a real browser has them
// (`pnpm test:browser`).
import '../styles.css';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { Callout, ShareButton } from '../index.js';

const inBrowser = !navigator.userAgent.includes('HappyDOM');

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'share');
});

describe('Callout, folded, in a real browser', () => {
  it.skipIf(!inBrowser)(
    'shows its content once its title is clicked, hides it again, and is reached from the keyboard @allure.label.tag:accessibility',
    async () => {
      const user = userEvent.setup();

      render(
        <Callout kind="warning" fold="closed" labels={{ warning: '«Attention»' }}>
          <p>«Sauvegardez d’abord.»</p>
        </Callout>,
      );
      const content = (): HTMLElement | null => screen.queryByText('«Sauvegardez d’abord.»');
      const summary = screen.getByText('«Attention»');

      // Precondition: closed, its content is not drawn.
      expect(content()?.checkVisibility()).toBe(false);
      await user.click(summary);
      expect(content()?.checkVisibility()).toBe(true);
      await user.click(summary);
      expect(content()?.checkVisibility()).toBe(false);
      // From the keyboard: its summary is a Tab stop (the browser opens it with Enter or Space).
      (document.activeElement instanceof HTMLElement ? document.activeElement : document.body).blur();
      await user.tab();
      expect(document.activeElement?.tagName).toBe('SUMMARY');
    },
  );
});

describe('ShareButton, in a real browser', () => {
  it.skipIf(!inBrowser)(
    'copies the link on a desktop, the Web Share API offered or not: the real media query says it is no touch screen',
    () => {
      // Precondition: the runner is a desktop, as a reader's computer.
      expect(matchMedia('(hover: none) and (pointer: coarse)').matches).toBe(false);
      Object.defineProperty(navigator, 'share', { configurable: true, value: () => Promise.resolve() });
      render(
        <ShareButton
          url="https://example.com/a"
          title="«A»"
          labels={{ share: '«Partager»', copy: '«Copier le lien»', copied: '«Lien copié»' }}
        />,
      );

      expect(screen.getByRole('button', { name: '«Copier le lien»' })).toBeDefined();
    },
  );
});
