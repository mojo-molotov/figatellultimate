'use client';

/**
 * The site's appearance picker: a button opening one dialog of every choice, the layout, the brightness and the
 * palette (stylesheets of `@figatellultimate/themes`, picked by `<html data-site-theme>`, `data-site-palette` and
 * `data-theme`), each applied at once and remembered.
 *
 *     the button ──> the dialog │ layout: one of the site's
 *                               │ brightness: System · Light · Dark
 *                               │ palette: one of the site's
 *                               ▼
 *                    each choice applied at once, the dialog left open; Escape or a click outside closes it
 *
 * Key design decisions:
 *     - Two axes: a layout (the shapes) and a palette (the colors), any layout with any palette. A palette the
 *       visitor has not chosen is the layout's own (`ownPalette`), so that a layout shows as designed until a palette
 *       is picked; a palette once chosen stays across a change of layout.
 *     - One dialog (Radix) for every choice, left open as each is made, so that the visitor sees the result and tries
 *       another; it changes with the page, inside the same transition. Escape or a click outside closes it, the
 *       focus back on the button; a click while the page changes never does (a view transition takes the pointer,
 *       every click then landing outside the dialog). Rejected: a palette's dialog over the layouts', whose
 *       transition played before it showed.
 *     - Palettes can be tried in a row with the mouse as with the keyboard. During a view transition the browser hands
 *       every press to the page's root, so a press on a palette during another palette's fade is matched to the option
 *       under it by position, and picks it. A layout or a brightness keeps blocking until its transition ends
 *       (`blockDuring`): its shapes move under the pointer. Rejected: `pointer-events: none` on `::view-transition`,
 *       which Chromium ignores (the press still lands on the root).
 *     - The brightness on its own (`<html data-theme>`, remembered, with `themeScript`) or controlled by a theme
 *       library (`brightness`, `onBrightnessChange`, e.g. `@wrksz/themes`). A change from light to dark, or back, plays
 *       the page's sunset or sunrise (`brightness.ts`), the palette's own sweep where it has one; a change that keeps
 *       the brightness shown (System to the same one) changes nothing on screen.
 *     - A layout goes through the app's `transition` (e.g. `siteThemeTransition` of `@figatellultimate/visual-effects`,
 *       a blur, the shapes moving), a palette alone through its `paletteTransition` (e.g. `sitePaletteTransition`, a
 *       soft fade, the shapes holding still): a look is decorative, out of the design system.
 *     - What a layout places elsewhere goes there at once (`data-appearance-settling`, for the time of one layout): a
 *       closed table of contents, off one edge of the screen in a layout and off the other in the next, would
 *       otherwise play its slide across the page.
 *     - Lazy stylesheets (`stylesheetBase`, as `siteAppearanceScript`): loaded on hover or focus, awaited before the
 *       switch, the page's attributes pinned first (`stylesheets.ts`). A choice is applied and remembered only once
 *       its stylesheets have loaded: one that fails changes nothing and is not remembered, the page staying styled and
 *       the choice open to another try, rather than an unstyled page remembered for the next visit. The latest choice
 *       wins: an earlier one whose stylesheet arrives later is dropped.
 *     - An icon button: its name is its label, never a brand ("Appearance"); the options' names are the app's.
 *     - Each option shows what it gives: a layout its preview (the app's drawing of its shapes), a brightness its icon,
 *       a palette its swatch (its page by day and by night, its accent). The design system knows no palette's
 *       colors: the app gives them (`swatches`), as its palettes set them; the option's name stays its accessible
 *       name, the figure hidden from assistive technologies.
 *     - Closed, the focus back on its button without scrolling the page to it: a dialog opened at the end of a page
 *       leaves the reader there, never at the header that holds the button.
 *     - The search dialog's frame (`styles.css`, a theme's), shared rather than copied: its veil, its place and width,
 *       its body, its close button, and no animation of its own, so that the two dialogs never drift apart.
 *     - Storage wrapped: without it, the choices last the visit.
 *     - Left and Right move the focus within a group, looping at its ends, swapped in a right-to-left dialog, Home and
 *       End to its first and last option; Enter or Space chooses. An arrow never chooses: each try would play the
 *       page's transition. Up and Down move nothing: the browser keeps them, to scroll the dialog. Tab still goes
 *       through every option.
 *
 * Invariants, checked by `appearance-picker.test.tsx`:
 *     - A choice is applied and remembered only once its stylesheets have loaded; a failure changes nothing.
 *     - Of two quick choices, the latest wins.
 *     - The dialog stays open while choices are made, and a click during the page's transition never closes it.
 *     - A press on a palette during another palette's fade picks it; during a layout's or a brightness's, nothing.
 *     - The remembered appearance is restored on remount, and the picker works without storage.
 *     - Left and Right move the focus within a group, looping, and choose nothing; Up and Down leave it in place.
 */
