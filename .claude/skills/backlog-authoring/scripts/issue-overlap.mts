/** Read-only triage shortlist. Shared phrases identify candidates for a human comparison of outcomes. */
import { readFileSync } from 'node:fs';
import * as v from 'valibot';
import { checkSourceOverlap } from './similarity-check.mts';

const record = v.object({
  number: v.number(),
  title: v.string(),
  body: v.nullable(v.string()),
  state: v.picklist(['open', 'closed']),
  html_url: v.string(),
});

type Issue = v.InferOutput<typeof record>;

function fields(text: string) {
  const sections = text.split(/^#{2,3}[ \t]+/m);

  const matches = (names: RegExp) =>
    sections
      .filter((s) => names.test(s))
      .map((s) => s.split('\n').slice(1).join(' '))
      .join(' ');

  return {
    scope: matches(/^scope\b/i) || sections[0] || '',
    symptoms: matches(/^(?:evidence|environment|symptoms|reproduction|steps to reproduce|actual behavior)\b/i),
    criteria: matches(/^done when\b/i),
  };
}

/** Include resolved issues and compare across sections when reporters use different forms. */
export function issueCandidates(pool: readonly Issue[], candidate: number | string) {
  const current = typeof candidate === 'number' ? pool.find((item) => item.number === candidate) : undefined;

  if (typeof candidate === 'number' && !current) throw new Error('Candidate missing from issue snapshot');

  const draft = typeof candidate === 'string' ? candidate : (current?.body ?? '');
  const parts = { title: current?.title ?? '', ...fields(draft) };

  const clean = (value: string) =>
    value
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(
        /\b(?:the|and|with|for|from|when|that|this|into|should|are|can|not|does|has|have|then|issue|issues|github)\b/gi,
        ' ',
      );

  return pool
    .filter((item) => item.number !== candidate)
    .map((item) => {
      const text = clean([item.title, ...Object.values(fields(item.body ?? ''))].join('\n'));

      const signals = Object.entries(parts).flatMap(([field, body]) => {
        const overlap = checkSourceOverlap(clean(body), text, { shingleSize: 2 });

        if (!overlap.matchedShingles.length) return [];

        return [{ field, phrases: overlap.matchedShingles.slice(0, 5), ratio: overlap.ratio }];
      });

      return {
        title: item.title,
        url: item.html_url,
        state: item.state,
        signals,
        score: signals.reduce((sum, s) => sum + s.ratio, 0),
      };
    })
    .filter((row) => row.signals.length)
    .sort((a, b) => b.score - a.score || a.url.localeCompare(b.url));
}

if (import.meta.main) {
  const [path, input] = process.argv.slice(2);

  if (!path || !input)
    throw new Error(
      'Usage: node .claude/skills/backlog-authoring/scripts/issue-overlap.mts pool.jsonl NUMBER_OR_DRAFT',
    );

  const pool = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => v.parse(record, JSON.parse(line)));

  const result = issueCandidates(pool, /^\d+$/.test(input) ? Number(input) : readFileSync(input, 'utf8'));

  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}
