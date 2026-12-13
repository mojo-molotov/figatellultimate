import { describe, expect, it } from 'vitest';

import { acceptanceStatus, createAcceptanceSuite } from '../../examples/next/scripts/acceptance.ts';
import { createBrowseScenarios } from '../../examples/next/scripts/browse-scenarios.ts';

describe('Example app browser scenarios', () => {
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
});