import { ComputerDesktopIcon, MoonIcon, SunIcon, SwatchIcon } from '@heroicons/react/24/outline';
import { usePopupState } from '@figatellultimate/dismiss/react';
import { Dialog } from 'radix-ui';
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { followStored, forget, matches, store, stored } from './browser.js';
import { SITE_PALETTE_STORAGE_KEY, SITE_THEME_STORAGE_KEY, THEME_STORAGE_KEY, type SiteAppearance } from './scripts.js';
import { ensureStylesheet } from './stylesheets.js';
import { DARK_MEDIA, shownBrightness, switchTo, type ShownBrightness } from './brightness.js';

/**
 * The latest appearance chosen, by number, for the page (it has one appearance, whichever picker set it): an earlier
 * choice whose stylesheet arrives later is dropped.
 */
let latestChoice = 0;

/** Numbers a new choice: the latest from now on. */
function newChoice(): number {
  latestChoice += 1;

  return latestChoice;
}

/** A brightness to choose: the system's, or one of the two. */
export type Brightness = 'system' | ShownBrightness;

/** The picker's own texts. */
export interface AppearanceLabels {
  /** The button's accessible name and the dialog's title, e.g. "Appearance". */
  readonly trigger: string;
  /** The layouts' group name, e.g. "Layout". */
  readonly layouts: string;
  /** The brightness group's name, e.g. "Brightness". */
  readonly brightness: string;
  /** The brightness options: the system's, light, dark. */
  readonly system: string;
  readonly light: string;
  readonly dark: string;
  /** The palettes' group name, e.g. "Colors". */
  readonly colors: string;
  /** The dialog's close button's name. */
  readonly close: string;
}

/**
 * A palette's swatch (`AppearancePickerProps['swatches']`), drawn as a small page: its bar, its page by day with its
 * accent, its page by night with its night's accent.
 */
export interface AppearanceSwatch {
  /** The page by day. */
  readonly light: string;
  /** The page by night. */
  readonly dark: string;
  /** The accent by day. */
  readonly accent: string;
  /** The accent by night. */
  readonly nightAccent: string;
  /** The navbar by day: the page's own, or the palette's bar (a navy one, a dark one). */
  readonly bar: string;
}

/** The brightness options' icons: the system's, the day's, the night's. */
const BRIGHTNESS_ICONS = { system: ComputerDesktopIcon, light: SunIcon, dark: MoonIcon } as const;

/** What `AppearancePicker` takes. */
export interface AppearancePickerProps<L extends string, P extends string> extends SiteAppearance<L, P> {
  /** Each layout's and palette's name, their options' text. */
  readonly names: { readonly layouts: Readonly<Record<L, string>>; readonly palettes: Readonly<Record<P, string>> };
  readonly labels: AppearanceLabels;
  /** Each layout's preview, drawn by the app (e.g. a small SVG of its shapes, in `currentColor`); none: its name alone. */
  readonly previews?: Readonly<Record<L, ReactNode>> | undefined;
  /**
   * Each palette's swatch: its page by day and by night, and its accent (`#rrggbb` or any CSS color). A palette without
   * one shows its name alone. The design system knows no palette's colors, so the app gives them, as its palettes set
   * them.
   */
  readonly swatches?: Readonly<Partial<Record<P, AppearanceSwatch | undefined>>> | undefined;
  /** How a layout is applied, e.g. `siteThemeTransition` of `@figatellultimate/visual-effects` (a blur); default at once. */
  readonly transition?: ((apply: () => void) => void) | undefined;
  /**
   * How a palette alone is applied, e.g. `sitePaletteTransition` of `@figatellultimate/visual-effects` (a soft fade); default
   * `transition`.
   */
  readonly paletteTransition?: ((apply: () => void) => void) | undefined;
  /** Transitions during which dialog buttons stay focusable but cannot be activated. Defaults to layout and brightness. */
  readonly blockDuring?: readonly AppearanceTransition[] | undefined;
  /**
   * The brightness chosen, controlled by a theme library (e.g. `@wrksz/themes`'s `useTheme().theme`, `undefined` or an
   * unknown value ignored until resolved, hydration-safe on SSR), with `onBrightnessChange`; none: the picker sets
   * `<html data-theme>` and remembers it itself.
   */
  readonly brightness?: string | undefined;
  /** Asks the theme library for a brightness; given with `brightness`. */
  readonly onBrightnessChange?: ((brightness: Brightness) => void) | undefined;
  /** Reading direction of the dialog (`'ltr'` or `'rtl'`). */
  readonly dir?: 'ltr' | 'rtl' | undefined;
}

