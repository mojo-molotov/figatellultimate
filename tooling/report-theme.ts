/**
 * Explicit light/dark theme toggle for custom Markdown report pages (`renderMarkdownPage`).
 *
 * The raw root reports index (`renderIndex`) never imports or renders this control so its bare directory-listing
 * presentation stays unchanged.
 */

/** Layout and visual styling for the custom report top bar and theme toggle button. */
export const REPORT_THEME_TOGGLE_STYLE = `
.report-topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; margin: 0 0 1.25rem; }
.report-topbar .parent-link { margin: 0; }
.report-theme-toggle {
  font: inherit;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--fg);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
  cursor: pointer;
}
.report-theme-toggle:hover, .report-theme-toggle:focus-visible { border-color: var(--link); }
`;

/** Accessible toggle button rendered in the header of custom Markdown report pages. */
export const REPORT_THEME_BUTTON =
  '<button type="button" class="report-theme-toggle" data-report-theme-toggle aria-label="Toggle light and dark theme">Theme</button>';

/**
 * Restores a persisted theme preference (or falls back to the system color scheme) and wires the toggle button.
 *
 * @param doc - The report document.
 *
 * @example
 * initReportTheme(document);
 */
function initReportTheme(doc: Document): void {
  const KEY = 'fig-report-theme';
  const root = doc.documentElement;
  const button = doc.querySelector<HTMLButtonElement>('[data-report-theme-toggle]');

  const readStored = (): 'light' | 'dark' | undefined => {
    try {
      const value = window.localStorage.getItem(KEY);

      return value === 'light' || value === 'dark' ? value : undefined;
    } catch {
      return undefined;
    }
  };

  const writeStored = (theme: 'light' | 'dark'): void => {
    try {
      window.localStorage.setItem(KEY, theme);
    } catch {
      // Storage may be disabled in private browsing contexts.
    }
  };

  const systemTheme = (): 'light' | 'dark' =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const apply = (theme: 'light' | 'dark'): void => {
    root.dataset['theme'] = theme;
    root.style.colorScheme = theme;

    if (button !== null) {
      button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  };

  const initial = readStored();

  if (initial !== undefined) {
    apply(initial);
  } else if (button !== null) {
    const active = systemTheme();

    button.textContent = active === 'dark' ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-pressed', String(active === 'dark'));
  }

  button?.addEventListener('click', () => {
    const current =
      root.dataset['theme'] === 'dark' || root.dataset['theme'] === 'light' ? root.dataset['theme'] : systemTheme();

    const next = current === 'dark' ? 'light' : 'dark';

    writeStored(next);
    apply(next);
  });
}

/** Inline script tag activating the persisted light/dark theme toggle on custom report pages. */
export const REPORT_THEME_SCRIPT = `<script data-report-theme>(${initReportTheme.toString()})(document);</script>`;
