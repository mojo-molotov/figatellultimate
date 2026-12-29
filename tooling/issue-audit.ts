/**
 * List unchecked outcomes in a local issue snapshot. Checkbox state alone cannot establish proof.
 * Supply JSON from gh issue list --state closed --limit 300 --json number,state,body on stdin.
 * The output covers only the supplied records, in input order. No network calls or writes.
 */
import { readFileSync } from 'node:fs';
import { isatty } from 'node:tty';

import * as v from 'valibot';

import { extractDoneWhenCriteria } from './evidence-check.ts';

const snapshot = v.array(
  v.object({
    number: v.pipe(v.number(), v.integer(), v.minValue(1)),
    state: v.picklist(['OPEN', 'CLOSED']),
    body: v.string(),
  }),
);

if (import.meta.main) {
  if (process.argv.length > 2 || isatty(0)) {
    process.stderr.write(
      'Usage: gh issue list --state closed --limit 300 --json number,state,body | pnpm issue:audit\n',
    );
    process.exitCode = 2;
  } else {
    try {
      const issues = v.parse(snapshot, JSON.parse(readFileSync(0, 'utf8')));

      const report = issues
        .filter(({ state }) => state === 'CLOSED')
        .map(({ number, body }) => ({ number, unchecked: extractDoneWhenCriteria(body, 'unchecked') }))
        .filter(({ unchecked }) => unchecked.length > 0);

      process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    } catch (error) {
      if (!(error instanceof SyntaxError) && !v.isValiError(error)) throw error;

      process.stderr.write('Cannot audit snapshot. Expected an array of issues with number, state and body.\n');
      process.exitCode = 2;
    }
  }
}