/** Follows `<html>`'s appearance attributes: the picker, the script or another tab may change them. */
const subscribe = (onChange: () => void): (() => void) => {
  const observer = new MutationObserver(onChange);

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-site-theme', 'data-site-palette', 'data-theme', ...Object.values(transitionMarks)],
  });

  return () => {
    observer.disconnect();
  };
};

/** The appearance attributes as one value: a snapshot that changes only when one of them does. */
const snapshot = (): string => {
  const { siteTheme = '', sitePalette = '' } = document.documentElement.dataset;

  return `${siteTheme} ${sitePalette}`;
};

/** Whether the page is changing: a sunset, a blur or a fade playing (`data-theme-switch`, `data-site-…-switch`). */
const transitionMarks = {
  layout: 'data-site-theme-switch',
  brightness: 'data-theme-switch',
  palette: 'data-site-palette-switch',
} as const;

/**
 * Shows an appearance, what the new layout places elsewhere put there at once: `data-appearance-settling` stops its
 * transitions (`toc.css`) until the page is laid out.
 */
function showAppearance(layout: string, palette: string): void {
  const root = document.documentElement;

  root.dataset['appearanceSettling'] = '';
  root.dataset['siteTheme'] = layout;
  root.dataset['sitePalette'] = palette;
  // Reading a size lays the page out now, before the mark goes.
  root.getBoundingClientRect();
  delete root.dataset['appearanceSettling'];
}

type AppearanceTransition = keyof typeof transitionMarks;
const longTransitions: readonly AppearanceTransition[] = ['layout', 'brightness'];

const changing = (kinds: readonly AppearanceTransition[]): boolean =>
  kinds.some((kind) => document.documentElement.hasAttribute(transitionMarks[kind]));

/** The brightness remembered on its own, falling back to `<html data-theme>` when storage is unavailable. */
const ownBrightness = (): Brightness => {
  const remembered = stored(THEME_STORAGE_KEY);

  if (remembered === 'light' || remembered === 'dark') return remembered;

  const live = document.documentElement.dataset['theme'];

  return live === 'light' || live === 'dark' ? live : 'system';
};

/** Shared subscribers so multiple `<AppearancePicker>` instances and browser tabs stay in sync on brightness. */
const brightnessListeners = new Set<() => void>();

const notifyBrightness = (): void => {
  for (const listener of brightnessListeners) listener();
};

const subscribeBrightness = (onChange: () => void): (() => void) => {
  brightnessListeners.add(onChange);

  const unfollow = followStored(THEME_STORAGE_KEY, (value) => {
    if (value === null) delete document.documentElement.dataset['theme'];

    onChange();
  });

  return () => {
    brightnessListeners.delete(onChange);
    unfollow();
  };
};

/**
 * The site's appearance picker.
 *
 * @param props - The site's layouts, palettes and each layout's own palette, their names, the texts, how a layout or a
 *   palette is applied, the lazy stylesheets' prefix, and optionally a theme library's brightness.
 * @returns The button (`data-slot="appearance-trigger"`) and its dialog (`data-slot="appearance-dialog"`), its groups
 *   (`data-slot="appearance-group"`, `data-group="layout|brightness|palette"`), each option a
 *   `data-slot="appearance-option"` button, pressed when shown.
 *
 * @example
 * <AppearancePicker layouts={['maquis', 'scandola']} palettes={['maquis', 'calanque']} ownPalette={own} names={names} labels={labels} />
 */
