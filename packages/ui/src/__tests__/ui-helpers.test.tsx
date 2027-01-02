// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  appearanceLabelsFrom,
  Archive,
  CalloutAside,
  calloutLabelsFrom,
  createMdxComponents,
  entryCardLabelsFrom,
  isBrightness,
  layoutPreviewsOf,
  LinkProvider,
  StructuredDataScript,
  useMedia,
  useSitePalette,
  useSiteTheme,
} from '../index.js';
import { lazyStylesheetsOf } from '../scripts.js';

describe('lazyStylesheetsOf and isBrightness', () => {
  it('lists every non-default layout and palette stylesheet name, skipping palettes with explicit URLs', () => {
    expect(
      lazyStylesheetsOf({ layouts: ['maquis', 'scandola'], palettes: ['maquis', 'calanque', 'scandola'] }),
    ).toEqual(['scandola', 'palette-calanque', 'palette-scandola']);
    const customSheets: Readonly<Record<string, string>> = { bavella: '/palettes/bavella.css', empty: '' };

    expect(
      lazyStylesheetsOf<string, string>({
        layouts: ['maquis', 'scandola'],
        palettes: ['maquis', 'calanque', 'bavella', 'empty', 'toString'],
        paletteStylesheets: customSheets,
      }),
    ).toEqual(['scandola', 'palette-calanque', 'palette-empty', 'palette-toString']);
    expect(lazyStylesheetsOf({ layouts: ['maquis'], palettes: ['maquis'] })).toEqual([]);
  });

  it('narrows brightness strings', () => {
    expect(isBrightness('system')).toBe(true);
    expect(isBrightness('light')).toBe(true);
    expect(isBrightness('dark')).toBe(true);
    expect(isBrightness('auto')).toBe(false);
    expect(isBrightness(undefined)).toBe(false);
  });
});

describe('layoutPreviewsOf', () => {
  it('renders SVG wireframes from declarative specs', () => {
    const previews = layoutPreviewsOf({
      maquis: { viewBox: '0 0 160 100', rects: [{ x: 8, y: 8, width: 144, height: 10, rx: 2, opacity: 0.55 }] },
    });

    const { container } = render(<div>{previews['maquis']}</div>);
    const svg = container.querySelector('svg');
    const rect = container.querySelector('rect');

    expect(svg?.getAttribute('viewBox')).toBe('0 0 160 100');
    expect(rect?.getAttribute('width')).toBe('144');
    expect(rect?.getAttribute('opacity')).toBe('0.55');
  });
});

describe('useSiteTheme, useSitePalette and useMedia', () => {
  it('tracks data-site-theme and data-site-palette mutations on documentElement', async () => {
    document.documentElement.removeAttribute('data-site-theme');
    document.documentElement.removeAttribute('data-site-palette');

    function Probe() {
      const theme = useSiteTheme('maquis');
      const palette = useSitePalette('maquis');
      const wide = useMedia('(min-width: 64rem)');

      return <output data-testid="probe">{`${theme ?? ''}|${palette ?? ''}|${String(wide)}`}</output>;
    }

    const { unmount } = render(<Probe />);

    expect(screen.getByTestId('probe').textContent).toBe('maquis|maquis|true');

    await act(async () => {
      document.documentElement.dataset['siteTheme'] = 'scandola';
      document.documentElement.dataset['sitePalette'] = 'calanque';
      await Promise.resolve();
    });

    expect(screen.getByTestId('probe').textContent).toBe('scandola|calanque|true');
    unmount();
    document.documentElement.removeAttribute('data-site-theme');
    document.documentElement.removeAttribute('data-site-palette');
  });
});

