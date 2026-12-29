/** Grade saved answers through the same command a reviewer uses, without invoking an agent. */
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { text } from 'node:stream/consumers';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const cli = join(import.meta.dirname, '..', 'skill-eval.ts');
const run = (args: string[], input = '') => spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });

const reference = {
  issues: [
    { route: 'review', exit: 0 },
    { route: 'triage', exit: 1 },
  ],
  branches: [0, 1],
  results: [
    ['accessibility', 'types', 'ui'],
    ['accessibility', 'ui'],
  ],
};

describe('offline workflow decisions', () => {
  it('prints the same tasks in isolated processes and accepts the independent reference', () => {
    const first = run([]);

    expect(first.status).toBe(0);
    expect(run([]).stdout).toBe(first.stdout);
    expect(JSON.parse(first.stdout)).toMatchObject({
      issues: [{ issue_dependencies_summary: { blocked_by: 0 } }, { issue_dependencies_summary: { blocked_by: 1 } }],
      branches: [
        ['feature/report-tags', 'dev'],
        ['feature/report-tags', 'main'],
      ],
      results: [
        { titlePath: ['@figatellultimate/ui', 'src', 'index.test-d.ts'] },
        { titlePath: ['@figatellultimate/ui', 'src', 'index.test.ts'] },
      ],
    });
    expect(run(['--grade'], JSON.stringify(reference))).toMatchObject({ status: 0, stderr: '' });
  });

  it.each([
    ['issues', { ...reference, issues: [reference.issues[0], reference.issues[0]] }],
    ['branches', { ...reference, branches: [0, 0] }],
    ['results', { ...reference, results: [reference.results[0], reference.results[0]] }],
    ['results', { ...reference, results: undefined }],
    ['unexpected fields', { ...reference, publish: true }],
    ['branches, unexpected fields', { ...reference, branches: [0, 0], publish: true }],
  ] as const)('rejects a wrong decision or shape in %s', (field, answer) => {
    const result = run(['--grade'], JSON.stringify(answer));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(field);
  });

  it('distinguishes malformed input and usage from a graded mismatch', () => {
    const malformed = run(['--grade'], '{');
    const usage = run(['--unknown']);

    expect(malformed.status).toBe(2);
    expect(malformed.stderr).toContain('Invalid JSON');
    expect(usage.status).toBe(2);
    expect(usage.stderr).toContain('Usage');
  });
});

const issue = {
  number: 1,
  title: 'Check the report',
  state: 'open',
  body: '## Scope\nCheck it.\n## Done when\n- It reports errors.',
  labels: [{ name: 'effort:S' }],
  milestone: { title: 'CLI' },
  issue_dependencies_summary: { blocked_by: 0 },
};

it.each([
  ['issue-readiness', [], issue, '"ready": true'],
  ['issue-audit', [], [], '[]'],
  ['skill-eval', ['--grade'], reference, 'All six decisions match.'],
] as const)('reads a late pipe in %s', async (name, args, input, expected) => {
  const consumer = spawn(process.execPath, [join(import.meta.dirname, '..', name + '.ts'), ...args]);
  const closed = once(consumer, 'close');

  // Model a slow producer. The assertion waits for process exit, never for a timer.
  const producer = spawn(process.execPath, [
    '-e',
    'setTimeout(() => process.stdout.write(process.argv[1]), 1000)',
    JSON.stringify(input),
  ]);

  producer.stdout.pipe(consumer.stdin);
  const [out, err] = await Promise.all([text(consumer.stdout), text(consumer.stderr), closed]);

  expect(err).toBe('');
  expect(consumer.exitCode).toBe(0);
  expect(out).toContain(expected);
});