export function AppearancePicker<L extends string, P extends string>({
  layouts,
  palettes,
  ownPalette,
  stylesheetBase,
  paletteStylesheets,
  storageKeys = {},
  names,
  labels,
  previews,
  swatches,
  transition = (apply) => {
    apply();
  },
  paletteTransition = transition,
  blockDuring = longTransitions,
  brightness: given,
  onBrightnessChange,
  dir,
}: AppearancePickerProps<L, P>): ReactNode {
  const layoutKey = storageKeys.layout ?? SITE_THEME_STORAGE_KEY;
  const paletteKey = storageKeys.palette ?? SITE_PALETTE_STORAGE_KEY;
  // Shared external store: multiple pickers (desktop + mobile) and tabs stay in sync without local state drift.
  const own = useSyncExternalStore(subscribeBrightness, ownBrightness, (): Brightness => 'system');
  const popup = usePopupState();
  const trigger = useRef<HTMLButtonElement>(null);
  const paletteOptions = useRef<HTMLSpanElement>(null);
  // The page's appearance, read once mounted (the server cannot know the visitor's), followed as it changes.
  const attributes = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const blocked = () => changing(blockDuring);
  const busy = useSyncExternalStore(subscribe, blocked, () => false);
  const [shownTheme, shownPalette] = attributes?.split(' ') ?? [];
  const layout = layouts.find((candidate) => candidate === shownTheme) ?? layouts[0];

  const palette =
    palettes.find((candidate) => candidate === shownPalette) ?? (layout === undefined ? undefined : ownPalette[layout]);

  const controlledBrightness: Brightness | undefined =
    given === 'system' || given === 'light' || given === 'dark' ? given : undefined;

  const brightness = onBrightnessChange === undefined ? own : controlledBrightness;

  // Keep `<html data-theme>` aligned with cross-tab storage updates when uncontrolled.
  useEffect(() => {
    if (onBrightnessChange !== undefined) return;

    if (own === 'system') delete document.documentElement.dataset['theme'];
    else document.documentElement.dataset['theme'] = own;
  }, [onBrightnessChange, own]);

  /** A chosen palette remembered, if it is one the site offers. */
  const chosenPalette = (): P | undefined => {
    const remembered = stored(paletteKey);

    return palettes.find((candidate) => candidate === remembered);
  };

  /** Loads what an appearance needs, the page's attributes pinned to what it shows. */
  const load = (next: { readonly layout: L; readonly palette: P }): Promise<boolean>[] => {
    if (layout === undefined || palette === undefined) return [];

    const layoutHref =
      next.layout === layouts[0] || stylesheetBase === undefined ? undefined : `${stylesheetBase}${next.layout}.css`;

    const rawCustomPaletteHref =
      paletteStylesheets !== undefined && Object.hasOwn(paletteStylesheets, next.palette)
        ? paletteStylesheets[next.palette]
        : undefined;

    const customPaletteHref =
      typeof rawCustomPaletteHref === 'string' && rawCustomPaletteHref !== '' ? rawCustomPaletteHref : undefined;

    const paletteHref =
      next.palette === palettes[0]
        ? undefined
        : (customPaletteHref ??
          (stylesheetBase === undefined ? undefined : `${stylesheetBase}palette-${next.palette}.css`));

    return [
      ...(layoutHref === undefined
        ? []
        : [
            ensureStylesheet(layoutHref, next.layout, {
              attribute: 'siteTheme',
              value: layout,
            }),
          ]),
      ...(paletteHref === undefined
        ? []
        : [
            ensureStylesheet(paletteHref, `palette-${next.palette}`, {
              attribute: 'sitePalette',
              value: palette,
            }),
          ]),
    ];
  };

  /**
   * Applies and remembers an appearance once what it needs has loaded: through the app's transition for a new
   * layout, its palette's for a new palette alone. Nothing changes when a stylesheet fails, or when a later choice
   * came meanwhile.
   */
  const apply = (next: { readonly layout: L; readonly palette: P }, remember: () => void): void => {
    const play = next.layout === layout ? paletteTransition : transition;
    const choice = newChoice();

    const show = (): void => {
      if (blocked()) return;

      remember();
      play(() => {
        showAppearance(next.layout, next.palette);
      });
    };

    const tasks = load(next);

    if (tasks.length === 0) {
      show();

      return;
    }

    void Promise.all(tasks).then((loaded) => {
      if (choice === latestChoice && loaded.every(Boolean)) show();
    });
  };

  // A remembered appearance the page lost (a root layout re-rendered `<html>` on a change of locale): shown again.
  useEffect(() => {
    const remembered = layouts.find((candidate) => candidate === stored(layoutKey)) ?? layouts[0];
    const chosen = palettes.find((candidate) => candidate === stored(paletteKey));

    if (remembered === undefined || (remembered === layouts[0] && chosen === undefined)) return undefined;

    const next = { layout: remembered, palette: chosen ?? ownPalette[remembered] };
    const { siteTheme, sitePalette } = document.documentElement.dataset;

    if (siteTheme === next.layout && sitePalette === next.palette) return undefined;

    const choice = newChoice();
    let cancelled = false;

    void Promise.all(load(next)).then((loaded) => {
      if (cancelled || choice !== latestChoice || !loaded.every(Boolean)) return;

      showAppearance(next.layout, next.palette);
    });

    return () => {
      cancelled = true;
    };
    // Once mounted: the remembered appearance, never each render's.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once, on mount, as the inline script does on load.
  }, []);

  const chooseLayout = (next: L): void => {
    apply({ layout: next, palette: chosenPalette() ?? ownPalette[next] }, () => {
      store(layoutKey, next);
    });
  };

  const choosePalette = (next: P): void => {
    if (layout === undefined) return;

    apply({ layout, palette: next }, () => {
      store(paletteKey, next);
    });
  };

  const chooseBrightness = (next: Brightness): void => {
    const before = shownBrightness();
    const after = next === 'system' ? (matches(DARK_MEDIA) ? 'dark' : 'light') : next;

    const set = (): void => {
      if (onBrightnessChange !== undefined) {
        onBrightnessChange(next);

        return;
      }

      if (next === 'system') {
        delete document.documentElement.dataset['theme'];
        forget(THEME_STORAGE_KEY);
      } else {
        document.documentElement.dataset['theme'] = next;
        store(THEME_STORAGE_KEY, next);
      }

      notifyBrightness();
    };

    if (after === before) set();
    else void switchTo(after, set);
  };

  /** Loads ahead what an option would show. */
  const prefetch = (next: { readonly layout: L; readonly palette: P }): void => {
    void Promise.allSettled(load(next));
  };

  const option = (
    key: string,
    name: string,
    pressed: boolean,
    choose: () => void,
    options: { readonly ahead?: () => void; readonly figure?: ReactNode } = {},
  ): ReactNode => (
    <button
      key={key}
      type="button"
      data-slot="appearance-option"
      value={key}
      aria-pressed={attributes === undefined ? undefined : pressed}
      aria-disabled={busy || undefined}
      onPointerEnter={options.ahead}
      onFocus={options.ahead}
      onClick={choose}
    >
      {options.figure}
      <span data-slot="appearance-option-label">{name}</span>
    </button>
  );

  /**
   * The palette under a press that a palette's fade took: during a view transition the browser hands every press to
   * the page's root, whatever lies under it, so the option is found by the press's position.
   */
  const paletteAt = (event: Event): P | undefined => {
    if (!(event instanceof MouseEvent) || event.target !== document.documentElement || !changing(['palette']))
      return undefined;

    for (const element of paletteOptions.current?.children ?? []) {
      const box = element.getBoundingClientRect();

      if (
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      )
        return palettes.find((candidate) => element instanceof HTMLButtonElement && candidate === element.value);
    }

    return undefined;
  };

  /** A palette's swatch: a small page, its bar on top, its day and its night side by side, each with its accent. */
  const swatch = (colors: AppearanceSwatch): ReactNode => {
    const style: CSSProperties & Record<`--${string}`, string> = {
      '--appearance-swatch-light': colors.light,
      '--appearance-swatch-dark': colors.dark,
      '--appearance-swatch-accent': colors.accent,
      '--appearance-swatch-night-accent': colors.nightAccent,
      '--appearance-swatch-bar': colors.bar,
    };

    return <span data-slot="appearance-swatch" aria-hidden style={style} />;
  };

  /** Moves the focus within a group's options on Left, Right, Home or End, as a horizontal toolbar does. */
  const roam = (event: KeyboardEvent<HTMLSpanElement>): void => {
    const options = [...event.currentTarget.children].filter((child) => child instanceof HTMLButtonElement);
    const at = options.findIndex((child) => child === document.activeElement);
    const rtl = dir === 'rtl' || (dir === undefined && getComputedStyle(event.currentTarget).direction === 'rtl');
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    const steps: Readonly<Record<string, number>> = { [forward]: 1, [backward]: -1 };
    const step = steps[event.key];

    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? options.length - 1
          : step === undefined || at === -1
            ? undefined
            : (at + step + options.length) % options.length;

    if (next === undefined) return;

    event.preventDefault();
    options[next]?.focus();
  };

  const group = (
    name: string,
    kind: string,
    options: ReactNode,
    ref?: RefObject<HTMLSpanElement | null>,
  ): ReactNode => (
    <div role="group" aria-label={name} data-slot="appearance-group" data-group={kind}>
      <span data-slot="appearance-group-label" aria-hidden>
        {name}
      </span>
      <span ref={ref} data-slot="appearance-options" onKeyDown={roam}>
        {options}
      </span>
    </div>
  );

  return (
    <Dialog.Root {...popup}>
      <Dialog.Trigger ref={trigger} data-slot="appearance-trigger" aria-label={labels.trigger}>
        <SwatchIcon data-slot="appearance-trigger-icon" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay data-slot="appearance-overlay" />
        <Dialog.Content
          data-slot="appearance-dialog"
          dir={dir}
          aria-describedby={undefined}
          onClickCapture={(event) => {
            if (blocked()) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
          // Back on its button without scrolling the page to it: closed at the end of a page, the reader stays there
          // (the button sits in the header, far above).
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
          onInteractOutside={(event) => {
            // While the page changes (a view transition plays), the browser hands every click to the transition's
            // layer, outside the dialog: a click on the dialog itself, never one to close it. That layer's clicks land
            // on the page's root, even as the transition ends; a reader's click beside the dialog lands on its veil.
            if (
              changing(['brightness', 'layout', 'palette']) ||
              event.detail.originalEvent.target === document.documentElement
            ) {
              event.preventDefault();
            }

            // Palettes tried in a row with the mouse as with the keyboard: a press on a palette during another's fade
            // picks it. A layout or a brightness keeps its block (`blockDuring`): its shapes move under the pointer.
            const pressed = paletteAt(event.detail.originalEvent);

            if (pressed !== undefined) choosePalette(pressed);
          }}
        >
          {/* The search dialog's frame, shared: its body scrolls, its close button floats on the outer corner. */}
          <div data-slot="appearance-body">
            <Dialog.Title data-slot="appearance-title">{labels.trigger}</Dialog.Title>
            {group(
              labels.layouts,
              'layout',
              layouts.map((candidate) =>
                option(
                  candidate,
                  names.layouts[candidate],
                  candidate === layout,
                  () => {
                    chooseLayout(candidate);
                  },
                  {
                    ahead: () => {
                      prefetch({ layout: candidate, palette: chosenPalette() ?? ownPalette[candidate] });
                    },
                    figure:
                      previews === undefined ? undefined : (
                        <span data-slot="appearance-preview" aria-hidden>
                          {previews[candidate]}
                        </span>
                      ),
                  },
                ),
              ),
            )}
            {group(
              labels.brightness,
              'brightness',
              (['system', 'light', 'dark'] as const).map((candidate) => {
                const Icon = BRIGHTNESS_ICONS[candidate];

                return option(
                  candidate,
                  labels[candidate],
                  candidate === brightness,
                  () => {
                    chooseBrightness(candidate);
                  },
                  { figure: <Icon data-slot="appearance-icon" aria-hidden /> },
                );
              }),
            )}
            {group(
              labels.colors,
              'palette',
              palettes.map((candidate) => {
                const paletteSwatch =
                  swatches !== undefined && Object.hasOwn(swatches, candidate) ? swatches[candidate] : undefined;

                return option(
                  candidate,
                  names.palettes[candidate],
                  candidate === palette,
                  () => {
                    choosePalette(candidate);
                  },
                  {
                    ahead: () => {
                      if (layout !== undefined) prefetch({ layout, palette: candidate });
                    },
                    figure: paletteSwatch === undefined ? undefined : swatch(paletteSwatch),
                  },
                );
              }),
              paletteOptions,
            )}
          </div>
          <Dialog.Close data-slot="appearance-close" aria-label={labels.close} aria-disabled={busy || undefined}>
            <span data-slot="appearance-close-icon" aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
