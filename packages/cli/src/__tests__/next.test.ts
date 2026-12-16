import { describe, expect, it, vi } from 'vitest';

import { withFigatellultimateNext, type NextPluginRun } from '../next.js';

const config = { trailingSlash: true, transpilePackages: ['of-the-app'] };
// What Next gets: the app's config, the Next adapter compiled with the app.
const compiled = { trailingSlash: true, transpilePackages: ['of-the-app', '@figatellultimate/next16'] };
const DEV = 'phase-development-server';
const BUILD = 'phase-production-build';

/** The CLI as the plugin runs it: the commands it got, and a hand on the watch's runs and its end. */
function fakeCli(buildCode = 0) {
  let notify: ((ok: boolean) => void) | undefined;
  let stopWatch: ((code: number) => void) | undefined;

  const run = vi.fn<NextPluginRun>((argv, onRun) => {
    if (argv[0] === 'build') return Promise.resolve(buildCode);

    notify = onRun;

    return new Promise<number>((resolve) => {
      stopWatch = resolve;
    });
  });

  return {
    run,
    built: (ok: boolean) => notify?.(ok),
    stop: (code: number) => stopWatch?.(code),
  };
}

/** Whether a promise has settled after the pending callbacks ran. */
async function settled(promise: Promise<unknown>): Promise<boolean> {
  let done = false;

  void promise.then(
    () => (done = true),
    () => (done = true),
  );
  await new Promise((resolve) => setImmediate(resolve));

  return done;
}

describe('withFigatellultimateNext', () => {
  it('leaves the other phases alone: the config as given, nothing run', async () => {
    const cli = fakeCli();

    expect(await withFigatellultimateNext(config, { run: cli.run, env: {} })('phase-production-server')).toBe(config);
    expect(cli.run).not.toHaveBeenCalled();
  });

  it('next dev: starts the watch, and returns the config once a run has built the content', async () => {
    const cli = fakeCli();
    const loading = withFigatellultimateNext(config, { config: 'site.config.ts', run: cli.run, env: {} })(DEV);

    expect(cli.run).toHaveBeenCalledWith(['watch', '--config', 'site.config.ts'], expect.any(Function), {
      trailingSlash: true,
      partialPrefetching: false,
    });

    cli.built(false);

    // A run with errors: Next waits, the generated modules not written.
    expect(await settled(loading)).toBe(false);

    cli.built(true);

    expect(await loading).toEqual(compiled);
  });

  it('next dev: fails with what to do when the watch stops before building the content', async () => {
    const cli = fakeCli();
    const loading = withFigatellultimateNext(config, { run: cli.run, env: {} })(DEV);

    cli.stop(2);

    await expect(loading).rejects.toThrow(/watch stopped \(exit code 2\).*output above/);
  });

  it('next build: builds the content once, then returns the config', async () => {
    const cli = fakeCli();

    expect(await withFigatellultimateNext(config, { run: cli.run, env: {} })(BUILD)).toEqual(compiled);
    expect(cli.run).toHaveBeenCalledWith(['build'], expect.any(Function), {
      trailingSlash: true,
      partialPrefetching: false,
    });
  });

  it.each([
    [{ cacheComponents: true, partialPrefetching: true }, true],
    [{ cacheComponents: true }, false],
    [{ partialPrefetching: true }, false],
  ])('next build: tells partial prefetching from Cache Components alone, %o', async (options, expected) => {
    const cli = fakeCli();

    await withFigatellultimateNext(options, { run: cli.run, env: {} })(BUILD);

    expect(cli.run).toHaveBeenCalledWith(['build'], expect.any(Function), {
      trailingSlash: false,
      partialPrefetching: expected,
    });
  });

  it('next build: fails when the content has errors, so that Next builds nothing', async () => {
    const cli = fakeCli(1);

    await expect(withFigatellultimateNext(config, { run: cli.run, env: {} })(BUILD)).rejects.toThrow(
      /figatellultimate build failed \(exit code 1\).*output above/,
    );
  });

  it.each([DEV, BUILD])(
    '%s: an evaluation arriving during the run waits for it, and one after a failure runs again @allure.label.severity:critical',
    async (phase) => {
      const ends: ((code: number) => void)[] = [];

      const run = vi.fn<NextPluginRun>(
        () =>
          new Promise((resolve) => {
            ends.push(resolve);
          }),
      );

      const env: Record<string, string | undefined> = {};
      const evaluate = () => withFigatellultimateNext(config, { run, env })(phase);
      const first = evaluate();
      const second = evaluate();
      const outcomes = Promise.allSettled([first, second]);

      expect(await settled(second)).toBe(false);

      ends[0]?.(1);

      expect((await outcomes).map(({ status }) => status)).toEqual(['rejected', 'rejected']);
      expect(run).toHaveBeenCalledTimes(1);

      const third = evaluate();

      expect(await settled(third)).toBe(false);
      expect(run).toHaveBeenCalledTimes(2);

      const last = expect(third).rejects.toThrow();

      ends[1]?.(1);
      await last;
    },
  );

  it('returns the config at once in a process started during the run, which inherits its mark', async () => {
    const cli = fakeCli();

    expect(
      await withFigatellultimateNext(config, { run: cli.run, env: { FIGATELLULTIMATE_NEXT: BUILD } })(BUILD),
    ).toEqual(compiled);
    expect(cli.run).not.toHaveBeenCalled();
  });

  it.each([DEV, BUILD])(
    '%s: runs once, however many times and processes Next evaluates its config in',
    async (phase) => {
      const cli = fakeCli();
      // One environment: the one Next's processes inherit.
      const env: Record<string, string | undefined> = {};
      const first = withFigatellultimateNext(config, { run: cli.run, env })(phase);

      cli.built(true);
      await first;

      expect(await withFigatellultimateNext(config, { run: cli.run, env })(phase)).toEqual(compiled);
      expect(cli.run).toHaveBeenCalledTimes(1);
    },
  );
});
