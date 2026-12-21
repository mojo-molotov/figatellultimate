import { describe, expect, it } from 'vitest';

import { formatMarkdownImportPlan, planMarkdownImport } from '../markdown-import.ts';

describe('planMarkdownImport', () => {
  it('remaps frontmatter fields, rewrites relative assets, and flags missing assets', () => {
    const plan = planMarkdownImport(
      [
        {
          sourcePath: 'posts/launch.md',
          content: [
            '---',
            'title: Launch',
            'description: Hello world',
            'cover: ./hero.png',
            '---',
            '',
            '# Launch',
            '',
            '![Hero](./hero.png)',
            '![Missing](../images/missing.webp)',
            '![Remote](https://example.com/ok.png)',
          ].join('\n'),
        },
      ],
      {
        targetDirectory: 'content/blog',
        publicPrefix: '/covers',
        fieldMap: { description: 'metadescription', cover: 'featuredPictureUrl' },
        availableAssets: ['posts/hero.png'],
      },
    );

    expect(plan.ok).toBe(false);
    expect(plan.createdCount).toBe(1);
    expect(plan.missingAssetCount).toBe(1);

    const action = plan.actions[0];

    expect(action?.destinationPath).toBe('content/blog/posts/launch.md');
    expect(action?.mappedFields).toEqual(['cover->featuredPictureUrl', 'description->metadescription']);
    expect(action?.rewrittenContent).toContain('metadescription: Hello world');
    expect(action?.rewrittenContent).toContain('featuredPictureUrl: ./hero.png');
    expect(action?.rewrittenContent).toContain('![Hero](/covers/hero.png)');
    expect(action?.rewrittenContent).toContain('![Missing](/covers/missing.webp)');
    expect(action?.rewrittenContent).toContain('![Remote](https://example.com/ok.png)');
    expect(action?.missingAssets).toEqual(['images/missing.webp']);
    expect(formatMarkdownImportPlan(plan)).toContain('missing asset: images/missing.webp');
  });

  it('reports conflicts instead of overwriting existing files unless overwrite is enabled', () => {
    const sources = [{ sourcePath: 'a.md', content: '# A\n' }];

    const dry = planMarkdownImport(sources, {
      targetDirectory: 'content/pages',
      existingPaths: ['content/pages/a.md'],
    });

    expect(dry.ok).toBe(false);
    expect(dry.conflictCount).toBe(1);
    expect(dry.actions[0]?.status).toBe('conflict');

    const forced = planMarkdownImport(sources, {
      targetDirectory: 'content/pages',
      existingPaths: ['content/pages/a.md'],
      overwrite: true,
    });

    expect(forced.ok).toBe(true);
    expect(forced.conflictCount).toBe(0);
    expect(forced.actions[0]?.status).toBe('overwrite');
  });
});
