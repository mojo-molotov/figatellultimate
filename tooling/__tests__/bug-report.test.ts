import { describe, expect, it } from 'vitest';

import { formatBugReport, redactText } from '../bug-report.ts';

describe('tooling/bug-report', () => {
  it('redacts home paths and token patterns', () => {
    const input = 'path=/Users/alice/repo tok=ghp_12345678901234567890123456 npm=npm_12345678901234567890123456';

    expect(redactText(input, '/Users/alice')).toBe('path=<HOME>/repo tok=<REDACTED_TOKEN> npm=<REDACTED_TOKEN>');
  });

  it('formats environment and workspace packages as Markdown', () => {
    const md = formatBugReport(
      {
        os: 'darwin 25.0 (arm64)',
        node: 'v26.0.0',
        pnpm: '12.18.0',
        gitBranch: 'dev',
        gitCommit: 'abc1234',
        packages: [{ name: '@figatellultimate/core', version: '0.0.0' }],
      },
      '/Users/alice',
    );

    expect(md).toContain('## Environment');
    expect(md).toContain('`v26.0.0`');
    expect(md).toContain('`dev` @ `abc1234`');
    expect(md).toContain('`@figatellultimate/core`: `0.0.0`');
  });
});