describe('CalloutAside, createMdxComponents, StructuredDataScript and Archive', () => {
  it('dispatches aside[data-callout] to Callout and leaves plain aside untouched', () => {
    const { container } = render(
      <>
        <CalloutAside data-callout="tip" data-callout-fold="closed" data-callout-title="Hint" labels={{ tip: 'Tip' }}>
          Body
        </CalloutAside>
        <CalloutAside labels={{ tip: 'Tip' }}>Plain</CalloutAside>
      </>,
    );

    expect(container.querySelector('details[data-slot="callout"][data-kind="tip"]')?.textContent).toContain('Hint');
    expect(container.querySelector('aside')?.textContent).toBe('Plain');
  });

  it('builds standard MDX slot components with LinkProvider, ScrollRegion, codeGroup and calloutLabels', () => {
    const mdx = createMdxComponents({
      calloutLabels: { note: 'Note' },
      codeGroup: ({ children, group, label, remembered }) => (
        <section data-testid="group" aria-label={`${group} ${label ?? '-'} ${String(remembered)}`}>
          {children}
        </section>
      ),
    });

    const CustomLink = ({ href, ...rest }: { readonly href: string }) => <a data-custom="1" href={href} {...rest} />;

    const { container } = render(
      <LinkProvider component={CustomLink}>
        {mdx.h2({ children: 'Heading' })}
        {mdx.a({ href: '/docs', children: 'Internal' })}
        {mdx.a({ href: 'https://example.com', children: 'External' })}
        {mdx.table({
          children: (
            <tbody>
              <tr>
                <td>Cell</td>
              </tr>
            </tbody>
          ),
        })}
        {mdx.div({ 'data-code-group': 'routes', 'data-code-group-label': 'Routes', children: 'Tabs' })}
        {mdx.div({ children: 'Plain' })}
      </LinkProvider>,
    );

    expect(container.querySelector('h2[data-slot="mdx-h2"]')?.textContent).toBe('Heading');
    expect(container.querySelector('a[data-custom="1"][data-slot="mdx-a"]')?.getAttribute('href')).toBe('/docs');
    expect(container.querySelector('a:not([data-custom])[data-slot="mdx-a"]')?.getAttribute('href')).toBe(
      'https://example.com',
    );
    expect(container.querySelector('[data-slot="mdx-table"] table')).toBeTruthy();
    expect(screen.getByTestId('group').textContent).toBe('Tabs');
    expect(screen.getByTestId('group').getAttribute('aria-label')).toBe('routes Routes false');
  });

  it('does not wrap a heading’s existing link in another link', () => {
    const mdx = createMdxComponents({ headingLinks: [2] });
    const Heading = mdx.h2;
    const ContentLink = mdx.a;

    const { container } = render(
      <Heading id="guide">
        Voir <ContentLink href="/guide">le guide</ContentLink>
      </Heading>,
    );

    expect(container.querySelectorAll('a')).toHaveLength(1);
    expect(container.querySelector('h2 > a')?.getAttribute('href')).toBe('/guide');
  });

  it.each([
    ['no level listed', undefined, { id: 'setup' }, null],
    ['its level listed', [2, 3] as const, { id: 'setup' }, '#setup'],
    ['another level listed', [3] as const, { id: 'setup' }, null],
    ['its level listed but no id', [2] as const, {}, null],
    ['visually hidden heading (sr-only)', [2] as const, { id: 'footnote-label', className: 'sr-only' }, null],
    [
      'visually hidden heading with extra classes',
      [2] as const,
      { id: 'footnote-label', className: 'heading sr-only' },
      null,
    ],
    [
      'heading whose class only contains sr-only as a substring',
      [2] as const,
      { id: 'setup', className: 'not-sr-only' },
      '#setup',
    ],
  ])('links a heading to itself only at a listed level, with a visible id: %s', (_, headingLinks, props, href) => {
    const mdx = createMdxComponents(headingLinks === undefined ? {} : { headingLinks });
    const { container } = render(mdx.h2({ ...props, children: 'Setup' }));

    expect(container.querySelector('h2[data-slot="mdx-h2"]')?.textContent).toBe('Setup');
    expect(container.querySelector('h2 > a[data-slot="mdx-a"]')?.getAttribute('href') ?? null).toBe(href);
  });

  it('renders StructuredDataScript and Archive', () => {
    const { container } = render(
      <>
        <StructuredDataScript data={{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Test' }} />
        <Archive
          locale="en"
          years={[{ year: 2026, entries: [{ url: '/blog/hello', title: 'Hello', date: '2026-05-10' }] }]}
        />
      </>,
    );

    const script = container.querySelector('script[type="application/ld+json"]');

    expect(script?.textContent).toContain('"@type":"WebPage"');
    expect(container.querySelector('[data-slot="archive"][data-pagefind-ignore="all"]')).toBeTruthy();
    expect(container.querySelector('a[data-slot="archive-link"]')?.getAttribute('href')).toBe('/blog/hello');
  });

  it('builds appearance, callout and entry card labels from conventional ui.* keys', () => {
    const t = (key: string): string => `msg:${key}`;
    const appearance = appearanceLabelsFrom(t);
    const callouts = calloutLabelsFrom(t);
    const card = entryCardLabelsFrom(t);

    expect(appearance.trigger).toBe('msg:ui.appearance.trigger');
    expect(appearance.brightness).toBe('msg:ui.appearance.brightness');
    expect(appearance.dark).toBe('msg:ui.appearance.dark');
    expect(appearance.layouts).toBe('msg:ui.appearance.layouts');
    expect(appearance.colors).toBe('msg:ui.appearance.colors');
    expect(callouts.tip).toBe('msg:ui.callout.tip');
    expect(callouts.caution).toBe('msg:ui.callout.caution');
    expect(card).toEqual({
      tags: 'msg:ui.card.tags',
      authors: 'msg:ui.card.authors',
      more: 'msg:ui.card.more',
    });
  });
});
