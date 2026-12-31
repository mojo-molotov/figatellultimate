/**
 * The waits of the Example app's browser scenarios: on the page's own frames and on what it shows, never on a number
 * of milliseconds. A fixed pause is a bet on the machine's speed, lost on a slow runner, where the check then reads
 * the page before its layout, its fonts or its router have settled.
 *
 * Key design decisions:
 *     - Frames, not milliseconds: what a scenario waits for after a scroll, a resize or an animation's change is the
 *       browser's next layout and paint, which `requestAnimationFrame` marks whatever the machine.
 *     - Settled, for a check that something stays in place: the value read is the same over consecutive frames.
 *       A layout still moving is waited for, one that keeps moving is read at the deadline, and the check then fails
 *       with its own message rather than with a timeout.
 *     - Thirty seconds at most, Playwright's own default for its waits: a deadline stops a hang, never judges speed.
 */
import type { Page } from 'playwright';

/** The longest wait, as Playwright's own (milliseconds). */
export const DEADLINE = 30_000;

/** Frames in a row reading the same value for it to count as settled: a few layouts and paints. */
const STEADY = 10;

/**
 * Waits for the page's next frames: the layout and paint following a scroll, a resize or a change of an animation.
 *
 * @param page - The page.
 * @param count - How many frames.
 * @returns Once they are painted.
 *
 * @example
 * await page.setViewportSize({ width: 390, height: 844 });
 * await frames(page);
 */
export async function frames(page: Page, count = 2): Promise<void> {
  await page.evaluate(async (left) => {
    for (let frame = 0; frame < left; frame += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
  }, count);
}

/**
 * Reads a value once it stays the same from frame to frame, or at the deadline when it never does.
 *
 * @param page - The page.
 * @param read - What to read, compared as JSON.
 * @returns The settled value, or the last one read.
 *
 * @example
 * const place = await settled(page, () => placeOf(page, 'pagination-next'));
 */
export async function settled<T>(page: Page, read: () => Promise<T>): Promise<T> {
  const deadline = Date.now() + DEADLINE;
  let value = await read();
  let steady = 0;

  while (steady < STEADY && Date.now() < deadline) {
    await frames(page, 1);
    const next = await read();

    steady = JSON.stringify(next) === JSON.stringify(value) ? steady + 1 : 0;
    value = next;
  }

  return value;
}

/**
 * Waits, frame after frame, for something read through Playwright to hold, telling whether it did before the deadline.
 *
 * @param page - The page.
 * @param holds - Read from the scenario's side (a locator, an evaluation, a request seen).
 * @returns Whether it held.
 *
 * @example
 * check(await until(page, async () => (await titles()).length > 0), 'No card came back');
 */
export async function until(page: Page, holds: () => boolean | Promise<boolean>): Promise<boolean> {
  const deadline = Date.now() + DEADLINE;

  while (!(await holds())) {
    if (Date.now() >= deadline) return false;

    await frames(page, 1);
  }

  return true;
}

/**
 * Unchecks "Documentation", checked each time the search dialog opens: the blog's posts are then found too.
 *
 * @param page - A page whose search dialog is opening.
 *
 * @example
 * await searchEverything(page);
 */
export async function searchEverything(page: Page): Promise<void> {
  const menu = page.locator('[data-slot="search-box-filter"]');
  const toggle = page.locator('[data-slot="search-box-collection"][data-state="on"]');

  await menu.or(toggle).first().waitFor();

  if ((await menu.count()) === 0) {
    await toggle.click();

    return;
  }

  await menu.click();
  await page.locator('[data-slot="search-box-filter-item"][data-state="checked"]').click();
  await page.keyboard.press('Escape');
  // Once closed, the menu gives the focus back to its button: typing before that would lose it.
  await page.locator('[data-slot="search-box-filter"]:focus').waitFor();
}
