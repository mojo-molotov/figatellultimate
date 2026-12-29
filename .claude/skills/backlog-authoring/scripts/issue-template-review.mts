/**
 * Compare a draft with the repository's issue forms and a local snapshot of open and closed issues.
 * Only repeated observations can suggest a template change. A human reviews the evidence before editing YAML.
 */
import { readFileSync } from 'node:fs';
import * as v from 'valibot';

import { withoutIssueComments } from '../../../../tooling/issue-text.ts';

const source = v.object({
  number: v.number(),
  title: v.string(),
  body: v.nullable(v.string()),
  state: v.picklist(['open', 'closed']),
  html_url: v.string(),
  labels: v.array(v.string()),
});

type Sample = v.InferOutput<typeof source>;
type Form = 'skill' | 'feature' | 'bug';

function sections(body: string) {
  const map = new Map<string, string>();

  for (const block of withoutIssueComments(body)
    .split(/^#{2,3}[ \t]+/m)
    .slice(1)) {
    const [name, ...lines] = block.split(/\r?\n/);
    const key = name?.trim().toLowerCase();

    if (key) map.set(key, lines.join('\n').trim());
  }

  return map;
}

function formOf(issue: Sample): Form {
  const fields = sections(issue.body ?? '');

  if (
    issue.labels.includes('bug') ||
    fields.has('environment') ||
    fields.has('mobile details') ||
    fields.has('steps to reproduce')
  )
    return 'bug';

  const scope = fields.get('scope') ?? issue.body ?? '';

  if (
    fields.has('rules to encode') ||
    /\bskill\b/i.test(issue.title) ||
    /^(?:create|add|extend|update|refine)\b[^.\n]{0,80}\bskill\b/i.test(scope)
  )
    return 'skill';

  return 'feature';
}

function filled(value: string | undefined) {
  return Boolean(value && !/^(?:_?no response_?|tbd|todo|n\/a|[-*]?\s*(?:\.{3}|…))$/i.test(value));
}

/** Report the closest existing form, intake gaps and the supporting issues for each recurring pattern. */
export function reviewTemplate(pool: readonly Sample[], draft: Sample) {
  const form = formOf(draft);
  const fields = sections(draft.body ?? '');
  const examples = new Map<number, Sample>();

  for (const sample of pool) {
    if (sample.number === draft.number || sample.labels.includes('tracking') || !sample.body) continue;

    if (formOf(sample) === form) examples.set(sample.number, sample);
  }

  const observed = new Map<string, string[]>();

  const bullet = /^[ \t]*[-*][ \t]+(?:\[[ xX]\][ \t]+)?(?:[*_`"']+)?[\p{L}\p{N}]/mu;

  const evidence = Array.from(examples.values(), (sample) => {
    const parts = sections(sample.body ?? '');

    const names = Array.from(parts)
      .filter(([name, body]) => filled(body) && (name !== 'done when' || bullet.test(body)))
      .map(([key]) => key);

    const done = parts.get('done when') ?? '';

    if (filled(done) && bullet.test(done)) {
      names.push('acceptance bullets');

      if (/^[ \t]*[-*][ \t]+\[[ xX]\][ \t]+\S/m.test(done)) names.push('acceptance checkboxes');
    }

    for (const name of new Set(names)) {
      const links = observed.get(name) ?? [];

      links.push(sample.html_url);
      observed.set(name, links);
    }

    return { url: sample.html_url, state: sample.state };
  });

  const recurring = Array.from(observed, ([name, urls]) => ({ name, count: urls.length, urls }))
    .filter((row) => row.count >= 3)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const required = form === 'bug' ? ['scope', 'evidence'] : ['scope', 'evidence', 'done when'];
  const missing = required.filter((name) => !filled(fields.get(name)));
  const done = fields.get('done when');

  if (done && filled(done) && !bullet.test(done)) missing.push('acceptance bullets');

  if (!filled(fields.get('area')) && !draft.labels.some((label) => label.startsWith('area:'))) missing.push('area');

  return { form, missing, evidence, recurring };
}

if (import.meta.main) {
  const [path, input] = process.argv.slice(2);

  if (!path || !input)
    throw new Error(
      'Usage: node .claude/skills/backlog-authoring/scripts/issue-template-review.mts pool.jsonl NUMBER_OR_DRAFT_JSON',
    );

  const pool = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => v.parse(source, JSON.parse(line)));

  const draft = /^\d+$/.test(input)
    ? pool.find((item) => item.number === Number(input))
    : v.parse(source, JSON.parse(readFileSync(input, 'utf8')));

  if (!draft) throw new Error('Issue missing from corpus');

  process.stdout.write(JSON.stringify(reviewTemplate(pool, draft), null, 2) + '\n');
}
