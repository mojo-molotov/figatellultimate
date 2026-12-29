/**
 * Which of the home page's steps is being read (`journey-tracker.tsx`).
 *
 *     tops of the sections, reading line ──> stepAt ──> the step the bar names
 *
 * Key design decision: a step shorter than `stay` starts earlier, on the end of the one before. Its name then stays
 * long enough to be read, and a jump to any step still names that one.
 */

/**
 * The step crossing the reading line.
 *
 * @param tops - The top of each section, in order, from the top of the window.
 * @param line - The reading line, from the top of the window.
 * @param stay - The least distance scrolled under one name.
 * @returns The step's index.
 *
 * @example
 * stepAt([-500, 100, 300], 80, 300); // 1: the second section is short, so it is named 100 pixels early
 */
export function stepAt(tops: readonly number[], line: number, stay: number): number {
  let step = 0;

  for (const [index, top] of tops.entries())
    if (Math.min(top, (tops[index + 1] ?? Number.POSITIVE_INFINITY) - stay) <= line) step = index;

  return step;
}
