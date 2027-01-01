/**
 * Isolate one reproducible failure on a linear train without touching Git state.
 * The operator runs the failing job on disposable copies. Only exact reproductions
 * count as red, so an unavailable runner or a conflict must stop the search.
 */
import { execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';

type Group = readonly string[];
type Diagnosis = { remove: Group; keep: Group };

/**
 * Narrow a red group by halves, then check singles before pairs across a split.
 * @param train - Distinct squash SHAs, oldest first.
 * @param fails - Whether adding this group to the base reproduces the failure.
 * @returns A failing singleton or minimal pair with a green complement, if proven.
 * @example
 * await isolate(['a', 'b'], (group) => group.includes('a'));
 */
export async function isolate(
  train: Group,
  fails: (group: Group) => boolean | Promise<boolean>,
): Promise<Diagnosis | undefined> {
  const results = new Map<string, boolean>();

  async function red(group: Group): Promise<boolean> {
    const key = group.join(' ');
    const known = results.get(key);

    if (known !== undefined) return known;

    const failed = await fails(group);

    results.set(key, failed);

    return failed;
  }

  if ((await red([])) || !(await red(train))) return undefined;

  let suspects = train;

  while (suspects.length > 2) {
    const middle = Math.floor(suspects.length / 2);
    const left = suspects.slice(0, middle);
    const right = suspects.slice(middle);

    if (await red(left)) suspects = left;
    else if (await red(right)) suspects = right;
    else break;
  }

  async function verify(remove: Group): Promise<Diagnosis | undefined> {
    const keep = train.filter((sha) => !remove.includes(sha));

    return (await red(keep)) ? undefined : { remove, keep };
  }

  for (const sha of suspects) {
    if (await red([sha])) return verify([sha]);
  }

  for (const [index, first] of suspects.entries()) {
    for (const second of suspects.slice(index + 1)) {
      if (await red([first, second])) return verify([first, second]);
    }
  }

  return undefined;
}

/**
 * Read a pinned range and ask for the outcome of each distinct probe.
 * @param args - Full base and failing head SHAs.
 * @returns Zero for a confirmed diagnosis, one if inconclusive.
 * @example
 * await diagnose(process.argv.slice(3));
 */
export async function diagnose(args: Group): Promise<number> {
  const [base, head] = args;

  if (args.length !== 2 || !base || !head || !args.every((sha) => /^[a-f0-9]{40}$/u.test(sha))) {
    throw new Error('Usage: node tooling/train.ts --isolate <full base SHA> <full red head SHA>');
  }

  const log = execFileSync('git', ['rev-list', '--reverse', '--parents', `${base}..${head}`], { encoding: 'utf8' });
  let parent = base;

  const train = log
    .trim()
    .split('\n')
    .map((line) => {
      const [sha, previous, extra] = line.split(' ');

      if (!sha || previous !== parent || extra) throw new Error('Expected consecutive squash commits from the base.');

      parent = sha;

      return sha;
    });

  const input = createInterface({ input: process.stdin });
  const lines = input[Symbol.asyncIterator]();

  try {
    const result = await isolate(train, async (group) => {
      process.stdout.write(`Base ${base} plus [${group.join(' ')}] (green/red/stop)?\n`);
      const answer = await lines.next();

      if (answer.done || (answer.value !== 'green' && answer.value !== 'red')) throw new Error('Probe stopped.');

      return answer.value === 'red';
    });

    if (!result) {
      process.stderr.write('Inconclusive. No verified single passenger or pair with a green remainder.\n');

      return 1;
    }

    process.stdout.write(
      `${result.remove.length === 1 ? 'Passenger' : 'Interaction'}: ${result.remove.join(' ')}\nKeep: ${result.keep.join(' ') || 'base only'}\n`,
    );

    return 0;
  } finally {
    input.close();
  }
}
