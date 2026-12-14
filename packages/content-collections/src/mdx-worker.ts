/**
 * A worker thread of `mdx-pool.ts`: it imports the user's compiled Content Collections config, whose
 * `createMdxTransform` calls register their compilers, then compiles the pages it receives.
 *
 * A page that fails gives no value: the main thread compiles it again and reports why. A config that fails to load
 * stops the worker, its pages left to the main thread as well (`mdx-pool.test.ts`).
 */
import { pathToFileURL } from 'node:url';
import { parentPort, workerData } from 'node:worker_threads';

import type { WorkerResult, WorkerSetup, WorkerTask } from './mdx-pool.js';
import { channel } from './session.js';

// Both ends are this package, built together: the messages have the shape their types say.
// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- `workerData` is typed `any` by Node.
const { configModule } = workerData as WorkerSetup;

await import(pathToFileURL(configModule).href);

const { compilers } = channel();

parentPort?.on('message', ({ compiler, pages }: WorkerTask) => {
  const compile = compilers[compiler];

  const compiled = pages.map(async (page) => {
    try {
      return { path: page.path, value: await compile?.({ content: page.content, _meta: page._meta }) };
    } catch {
      return { path: page.path };
    }
  });

  void Promise.all(compiled).then((result: WorkerResult) => parentPort?.postMessage(result));
});
