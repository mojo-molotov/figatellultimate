/**
 * Waits for the artifact that deploy-pages will list in the current workflow run. The artifact service can
 * briefly return an empty list after upload reports success. The poll backs off to five seconds between reads
 * and gives the artifact 45 seconds to appear. The workflow step independently bounds a stalled network call.
 *
 * Invariants, checked by `wait-pages-artifact.test.ts`:
 *     - Only the uploaded artifact with the expected name and ID allows deployment.
 *     - An empty listing is retried up to the deadline and an API error is propagated.
 */
import { setTimeout as sleep } from 'node:timers/promises';

interface Artifact {
  readonly id: number;
  readonly name: string;
}

interface PollTiming {
  readonly now: () => number;
  readonly wait: (milliseconds: number) => Promise<void>;
}

/**
 * Polls the artifact service for the exact archive returned by the upload step.
 *
 * @param id - The artifact ID from upload-pages-artifact.
 * @param list - Lists artifacts visible in the current job.
 * @param timing - Monotonic clock and delay, injectable for tests.
 * @returns Resolves when the uploaded archive is visible.
 * @throws If the upload ID is invalid, GitHub lists the wrong archive or more than one, the archive does not
 *   appear before the deadline, or the listing fails.
 */
export async function waitForPagesArtifact(
  id: string,
  list: () => Promise<readonly Artifact[]>,
  timing: PollTiming = { now: () => performance.now(), wait: (milliseconds) => sleep(milliseconds) },
): Promise<void> {
  if (!/^[1-9]\d*$/.test(id)) throw new Error('The Pages upload did not return a valid artifact ID.');

  const deadline = timing.now() + 45_000;
  let delay = 1000;

  while (timing.now() < deadline) {
    const pages = (await list()).filter(({ name }) => name === 'github-pages');

    if (pages.length > 1) throw new Error('GitHub listed more than one github-pages artifact in the current run.');

    const found = pages[0];

    if (found !== undefined) {
      if (String(found.id) !== id) {
        throw new Error(`GitHub listed Pages artifact ${String(found.id)} instead of the uploaded artifact ${id}.`);
      }

      if (timing.now() < deadline) return;
    }

    const remaining = deadline - timing.now();

    if (remaining <= 0) break;

    await timing.wait(Math.min(delay, remaining));
    delay = Math.min(delay * 2, 5000);
  }

  throw new Error(`The uploaded github-pages artifact ${id} is still missing after 45 seconds of polling.`);
}
