/**
 * The worker threads that compile a build's pages, when there are enough of them to pay for the threads.
 *
 *     a page asks (createMdxTransform) ──> in Content Collections' cache? ── yes ──> nothing to compile
 *                                                                         └─ no ──> pool.compile
 *     pool.compile ──> most pages asked so far were not in the cache, many are left ──> the pool takes the collection
 *                          the pages not asked yet, 16 at a time ──> a free worker (`mdx-worker.ts`) ──> their result
 *                  └─> otherwise, or once a worker failed ──> compiled here
 *
 * Content Collections asks for ten pages at a time or so, all on the main thread: one page per message would leave
 * the workers waiting for it. The pool reads the collection ahead instead, in the order its pages will be asked.
 *
 * Key design decisions:
 *     - Started late, on evidence: a build whose pages are cached has nothing to compile, and threads started for
 *       nothing made it twice as slow. The first pages tell (`ENOUGH_MISSES`, `MISS_RATIO`), never the files'
 *       modification times, which a checkout changes.
 *     - Measured, not assumed: under `WORTH_PAGES` pages left, starting the threads (each imports the user's config)
 *       costs what they bring. A thread a core by default, four at most: more of them wait for the main thread, which
 *       keeps the cache, the structure and the code generation, and hold 200 MB each. No core is set aside for the
 *       main thread: on two cores, two workers save a tenth of a large site's build, where one saves nothing. On three
 *       and four, the last worker gains or loses a twentieth depending on the pages: the plain rule stays.
 *     - One pool a build, its workers kept until the build ends: each one costs half a second to start.
 *     - A worker never decides a build's outcome. It gives a result or nothing, and a page without one is compiled on
 *       the main thread, which reports its errors: the output and the diagnostics are the same with or without
 *       workers.
 *     - The compiler runs in the worker from the user's own config: plugins are functions, which no message carries.
 *
 * Invariants, checked by `mdx-pool.test.ts`:
 *     - The same documents and diagnostics whatever the number of workers.
 *     - No worker for a small site, for cached pages, or when none is asked for.
 *     - A worker that cannot start or that stops leaves its pages to the main thread.
 */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';

/** A page as the compiler reads it: what its cache entry depends on, nothing else. */
export interface CompiledPage {
  readonly content: string;
  readonly _meta: unknown;
}

/** Compiles a page into a value JSON can hold, as Content Collections' cache stores it. */
export type PageCompiler = (page: CompiledPage) => Promise<unknown>;

/** A page of the collection being compiled, by its file. */
export interface PoolPage extends CompiledPage {
  readonly path: string;
}

/** What a build's pool is made from. */
export interface PoolOptions {
  /** How many workers the user asked for, 0 for none; left out, what the machine and the pages are worth. */
  readonly workers: number | undefined;
  /** The user's compiled Content Collections config, an absolute path. */
  readonly configModule: string;
}

/** What a worker is started with. */
export interface WorkerSetup {
  /** The user's compiled Content Collections config, an absolute path. */
  readonly configModule: string;
}

/** Pages for a worker, and which of the config's compilers they go through. */
export interface WorkerTask {
  readonly compiler: number;
  readonly pages: readonly PoolPage[];
}

/** A page's result: `undefined` when the worker could not compile it. */
export type WorkerResult = readonly { readonly path: string; readonly value?: unknown }[];

/** One build's workers. */
export interface CompilePool {
  /** Counts a page asked, cached or not: how many of them were not is what starts the workers. */
  ask(collection: string, path: string): void;
  /**
   * Compiles a page the cache does not have.
   *
   * @param task - Its collection, its compiler, and the collection's pages in the order they will be asked.
   * @param here - Compiles it on the main thread.
   * @returns The result, a worker's or `here`'s.
   */
  compile(
    task: {
      readonly collection: string;
      readonly compiler: number;
      readonly page: PoolPage;
      readonly pages: () => Promise<Iterable<PoolPage>>;
    },
    here: () => Promise<unknown>,
  ): Promise<unknown>;
  /** Stops the workers. */
  dispose(): Promise<void>;
}

/** By default, the threads stop paying above this: the main thread is then what they wait for. */
const MOST_WORKERS = 4;
/** Pages to compile from which the threads pay for their start, by default. */
const WORTH_PAGES = 2000;
/** Pages compiled before anything is decided. */
const ENOUGH_MISSES = 20;
/** The part of the pages asked that the cache did not have, under which the pages ahead are likely cached. */
const MISS_RATIO = 0.5;
/** Pages sent to a worker at once. */
const BATCH = 16;

/** A worker a core, up to `MOST_WORKERS`; none on a single core, which the main thread needs. */
function defaultWorkers(): number {
  const cores = availableParallelism();

  return cores < 2 ? 0 : Math.min(cores, MOST_WORKERS);
}

