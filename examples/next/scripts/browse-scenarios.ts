/**
 * Runs Example app criteria in registration order over one browser. Scenario pages retain their own Playwright
 * contexts, and any contexts left open after a scenario are closed before the next starts.
 *
 * Invariants, checked by `example-browse.test.ts`:
 *     - A scenario error does not prevent later scenarios from running with clean browser contexts.
 *     - A startup error is reported once and blocks every registered scenario.
 */
import type { Browser, BrowserContext, Page } from 'playwright';

import type { AcceptanceSuite } from './acceptance.ts';

type ScenarioBrowser = Pick<Browser, 'newPage' | 'newContext' | 'isConnected'> & {
  readonly contexts: () => readonly Pick<BrowserContext, 'close'>[];
};
type OpenPage = (url: string) => Promise<Page>;
type Scenario = (browser: ScenarioBrowser, open: OpenPage) => void | Promise<void>;

/** Adds a named acceptance scenario in execution order. */
export type RegisterBrowseScenario = (area: string, criterion: string, run: Scenario) => void;

const describeError = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/**
 * Registers the criteria before starting shared resources and runs each criterion within a cleanup scope.
 *
 * @param suite - The acceptance recorder.
 * @param base - The origin of the running example.
 * @returns Scenario registration and execution.
 */
export function createBrowseScenarios(
  suite: AcceptanceSuite,
  base: string,
): {
  readonly scenario: RegisterBrowseScenario;
  readonly run: (
    start: () => Promise<ScenarioBrowser>,
    options?: { readonly isAlive?: () => boolean },
  ) => Promise<void>;
} {
  const scenarios: { area: string; criterion: string; run: Scenario }[] = [];

  return {
    scenario(area, criterion, run) {
      if (scenarios.some((registered) => registered.area === area && registered.criterion === criterion))
        throw new Error(`Duplicate browser scenario: ${area} / ${criterion}`);

      scenarios.push({ area, criterion, run });
    },
    async run(start, options) {
      let browser: ScenarioBrowser;

      try {
        browser = await start();
      } catch (error) {
        suite.group('Setup', 'Suite prerequisites');
        suite.check(false, describeError(error));

        for (const { area, criterion } of scenarios) suite.block(area, criterion, 'Suite prerequisites failed');

        return;
      }

      const open = async (url: string): Promise<Page> => {
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

        await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });

        return page;
      };

      for (const [index, { area, criterion, run }] of scenarios.entries()) {
        if (!browser.isConnected() || options?.isAlive?.() === false) {
          suite.group('Setup', 'Browser or Next.js process');
          suite.check(false, 'Browser or Next.js process stopped');

          for (const pending of scenarios.slice(index))
            suite.block(pending.area, pending.criterion, 'Browser or Next.js process stopped');

          return;
        }

        suite.group(area, criterion);

        try {
          await run(browser, open);
        } catch (error) {
          suite.check(false, describeError(error));
        }

        const closed = await Promise.allSettled(browser.contexts().map((context) => context.close()));

        for (const result of closed)
          if (result.status === 'rejected')
            suite.check(false, `Browser context cleanup: ${describeError(result.reason)}`);
      }
    },
  };
}
