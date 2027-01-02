// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppearancePicker, type AppearancePickerProps } from '../index.js';
import { SITE_PALETTE_STORAGE_KEY, SITE_THEME_STORAGE_KEY, THEME_STORAGE_KEY } from '../scripts.js';
import { denyStorage } from './denied-storage.js';
import { heldStylesheets } from './held-stylesheets.js';

type Layout = 'maquis' | 'scandola';
type Palette = 'maquis' | 'calanque' | 'scandola';

const APPEARANCE = {
  layouts: ['maquis', 'scandola'],
  palettes: ['maquis', 'calanque', 'scandola'],
  ownPalette: { maquis: 'maquis', scandola: 'scandola' },
} as const satisfies Pick<AppearancePickerProps<Layout, Palette>, 'layouts' | 'palettes' | 'ownPalette'>;

const NAMES = {
  layouts: { maquis: '«Maquis»', scandola: '«Scandola»' },
  palettes: { maquis: '«Palette Maquis»', calanque: '«Palette Calanque»', scandola: '«Palette Scandola»' },
};

const LABELS = {
  trigger: '«Apparence»',
  layouts: '«Mise en page»',
  brightness: '«Luminosité»',
  system: '«Système»',
  light: '«Clair»',
  dark: '«Sombre»',
  colors: '«Couleurs»',
  close: '«Fermer»',
};

const root = document.documentElement;
/** happy-dom holds the stylesheets' requests (`heldStylesheets`); a real browser does not. */
const inBrowser = !navigator.userAgent.includes('HappyDOM');
const network = heldStylesheets();

/**
 * The page's view transition, at once: these tests check the picker, not the animation; a real one would outlive its
 * test and switch the brightness during the next.
 */
const immediate = (update: () => Promise<void>) => {
  const done = update();

  return { finished: done, ready: done, updateCallbackDone: done, skipTransition: () => undefined };
};

function renderPicker(props: Partial<AppearancePickerProps<Layout, Palette>> = {}) {
  const user = userEvent.setup();

  render(<AppearancePicker {...APPEARANCE} names={NAMES} labels={LABELS} {...props} />);

  return { user, trigger: screen.getByRole('button', { name: LABELS.trigger }) };
}

const dialog = (): HTMLElement => screen.getByRole('dialog', { name: LABELS.trigger });

/** An option of a group (layouts and palettes share names: each found in its group). */
const option = (group: string, name: string): HTMLElement =>
  within(screen.getByRole('group', { name: group })).getByRole('button', { name });

beforeEach(() => {
  network.hold();
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: immediate });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  network.release();
  root.style.removeProperty('direction');
  delete root.dataset['siteTheme'];
  delete root.dataset['sitePalette'];
  delete root.dataset['theme'];
  delete root.dataset['themeSwitch'];
  delete root.dataset['siteThemeSwitch'];
  delete root.dataset['sitePaletteSwitch'];
  localStorage.clear();
  Reflect.deleteProperty(document, 'startViewTransition');

  for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();
});

