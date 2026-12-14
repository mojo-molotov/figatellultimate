import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { buildCss, bundleCss } from '../css-bundle.ts';

const dirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fig-css-bundle-'));

  dirs.push(dir);

  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('css-bundle', () => {
  it('bundles layered @import partials, lowers CSS nesting, and preserves @layer order @allure.label.severity:critical', () => {
    const dir = tempDir();

    writeFileSync(
      join(dir, 'part.css'),
      `:root:where(:not([data-site-theme]), [data-site-theme='scandola']) {
  --scandola-gutter: 2rem;

  & [data-slot='site-footer'] {
    padding: var(--scandola-gutter);
  }
}
`,
    );
    writeFileSync(
      join(dir, 'entry.css'),
      `@layer fig.ui, fig.effects, fig.base, fig.layout, fig.palette;
@import './part.css' layer(fig.layout);
`,
    );

    const output = bundleCss(join(dir, 'entry.css'));

    expect(output).toContain('@layer fig.ui, fig.effects, fig.base;');
    expect(output).toContain('@layer fig.layout {');
    expect(output).toContain('@layer fig.palette;');
    expect(output).toContain(
      ':root:where(:not([data-site-theme]), [data-site-theme="scandola"]) [data-slot="site-footer"]',
    );
  });

  it('minifies bundled outputs and copies verbatim bridge stylesheets via buildCss @allure.label.severity:critical', () => {
    const dir = tempDir();
    const bridge = '@theme inline {\n  --color-accent: var(--fig-accent);\n}\n';

    writeFileSync(join(dir, 'entry.css'), '@layer fig.ui { :root { --fig-bg: #ffffff; } }\n');
    writeFileSync(join(dir, 'tailwind.css'), bridge);

    buildCss(['entry.css:dist/entry.css', 'copy:tailwind.css:dist/tailwind.css'], dir);

    expect(readFileSync(join(dir, 'dist/entry.css'), 'utf8')).toBe('@layer fig.ui{:root{--fig-bg:#fff}}');
    expect(readFileSync(join(dir, 'dist/tailwind.css'), 'utf8')).toBe(bridge);
  });

  it('rejects empty or malformed specs @allure.label.severity:critical', () => {
    expect(() => {
      buildCss([]);
    }).toThrow(/Expected at least one/);
    expect(() => {
      buildCss(['missing-output']);
    }).toThrow(/Invalid CSS spec/);
    expect(() => {
      buildCss(['copy:missing-output']);
    }).toThrow(/Invalid copy CSS spec/);
  });
});