interface Ahead {
  readonly compiler: number;
  readonly page: PoolPage;
  readonly settle: (value: unknown) => void;
}

const isResult = (value: unknown): value is WorkerResult =>
  Array.isArray(value) && value.every((item: unknown) => typeof item === 'object' && item !== null && 'path' in item);

/**
 * The workers of one build, none started yet.
 *
 * @param options - How many workers the user asked for, and the config they import.
 * @returns The pool, or `null` when no worker may ever start.
 *
 * @example
 * session.pool = createCompilePool({ workers: undefined, configModule });
 */
export function createCompilePool(options: PoolOptions): CompilePool | null {
  const size = options.workers ?? defaultWorkers();
  const worth = options.workers === undefined ? WORTH_PAGES : 1;

  if (size === 0) return null;

  const asked = new Set<string>();
  const taken = new Set<string>();
  /** The pages the pool answers for, by collection and path, with the source each one is compiled from. */
  const results = new Map<string, { readonly page: PoolPage; readonly value: Promise<unknown> }>();
  const ahead: Ahead[] = [];
  /** Each worker, and the pages it is compiling: none while it waits for more. */
  const workers = new Map<Worker, readonly Ahead[]>();
  let misses = 0;
  let disposed = false;

  const idOf = (collection: string, path: string): string => `${collection}\0${path}`;
  const mostlyMissing = (): boolean => misses >= ENOUGH_MISSES && misses / asked.size >= MISS_RATIO;

  /** Leaves every page still waiting to the main thread. */
  const release = (): void => {
    for (const { settle } of ahead.splice(0)) settle(undefined);
  };

  /** Gives a free worker its next pages, all for one compiler. */
  const feed = (worker: Worker): void => {
    // The pages ahead turned out to be cached: compiling them would be work nobody asks for.
    if (!mostlyMissing()) release();

    const compiler = ahead[0]?.compiler;
    const other = ahead.findIndex((one) => one.compiler !== compiler);
    const batch = ahead.splice(0, Math.min(BATCH, other === -1 ? BATCH : other));

    workers.set(worker, batch);

    if (compiler === undefined) return;

    const task: WorkerTask = { compiler, pages: batch.map(({ page }) => page) };

    worker.postMessage(task);
  };

  const settleBatch = (worker: Worker, result: unknown): void => {
    const values = new Map(isResult(result) ? result.map(({ path, value }) => [path, value]) : []);

    for (const { page, settle } of workers.get(worker) ?? []) settle(values.get(page.path));
  };

  const start = (): void => {
    const setup: WorkerSetup = { configModule: options.configModule };

    const worker = new Worker(new URL('./mdx-worker.js', import.meta.url), {
      workerData: setup,
      // A page that fails is compiled again on the main thread, which prints what its tools print: once is enough.
      stdout: true,
      stderr: true,
    });

    worker.on('message', (result: unknown) => {
      settleBatch(worker, result);
      feed(worker);
    });

    // `exit` follows `error`, and comes alone when a worker stops for another reason: it is the one to act on.
    worker.on('error', () => undefined);
    worker.on('exit', () => {
      settleBatch(worker, undefined);
      workers.delete(worker);

      if (workers.size === 0) release();
    });

    feed(worker);
  };

  const take = async (
    collection: string,
    compiler: number,
    pages: () => Promise<Iterable<PoolPage>>,
  ): Promise<void> => {
    taken.add(collection);

    const left = [...(await pages())].filter(({ path }) => !asked.has(idOf(collection, path)));

    if (disposed || (workers.size === 0 && left.length < worth)) return;

    for (const page of left) {
      const value = new Promise<unknown>((settle) => ahead.push({ compiler, page, settle }));

      results.set(idOf(collection, page.path), { page, value });
    }

    for (const [worker, batch] of workers) if (batch.length === 0) feed(worker);

    while (workers.size < size && ahead.length > 0) start();
  };

  return {
    ask(collection, path) {
      asked.add(idOf(collection, path));
    },

    async compile({ collection, compiler, page, pages }, here) {
      const id = idOf(collection, page.path);

      misses += 1;

      if (!taken.has(collection) && mostlyMissing()) await take(collection, compiler, pages);

      const found = results.get(id);

      results.delete(id);

      // The user's transform may have changed the page before compiling it: the one read ahead is then another page.
      const same =
        found?.page.content === page.content && JSON.stringify(found.page._meta) === JSON.stringify(page._meta);

      const value = same ? await found.value : undefined;

      return value === undefined ? here() : value;
    },

    async dispose() {
      disposed = true;
      release();
      await Promise.all([...workers.keys()].map((worker) => worker.terminate()));
    },
  };
}