describe('AppearancePicker', () => {
  it('is an icon button named by its label, opening one dialog of every choice, the shown ones pressed; passes axe @allure.label.tag:accessibility', async () => {
    const { user, trigger } = renderPicker();

    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.textContent).toBe('');
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
    await user.click(trigger);

    expect(within(dialog()).getByRole('heading', { name: LABELS.trigger })).toBeDefined();
    expect(
      within(dialog())
        .getAllByRole('button', { pressed: true })
        .map((button) => button.textContent),
    ).toEqual([NAMES.layouts.maquis, LABELS.system, NAMES.palettes.maquis]);
    // Radix hides the rest of the page while the modal is open: the dialog itself is checked.
    expect((await axe.run(dialog())).violations).toEqual([]);
  });

  it('shows each option what it gives, a preview, an icon or a swatch, hidden from assistive technologies', async () => {
    const { user, trigger } = renderPicker({
      previews: { maquis: <svg data-testid="maquis" />, scandola: <svg data-testid="scandola" /> },
      swatches: {
        maquis: { light: '#ffffff', dark: '#121212', accent: '#1d4ed8', nightAccent: '#7aa2ff', bar: '#ffffff' },
        calanque: { light: '#eef1f4', dark: '#002538', accent: '#00609e', nightAccent: '#52b2e8', bar: '#002538' },
        scandola: { light: '#f7f7f6', dark: '#131110', accent: '#b33814', nightAccent: '#f08c54', bar: '#f7f7f6' },
      },
    });

    await user.click(trigger);
    // Each option still named by its name alone: the figure says nothing more.
    expect(
      option(LABELS.layouts, NAMES.layouts.scandola)
        .querySelector('[data-slot="appearance-preview"]')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(option(LABELS.brightness, LABELS.dark).querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

    const swatch = option(LABELS.colors, NAMES.palettes.calanque).querySelector<HTMLElement>(
      '[data-slot="appearance-swatch"]',
    );

    expect([
      swatch?.getAttribute('aria-hidden'),
      swatch?.style.getPropertyValue('--appearance-swatch-dark'),
      swatch?.style.getPropertyValue('--appearance-swatch-bar'),
    ]).toEqual(['true', '#002538', '#002538']);
    expect((await axe.run(dialog())).violations).toEqual([]);
  });

  it('applies a layout at once with its own palette, remembers it, the dialog left open', async () => {
    const transition = vi.fn((apply: () => void) => {
      apply();
    });

    const { user, trigger } = renderPicker({ transition });

    await user.click(trigger);
    await user.click(option(LABELS.layouts, NAMES.layouts.scandola));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'scandola']);
    // The page's transitions, held during the change, run again.
    expect(root.dataset['appearanceSettling']).toBeUndefined();
    expect(transition).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(SITE_THEME_STORAGE_KEY)).toBe('scandola');
    // No palette chosen yet: none remembered, the layout's own followed.
    expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBeNull();
    expect(option(LABELS.colors, NAMES.palettes.scandola).getAttribute('aria-pressed')).toBe('true');
    expect(dialog()).toBeDefined();
  });

  it('changes a palette through its own transition, softer than a layout’s, the layout through its own', async () => {
    const transition = vi.fn((apply: () => void) => {
      apply();
    });

    const paletteTransition = vi.fn((apply: () => void) => {
      apply();
    });

    const { user, trigger } = renderPicker({ transition, paletteTransition });

    await user.click(trigger);
    await user.click(option(LABELS.colors, NAMES.palettes.calanque));
    expect([transition.mock.calls.length, paletteTransition.mock.calls.length]).toEqual([0, 1]);
    await user.click(option(LABELS.layouts, NAMES.layouts.scandola));
    expect([transition.mock.calls.length, paletteTransition.mock.calls.length]).toEqual([1, 1]);
  });

  it('applies a palette at once and remembers it, kept across a later change of layout', async () => {
    const { user, trigger } = renderPicker();

    await user.click(trigger);
    await user.click(option(LABELS.colors, NAMES.palettes.calanque));

    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['maquis', 'calanque']);
    expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe('calanque');
    expect(option(LABELS.colors, NAMES.palettes.calanque).getAttribute('aria-pressed')).toBe('true');
    await user.click(option(LABELS.layouts, NAMES.layouts.scandola));
    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'calanque']);
  });

  it.each(['themeSwitch', 'siteThemeSwitch', 'sitePaletteSwitch'] as const)(
    'stays open on a click while the page changes (%s: the transition takes the pointer), and closes on one after',
    async (way) => {
      const { user, trigger } = renderPicker();

      await user.click(trigger);
      // A view transition plays: the browser hands every click to its layer, outside the dialog.
      root.dataset[way] = 'to-dark';
      // A press beside the dialog: the page under a modal takes no pointer (Radix), a mouse reaches it all the same.
      const beside = userEvent.setup({ pointerEventsCheck: 0 });

      const pressOutside = async (): Promise<void> => {
        await beside.pointer({ keys: '[MouseLeft]', target: document.body });
      };

      await pressOutside();
      expect(screen.queryByRole('dialog')).not.toBeNull();
      root.removeAttribute(`data-${way.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`);
      await pressOutside();
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).toBeNull();
      });
    },
  );

  it('stays open on a press that lands on the page root itself, a transition just ended: never a click beside it', async () => {
    const { trigger } = renderPicker();
    const user = userEvent.setup({ pointerEventsCheck: 0 });

    await user.click(trigger);
    // The transition's layer hands its clicks to the root; a reader's click beside the dialog lands on its veil.
    await user.pointer({ keys: '[MouseLeft]', target: document.documentElement });
    expect(screen.queryByRole('dialog')).not.toBeNull();
  });

  it.each([
    ['data-site-palette-switch', 'calanque'],
    ['data-site-theme-switch', null],
    ['data-theme-switch', null],
  ] as const)(
    'picks the palette under a press that %s hands to the page root: tried in a row with the mouse, palettes only',
    async (mark, picked) => {
      const { trigger } = renderPicker();
      const user = userEvent.setup({ pointerEventsCheck: 0 });

      await user.click(trigger);

      // Every option gets a fixed box, in a row: happy-dom lays nothing out, and a browser's own layout would put
      // another option under the press.
      for (const [index, palette] of APPEARANCE.palettes.entries()) {
        vi.spyOn(option(LABELS.colors, NAMES.palettes[palette]), 'getBoundingClientRect').mockReturnValue(
          DOMRect.fromRect({ x: index * 100, y: 200, width: 80, height: 40 }),
        );
      }

      // The picker follows the root's marks through a mutation observer.
      await act(async () => {
        root.setAttribute(mark, '');
        // The observer's callback, a microtask after the change.
        await Promise.resolve();
      });
      // A view transition hands the press to the root, at the option's place.
      await user.pointer({ keys: '[MouseLeft]', target: root, coords: { clientX: 140, clientY: 220 } });
      await act(async () => {
        root.removeAttribute(mark);
        // The observer's callback, a microtask after the change.
        await Promise.resolve();
      });

      expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe(picked);
      expect(screen.queryByRole('dialog')).not.toBeNull();
    },
  );

  it.each([
    ['data-site-theme-switch', true, undefined],
    ['data-theme-switch', true, undefined],
    ['data-site-palette-switch', false, undefined],
    ['data-site-palette-switch', true, ['palette']],
  ] as const)(
    'keeps Tab moving during %s and gates activation according to the policy (%s, %j)',
    async (mark, locks, blockDuring) => {
      const { user, trigger } = renderPicker({ blockDuring });

      await user.click(trigger);
      root.setAttribute(mark, '');
      option(LABELS.colors, NAMES.palettes.maquis).focus();
      await user.tab();
      const target = option(LABELS.colors, NAMES.palettes.calanque);

      expect(document.activeElement).toBe(target);
      expect(target.getAttribute('aria-disabled')).toBe(locks ? 'true' : null);
      await user.keyboard('{Enter} ');
      expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe(locks ? null : 'calanque');
      root.removeAttribute(mark);
      await user.keyboard('{Enter}');
      expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe('calanque');
    },
  );

  it.each(['light', 'dark'] as const)(
    'switches freely between System and matching %s without animating',
    async (theme) => {
      const media = window.matchMedia.bind(window);

      vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
        const list = media(query);

        if (query === '(prefers-color-scheme: dark)')
          Object.defineProperty(list, 'matches', { value: theme === 'dark' });

        return list;
      });
      const animate = vi.fn(immediate);

      Object.defineProperty(document, 'startViewTransition', { configurable: true, value: animate });
      const { user, trigger } = renderPicker();

      await user.click(trigger);
      await user.click(option(LABELS.brightness, LABELS[theme]));
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(theme);
      await user.click(option(LABELS.brightness, LABELS.system));
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
      expect(animate).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['ltr', '{ArrowRight}', LABELS.light],
    ['ltr', '{ArrowLeft}', LABELS.dark],
    ['ltr', '{End}', LABELS.dark],
    ['rtl', '{ArrowLeft}', LABELS.light],
    ['rtl', '{ArrowRight}', LABELS.dark],
    ['page’s rtl', '{ArrowLeft}', LABELS.light],
    ['page’s rtl', '{ArrowRight}', LABELS.dark],
  ] as const)(
    'in a %s dialog, %s moves the focus within a group, looping, and chooses nothing @allure.label.tag:accessibility',
    async (dir, key, focused) => {
      // Without its own `dir`, the dialog follows the direction it inherits from the page.
      if (dir === 'page’s rtl') root.style.direction = 'rtl';

      const { user, trigger } = renderPicker(dir === 'page’s rtl' ? {} : { dir });

      await user.click(trigger);
      option(LABELS.brightness, LABELS.system).focus();
      await user.keyboard(key);

      expect(document.activeElement).toBe(option(LABELS.brightness, focused));
      expect(option(LABELS.brightness, LABELS.system).getAttribute('aria-pressed')).toBe('true');
      await user.keyboard('{Home}');

      expect(document.activeElement).toBe(option(LABELS.brightness, LABELS.system));
    },
  );

  it.each(['{ArrowUp}', '{ArrowDown}'])(
    'leaves %s to the browser: the focus stays where it is @allure.label.tag:accessibility',
    async (key) => {
      const { user, trigger } = renderPicker();

      await user.click(trigger);
      option(LABELS.brightness, LABELS.system).focus();
      await user.keyboard(key);

      expect(document.activeElement).toBe(option(LABELS.brightness, LABELS.system));
    },
  );

  it('closes on Escape, the focus back on the button @allure.label.tag:accessibility', async () => {
    const { user, trigger } = renderPicker();

    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it.each([
    ['dark', LABELS.dark, 'dark'],
    ['light', LABELS.light, 'light'],
  ] as const)(
    'on its own, sets the %s brightness on <html> and remembers it; System forgets it',
    async (_, label, theme) => {
      const { user, trigger } = renderPicker();

      await user.click(trigger);
      await user.click(screen.getByRole('button', { name: label }));

      expect([root.dataset['theme'], localStorage.getItem(THEME_STORAGE_KEY)]).toEqual([theme, theme]);
      expect(screen.getByRole('button', { name: label }).getAttribute('aria-pressed')).toBe('true');
      await user.click(screen.getByRole('button', { name: LABELS.system }));
      expect([root.dataset['theme'], localStorage.getItem(THEME_STORAGE_KEY)]).toEqual([undefined, null]);
    },
  );

  it('controlled by a theme library (`@wrksz/themes`): it shows the given brightness and asks for another one', async () => {
    const onBrightnessChange = vi.fn();
    const { user, trigger } = renderPicker({ brightness: 'system', onBrightnessChange });

    await user.click(trigger);
    expect(screen.getByRole('button', { name: LABELS.system }).getAttribute('aria-pressed')).toBe('true');
    await user.click(screen.getByRole('button', { name: LABELS.dark }));
    expect(onBrightnessChange).toHaveBeenCalledWith('dark');
    // The library sets the page's attribute and remembers: never the picker.
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('ignores unknown controlled brightness strings from theme libraries without throwing or pressing an option', async () => {
    const onBrightnessChange = vi.fn();
    const { user, trigger } = renderPicker({ brightness: 'sepia', onBrightnessChange });

    await user.click(trigger);

    for (const label of [LABELS.system, LABELS.light, LABELS.dark])
      expect(option(LABELS.brightness, label).getAttribute('aria-pressed')).toBe('false');

    await user.click(option(LABELS.brightness, LABELS.dark));
    expect(onBrightnessChange).toHaveBeenCalledWith('dark');
  });

  it('plays the sunset from light to dark: a view transition, its way on <html> while it plays', async () => {
    const ways: string[] = [];
    let finish = (): void => undefined;

    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (update: () => Promise<void>) => {
        ways.push(root.dataset['themeSwitch'] ?? '');
        const done = update();

        return {
          updateCallbackDone: done,
          ready: done,
          finished: done.then(
            () =>
              new Promise<void>((resolve) => {
                finish = resolve;
              }),
          ),
          skipTransition: () => undefined,
        };
      },
    });
    root.dataset['theme'] = 'light';
    const { user, trigger } = renderPicker();

    await user.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: LABELS.dark }));
    expect(ways).toEqual(['to-dark']);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    await act(async () => {
      finish();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect([root.dataset['theme'], root.dataset['themeSwitch']]).toEqual(['dark', undefined]);
  });

  it('applies the brightness and releases the page when starting a view transition throws', async () => {
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: () => {
        throw new Error('unsupported');
      },
    });
    root.dataset['theme'] = 'light';
    const { user, trigger } = renderPicker();

    await user.click(trigger);
    await user.click(option(LABELS.brightness, LABELS.dark));

    expect(root.dataset['theme']).toBe('dark');
    expect(root.dataset['themeSwitch']).toBeUndefined();
    expect(document.querySelector('[data-slot="theme-horizon"]')).toBeNull();
  });

  it('with reduced motion: no sunset, the brightness changed at once @allure.label.tag:accessibility', async () => {
    const matchMedia = window.matchMedia.bind(window);

    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const list = matchMedia(query);

      if (query === '(prefers-reduced-motion: reduce)') Object.defineProperty(list, 'matches', { value: true });

      return list;
    });
    const sunset = vi.fn();

    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: sunset });
    root.dataset['theme'] = 'light';
    const { user, trigger } = renderPicker();

    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: LABELS.dark }));
    expect(sunset).not.toHaveBeenCalled();
    expect(root.dataset['theme']).toBe('dark');
  });

  // The requests held and answered by the test (`heldStylesheets`), in happy-dom: a real browser requests them from
  // its own server at once, so that "still loading" cannot be held there.
  it.skipIf(inBrowser)('loads a lazy stylesheet on hover, never twice, and switches once it has loaded', async () => {
    const { user, trigger } = renderPicker({ stylesheetBase: '/themes/' });

    await user.click(trigger);
    await user.hover(option(LABELS.layouts, NAMES.layouts.scandola));
    // The layout and its own palette, the page's attributes pinned to what it shows before they load.
    expect(network.requested()).toEqual(['/themes/scandola.css', '/themes/palette-scandola.css']);
    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['maquis', 'maquis']);
    await user.click(option(LABELS.layouts, NAMES.layouts.scandola));
    // Still loading: the page waits.
    expect(root.dataset['siteTheme']).toBe('maquis');
    await network.answer('/themes/scandola.css');
    await network.answer('/themes/palette-scandola.css');
    await waitFor(() => {
      expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'scandola']);
    });
    expect(network.requested()).toHaveLength(2);
  });

  it.skipIf(inBrowser)(
    'keeps the page as it is when a stylesheet fails, remembers nothing, and loads it again on the next try',
    async () => {
      const { user, trigger } = renderPicker({ stylesheetBase: '/themes/' });

      await user.click(trigger);
      await user.click(option(LABELS.colors, NAMES.palettes.calanque));
      await network.answer('/themes/palette-calanque.css', false);
      await waitFor(() => {
        expect(document.head.querySelector('link[href="/themes/palette-calanque.css"]')).toBeNull();
      });
      expect([root.dataset['sitePalette'], localStorage.getItem(SITE_PALETTE_STORAGE_KEY)]).toEqual(['maquis', null]);

      await user.click(option(LABELS.colors, NAMES.palettes.calanque));
      await network.answer('/themes/palette-calanque.css');
      await waitFor(() => {
        expect(root.dataset['sitePalette']).toBe('calanque');
      });
      expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe('calanque');
      expect(network.requested()).toEqual(['/themes/palette-calanque.css', '/themes/palette-calanque.css']);
    },
  );

  it.skipIf(inBrowser)('keeps the latest of two quick choices, whichever stylesheet arrives last', async () => {
    const { user, trigger } = renderPicker({ stylesheetBase: '/themes/' });

    await user.click(trigger);
    await user.click(option(LABELS.colors, NAMES.palettes.calanque));
    await user.click(option(LABELS.colors, NAMES.palettes.scandola));
    await network.answer('/themes/palette-scandola.css');
    await waitFor(() => {
      expect(root.dataset['sitePalette']).toBe('scandola');
    });
    await network.answer('/themes/palette-calanque.css');
    await waitFor(() => {
      expect(document.head.querySelector('link[href="/themes/palette-calanque.css"]')).not.toBeNull();
    });

    expect([root.dataset['sitePalette'], localStorage.getItem(SITE_PALETTE_STORAGE_KEY)]).toEqual([
      'scandola',
      'scandola',
    ]);
  });

  it.skipIf(inBrowser)(
    'loads an explicit paletteStylesheets URL without stylesheetBase and renders palettes without swatches',
    async () => {
      const user = userEvent.setup();

      render(
        <AppearancePicker
          layouts={['maquis']}
          palettes={['maquis', 'bavella']}
          ownPalette={{ maquis: 'maquis' }}
          paletteStylesheets={{ bavella: '/palettes/bavella.css' }}
          names={{ layouts: { maquis: '«Maquis»' }, palettes: { maquis: '«Maquis»', bavella: '«Bavella»' } }}
          labels={LABELS}
          swatches={{
            maquis: { light: '#ffffff', dark: '#121212', accent: '#1d4ed8', nightAccent: '#7aa2ff', bar: '#ffffff' },
          }}
        />,
      );

      await user.click(screen.getByRole('button', { name: LABELS.trigger }));

      const bavella = option(LABELS.colors, '«Bavella»');

      expect(bavella.querySelector('[data-slot="appearance-swatch"]')).toBeNull();
      await user.click(bavella);
      expect(network.requested()).toEqual(['/palettes/bavella.css']);
      await network.answer('/palettes/bavella.css');
      await waitFor(() => {
        expect(root.dataset['sitePalette']).toBe('bavella');
      });
      expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe('bavella');
    },
  );

  it.skipIf(inBrowser)(
    'ignores index-0 custom URLs, empty paletteStylesheets entries, and prototype properties when loading stylesheets',
    async () => {
      const user = userEvent.setup();
      const customSheets: Readonly<Record<string, string>> = { olive: '/palettes/olive.css', bavella: '' };

      const { unmount } = render(
        <AppearancePicker<string, string>
          layouts={['maquis']}
          palettes={['olive', 'bavella', 'toString']}
          ownPalette={{ maquis: 'olive' }}
          paletteStylesheets={customSheets}
          names={{
            layouts: { maquis: '«Maquis»' },
            palettes: { olive: '«Olive»', bavella: '«Bavella»', toString: '«ToString»' },
          }}
          labels={LABELS}
        />,
      );

      await user.click(screen.getByRole('button', { name: LABELS.trigger }));
      await user.click(option(LABELS.colors, '«Bavella»'));
      expect([root.dataset['sitePalette'], network.requested()]).toEqual(['bavella', []]);

      await user.click(option(LABELS.colors, '«ToString»'));
      expect([root.dataset['sitePalette'], network.requested()]).toEqual(['toString', []]);

      await user.click(option(LABELS.colors, '«Olive»'));
      expect([root.dataset['sitePalette'], network.requested()]).toEqual(['olive', []]);

      unmount();
      delete root.dataset['siteTheme'];
      delete root.dataset['sitePalette'];
      localStorage.clear();

      // With stylesheetBase, empty entries and prototype keys fall back to `<stylesheetBase>palette-<name>.css`.
      const emptyBavella: Readonly<Record<string, string>> = { bavella: '' };

      render(
        <AppearancePicker<string, string>
          layouts={['maquis']}
          palettes={['maquis', 'bavella', 'toString']}
          ownPalette={{ maquis: 'maquis' }}
          stylesheetBase="/themes/"
          paletteStylesheets={emptyBavella}
          names={{
            layouts: { maquis: '«Maquis»' },
            palettes: { maquis: '«Maquis»', bavella: '«Bavella»', toString: '«ToString»' },
          }}
          labels={LABELS}
        />,
      );

      await user.click(screen.getByRole('button', { name: LABELS.trigger }));
      await user.click(option(LABELS.colors, '«Bavella»'));
      expect(network.requested()).toEqual(['/themes/palette-bavella.css']);
      await network.answer('/themes/palette-bavella.css');
      await waitFor(() => {
        expect(root.dataset['sitePalette']).toBe('bavella');
      });

      await user.click(option(LABELS.colors, '«ToString»'));
      expect(network.requested()).toEqual(['/themes/palette-bavella.css', '/themes/palette-toString.css']);
      await network.answer('/themes/palette-toString.css');
      await waitFor(() => {
        expect(root.dataset['sitePalette']).toBe('toString');
      });
    },
  );

  it('restores the remembered appearance on remount, when the page reset <html> (a root layout re-rendered)', async () => {
    localStorage.setItem(SITE_THEME_STORAGE_KEY, 'scandola');
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, 'calanque');
    renderPicker();

    await waitFor(() => {
      expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'calanque']);
    });
  });

  it('works without storage: the choice lasts the visit', async () => {
    denyStorage();
    const { user, trigger } = renderPicker({ storageKeys: { layout: 'denied-layout', palette: 'denied-palette' } });

    await user.click(trigger);
    await user.click(option(LABELS.colors, NAMES.palettes.calanque));
    await user.click(option(LABELS.layouts, NAMES.layouts.scandola));
    // The chosen palette, not the new layout's own.
    expect([root.dataset['siteTheme'], root.dataset['sitePalette']]).toEqual(['scandola', 'calanque']);

    const dark = option(LABELS.brightness, LABELS.dark);

    await user.click(dark);
    expect(root.dataset['theme']).toBe('dark');
    expect(dark.getAttribute('aria-pressed')).toBe('true');

    await user.click(option(LABELS.brightness, LABELS.system));
    expect(root.dataset['theme']).toBeUndefined();
  });
});
