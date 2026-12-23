/**
 * Mermaid in the dashboards: the pinned CDN build their pages load, and the client function that renders a diagram
 * with the page's theme. Shared by the Graphs dashboard (the dependency flows, `architecture.md`) and the Scaffolding
 * dashboard (a generated project's tree).
 *
 * Key design decisions:
 *     - One pinned build with its integrity hash: a page loads nothing it has not been checked against.
 *     - The function is shipped to the page as text (`clientHelpers`), so it reads nothing outside its own body.
 *     - What the container holds before the render is the fallback: it stays when Mermaid does not load or fails, and
 *       a newer render, or anything else the page put in its place, wins over a pending one.
 *
 * Invariants, checked by `__tests__/dashboards.test.ts`:
 *     - The Graphs and Scaffolding pages load the pinned build and ship the renderer.
 */

/** The pinned Mermaid build, with its subresource integrity hash, for a page's `externalScripts`. */
export const MERMAID_SCRIPT = {
  src: 'https://cdn.jsdelivr.net/npm/mermaid@13.0.0/dist/mermaid.min.js',
  integrity: 'sha384-TxQHtmX41zT7+Usuq2Lc2q3Scx8O5jnvSSzQp9Gc4i6ikEsihcZ8gi3eLehP3b5F',
} as const;

/**
 * Renders Mermaid source into a container with the page's theme, in the page, once Mermaid has loaded; the
 * container's current content is the fallback until then, and stays if Mermaid fails.
 *
 * @param container - Where the SVG goes; its first child is the fallback.
 * @param code - The Mermaid source.
 * @param opts - `dir` to force a flowchart's direction, `spacing` to tighten its layout (a tree of a hundred files),
 *     `onSvg` to wire the rendered SVG.
 * @example
 * renderMermaidLib(canvas, 'flowchart LR\n  a --> b', { onSvg: (svg) => svg.setAttribute('aria-label', 'Flow') });
 */
export function renderMermaidLib(
  container: HTMLElement,
  code: string,
  opts: {
    readonly dir?: 'LR' | 'TD' | undefined;
    /** Pixels between sibling nodes and between ranks; 52 and 86 by default. */
    readonly spacing?: { readonly node: number; readonly rank: number } | undefined;
    readonly onSvg?: ((node: SVGElement) => void) | undefined;
  } = {},
): void {
  // A subsequent theme or orientation change supersedes any pending render.
  const fallback = container.firstElementChild;

  const apply = (): void => {
    if (!container.isConnected || container.firstElementChild !== fallback) return;

    const lib: unknown = Reflect.get(window, 'mermaid');

    if (typeof lib !== 'object' || lib === null) return;

    const init: unknown = Reflect.get(lib, 'initialize');
    const render: unknown = Reflect.get(lib, 'render');

    if (typeof init !== 'function' || typeof render !== 'function') return;

    const cs = getComputedStyle(document.documentElement);
    const css = (v: string, fb: string): string => cs.getPropertyValue(v).trim() || fb;

    Reflect.apply(init, lib, [
      {
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: {
          fontFamily: css('--mono', 'ui-monospace, monospace'),
          fontSize: '15px',
          background: css('--bg', '#f7f7f6'),
          primaryColor: css('--surface', '#ffffff'),
          primaryTextColor: css('--fg', '#141312'),
          primaryBorderColor: css('--border', '#d4d2ce'),
          lineColor: css('--ink-bar', '#45423e'),
          secondaryColor: css('--surface-alt', '#ececeb'),
          tertiaryColor: css('--surface', '#ffffff'),
          edgeLabelBackground: css('--bg', '#f7f7f6'),
        },
        flowchart: {
          nodeSpacing: opts.spacing?.node ?? 52,
          rankSpacing: opts.spacing?.rank ?? 86,
          padding: 18,
          curve: 'basis',
          useMaxWidth: false,
          htmlLabels: false,
        },
      },
    ]);

    const directed =
      opts.dir === undefined ? code : code.replace(/^(flowchart|graph)\s+(LR|RL|TD|TB)\b/im, `$1 ${opts.dir}`);

    const uid = `mmd_${crypto.randomUUID().replaceAll('-', '')}`;

    void Promise.resolve<unknown>(Reflect.apply(render, lib, [uid, directed]))
      .then((res: unknown) => {
        const rawSvg: unknown = typeof res === 'object' && res !== null ? Reflect.get(res, 'svg') : undefined;

        if (typeof rawSvg !== 'string' || !container.isConnected || container.firstElementChild !== fallback) return;

        const doc = new DOMParser().parseFromString(rawSvg, 'image/svg+xml');
        const root = doc.documentElement;

        if (root.tagName.toLowerCase() !== 'svg') return;

        const imported = document.importNode(root, true);

        if (!(imported instanceof SVGElement)) return;

        const vb = imported.getAttribute('viewBox')?.split(/\s+/).map(Number) ?? [];
        const baseW = Number.isFinite(vb[2]) && (vb[2] ?? 0) > 0 ? (vb[2] ?? 960) : 960;

        imported.setAttribute('class', 'svg-chart');
        imported.style.width = `${String(Math.round(baseW))}px`;
        imported.style.minWidth = `${String(Math.round(baseW))}px`;
        imported.style.maxWidth = 'none';
        const active = document.activeElement;
        const focusId = active instanceof SVGElement && container.contains(active) ? active.dataset['id'] : undefined;

        container.replaceChildren(imported);
        opts.onSvg?.(imported);

        if (focusId !== undefined) imported.querySelector<SVGElement>(`[data-id="${CSS.escape(focusId)}"]`)?.focus();
      })
      .catch((error: unknown) => {
        // The built-in SVG stays; why it did is said to whoever looks.
        console.warn('Mermaid could not draw this diagram, its simpler version stays:', error);
      });
  };

  if (typeof Reflect.get(window, 'mermaid') === 'object') queueMicrotask(apply);
  else window.addEventListener('load', apply, { once: true });
}
