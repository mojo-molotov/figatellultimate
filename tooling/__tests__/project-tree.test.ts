import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';

import { renderProjectTree } from '../project-tree.ts';

const root = mkdtempSync(join(tmpdir(), 'project-tree-'));

describe('renderProjectTree', () => {
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('renders every nested file as a tree, with directories first and caches excluded @allure.label.severity:trivial', () => {
    mkdirSync(join(root, 'app', '[locale]'), { recursive: true });
    mkdirSync(join(root, 'content', 'posts'), { recursive: true });
    mkdirSync(join(root, 'node_modules', 'package'), { recursive: true });
    mkdirSync(join(root, '.next', 'server'), { recursive: true });
    mkdirSync(join(root, '.figatellultimate', 'pages'), { recursive: true });
    mkdirSync(join(root, '.content-collections', 'cache'), { recursive: true });
    mkdirSync(join(root, '.git', 'objects'), { recursive: true });
    mkdirSync(join(root, 'scaffolding-report'), { recursive: true });
    writeFileSync(join(root, 'app', '[locale]', 'page.tsx'), 'page');
    writeFileSync(join(root, 'content', 'posts', 'first.mdx'), 'first');
    writeFileSync(join(root, 'package.json'), '{}');
    writeFileSync(join(root, 'tsconfig.json'), '{}');
    writeFileSync(join(root, 'node_modules', 'package', 'index.js'), 'ignored');
    writeFileSync(join(root, '.next', 'server', 'app.js'), 'ignored');
    writeFileSync(join(root, '.figatellultimate', 'pages', 'index.js'), 'ignored');
    writeFileSync(join(root, '.content-collections', 'cache', 'index.js'), 'ignored');
    writeFileSync(join(root, '.git', 'objects', 'object'), 'ignored');
    writeFileSync(join(root, 'scaffolding-report', 'report.md'), 'ignored');

    expect(renderProjectTree(root)).toBe(
      `${basename(root)}\n` +
        '├── app\n' +
        '│   └── [locale]\n' +
        '│       └── page.tsx\n' +
        '├── content\n' +
        '│   └── posts\n' +
        '│       └── first.mdx\n' +
        '├── package.json\n' +
        '└── tsconfig.json',
    );
  });
});
