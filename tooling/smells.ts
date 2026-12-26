/**
 * What Qlty finds in the shipped code, turned into a check: `pnpm scan:smells`.
 *
 *     .qlty/qlty.toml ──> qlty smells --sarif (container, no network) ──> smellReport ──> problems: exit code 1
 *                                                                                    └──> the most complex functions
 *
 * Key design decisions:
 *     - Duplicated code fails, whatever its age: the repository has none, and the second copy is the moment to share
 *       it. Tests are left out, where a repeated setup is the test-families (references/upkeep.md) skill's to judge.
 *     - Complexity only fails above a ceiling no function reaches today, and the highest are printed. Qlty's own
 *       threshold reports over a hundred and fifty, most of them components and parsers read without trouble: splitting
 *       them to please a number would scatter what is read together.
 *     - Qlty exits with success whatever it finds, hence this reading of its report.
 *
 * Invariants, checked by `__tests__/smells.test.ts`:
 *     - A duplication is reported once, with every place it is in.
 *     - A report that is not Qlty's is refused, never read as clean.
 *
 * Limitations:
 *     - Two copies that differ by more than names, or shorter than the thresholds, are not seen.
 */
import { text } from 'node:stream/consumers';
import * as v from 'valibot';

/** The complexity no function may exceed, as Qlty counts it. */
const CEILING = 150;

/** How many of the most complex functions are printed. */
const SHOWN = 10;

const Location = v.object({
  physicalLocation: v.object({
    artifactLocation: v.object({ uri: v.string() }),
    region: v.object({ startLine: v.number() }),
  }),
});

const Smell = v.object({
  ruleId: v.string(),
  message: v.object({ text: v.string() }),
  locations: v.array(Location),
  relatedLocations: v.optional(v.array(Location), []),
  properties: v.optional(v.object({ actual: v.optional(v.number()) })),
});

const Report = v.object({ runs: v.pipe(v.array(v.object({ results: v.array(Smell) })), v.minLength(1)) });

/** What `smellReport` reads in Qlty's report. */
export interface SmellReport {
  /** What must be fixed, one line each. */
  readonly problems: readonly string[];
  /** The most complex functions, the highest first. */
  readonly complex: readonly string[];
}

/**
 * What to fix in Qlty's report, and its most complex functions.
 *
 * @param sarif - The report, parsed.
 * @returns The problems and the most complex functions.
 * @throws When it is not a SARIF report with a run.
 *
 * @example
 * smellReport(JSON.parse(await text(process.stdin))).problems; // ['Found 17 lines of identical code…: a.ts:2, b.ts:9']
 */
export function smellReport(sarif: unknown): SmellReport {
  const smells = v
    .parse(Report, sarif)
    .runs.flatMap((run) => run.results)
    .map((smell) => ({
      duplicated: smell.ruleId.endsWith('-code'),
      count: smell.properties?.actual ?? 0,
      text: smell.message.text,
      places: [...smell.locations, ...smell.relatedLocations]
        .map(
          ({ physicalLocation: { artifactLocation, region } }) => `${artifactLocation.uri}:${String(region.startLine)}`,
        )
        .sort(),
    }));

  const lineOf = (smell: (typeof smells)[number]): string => `${smell.text}: ${smell.places.join(', ')}`;
  const functions = smells.filter((smell) => !smell.duplicated).sort((a, b) => b.count - a.count);

  return {
    // Qlty reports a duplication from each of its places: sorted, they give the same line.
    problems: [
      ...new Set([
        ...smells.filter((smell) => smell.duplicated).map(lineOf),
        ...functions.filter((smell) => smell.count > CEILING).map(lineOf),
      ]),
    ],
    complex: functions.slice(0, SHOWN).map(lineOf),
  };
}

if (import.meta.main) {
  const { problems, complex } = smellReport(JSON.parse(await text(process.stdin)));

  console.log(['The most complex functions:', ...complex, ''].join('\n'));

  if (problems.length > 0) {
    console.error(['To share, or to split:', ...problems].join('\n'));
    process.exitCode = 1;
  }
}
