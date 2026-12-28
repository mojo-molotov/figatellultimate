import { describe, expect, it } from 'vitest';

import { acceptanceStatus, createAcceptanceSuite } from '../../examples/next/scripts/acceptance.ts';
import { checkAnchorPosition } from '../../examples/next/scripts/browse-anchor.ts';
import { createBrowseScenarios } from '../../examples/next/scripts/browse-scenarios.ts';

describe('Example app browser scenarios', () => {
  it('reports the observed anchor position independently of the destination', () => {
    const suite = createAcceptanceSuite();
    const url = 'https://example.test/guide#install';

    suite.group('Navigation', 'In-page anchors');
    checkAnchorPosition(suite.check, url, '#install', 0);
    checkAnchorPosition(suite.check, url, '#install', 120);
    checkAnchorPosition(suite.check, url, '#other', 120);

    expect(suite.results().criteria[0]).toMatchObject({
      checks: 6,
      problems: [
        'https://example.test/guide#install expected scrollY > 0, received 0',
        'A table-of-contents link did not reach its anchor',
      ],
    });
  });

  it('cleans up a failed scenario and reports the next scenario independently', async () => {
    const suite = createAcceptanceSuite();
    const { scenario, run } = createBrowseScenarios(suite, 'http://localhost:3198');
    let closed = false;

    const context = {
      close: () => {
        closed = true;

        return Promise.resolve();
      },
    };

    scenario('Navigation', 'First', () => {
      throw new Error('locator timed out');
    });
    scenario('Navigation', 'Second', () => {
      suite.check(closed, 'the first scenario leaked its context');
    });

    await run(() =>
      Promise.resolve({
        contexts: () => (closed ? [] : [context]),
        isConnected: () => true,
        newContext: () => Promise.reject(new Error('unexpected context creation')),
        newPage: () => Promise.reject(new Error('unexpected page creation')),
      }),
    );

    expect(suite.results().criteria.map((criterion) => [criterion.criterion, acceptanceStatus(criterion)])).toEqual([
      ['First', 'Failed'],
      ['Second', 'Passed'],
    ]);
    expect(suite.results().criteria[0]?.problems[0]).toContain('locator timed out');
  });

  it('reports every scenario as blocked when startup fails', async () => {
    const suite = createAcceptanceSuite();
    const { scenario, run } = createBrowseScenarios(suite, 'http://localhost:3198');

    scenario('Navigation', 'First', () => {
      suite.check(false, 'ran without a browser');
    });
    scenario('Accessibility', 'Second', () => {
      suite.check(false, 'ran without a browser');
    });

    await run(() => Promise.reject(new Error('server startup failed')));

    expect(suite.results().criteria.map((criterion) => [criterion.criterion, acceptanceStatus(criterion)])).toEqual([
      ['Suite prerequisites', 'Failed'],
      ['First', 'Blocked'],
      ['Second', 'Blocked'],
    ]);
  });

  it('fails Setup and blocks remaining scenarios when the browser or Next.js process stops', async () => {
    const suite = createAcceptanceSuite();
    const { scenario, run } = createBrowseScenarios(suite, 'http://localhost:3198');
    let alive = true;

    scenario('Navigation', 'Shared title', () => {
      suite.check(true, 'first ran');
      alive = false;
    });
    scenario('Accessibility', 'Shared title', () => {
      suite.check(false, 'ran after the process stopped');
    });
    scenario('Search', 'Third', () => {
      suite.check(false, 'ran after the process stopped');
    });

    await run(
      () =>
        Promise.resolve({
          contexts: () => [],
          isConnected: () => true,
          newContext: () => Promise.reject(new Error('unexpected context creation')),
          newPage: () => Promise.reject(new Error('unexpected page creation')),
        }),
      { isAlive: () => alive },
    );

    expect(
      suite.results().criteria.map((criterion) => [criterion.area, criterion.criterion, acceptanceStatus(criterion)]),
    ).toEqual([
      ['Navigation', 'Shared title', 'Passed'],
      ['Setup', 'Browser or Next.js process', 'Failed'],
      ['Accessibility', 'Shared title', 'Blocked'],
      ['Search', 'Third', 'Blocked'],
    ]);
  });

  it('rejects duplicate scenario names and reports only the error message', async () => {
    const suite = createAcceptanceSuite();
    const { scenario, run } = createBrowseScenarios(suite, 'http://localhost:3198');

    scenario('Navigation', 'Repeated', () => {
      throw new Error('one line only');
    });

    expect(() => {
      scenario('Navigation', 'Repeated', () => undefined);
    }).toThrow('Duplicate browser scenario');

    await run(() =>
      Promise.resolve({
        contexts: () => [],
        isConnected: () => true,
        newContext: () => Promise.reject(new Error('unexpected context creation')),
        newPage: () => Promise.reject(new Error('unexpected page creation')),
      }),
    );

    expect(suite.results().criteria[0]?.problems[0]).toBe('one line only');
  });

  it('preserves earlier failures when a scenario is blocked', () => {
    const suite = createAcceptanceSuite();
    const { block } = suite;

    suite.group('Navigation', 'First');
    suite.check(false, 'a real failure');
    block('Navigation', 'First', 'blocked afterwards');

    expect(suite.results().criteria[0]?.problems).toEqual(['a real failure']);
    expect(suite.results().criteria.map(acceptanceStatus)).toEqual(['Blocked']);
  });
});
