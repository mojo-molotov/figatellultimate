/**
 * The worker thread of `usage-ahead.ts`: it scans the app it is started with, gives the result, then stops. A scan that
 * throws gives none: the build makes it again on the main thread, which reports why.
 */
import { parentPort, workerData } from 'node:worker_threads';

import { scanToKeep } from './usage-cache.js';
import type { KeyUsageInput } from './usage.js';

// Both ends are this package, built together: the messages have the shape their types say.
// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- `workerData` is typed `any` by Node.
const input = workerData as KeyUsageInput;

parentPort?.postMessage(scanToKeep(input));
