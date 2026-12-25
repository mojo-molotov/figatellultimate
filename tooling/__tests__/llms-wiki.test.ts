/**
 * The research notes that language models write for each other (`.ai/wiki/`): dated, backed, short, and free of what
 * must not be published. That a note is true is for its review to judge.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const NOTES = join(import.meta.dirname, '..', '..', '.ai', 'wiki');

/** Past these, a page costs more to read than it saves. */
const LONGEST_ENTRY = 1_500;
const LONGEST_PAGE = 12_000;

const PRIVATE: readonly (readonly [string, RegExp])[] = [
  // A path, not the path of an address: `https://example.org/home/start` names nobody's folder.
  // Windows reads its paths in any case: `c:\users\` is the same folder.
  ['a home folder', /(?<![\w.-])\/(?:Users|home)\/(?!runner\b)[\w.-]+|[A-Z]:\\Users\\/i],
  ['a temporary folder', /\/private\/(?:tmp|var)\//],
  ['an email address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
  // Anthropic's and OpenAI's keys carry a hyphen of their own: `sk-ant-api03-…`, `sk-proj-…`.
  ['a key', /\b(?:(?:gh[opsu]_|github_pat_|npm_|AKIA)\w{12,}|sk-[\w-]{12,})/],
];

/** The date a text gives, as written (`2026-12` or `2026-12-23`): `undefined` when it gives none. */
const dateOf = (text: string): string | undefined => /^(?:- )?date: ([\d-]+)/m.exec(text)?.[1];

/** A month or a day that exists, written whole: `2026-12` and `2026-12-23` are, `2026-13-45` and `2026-1223` not. */
function isDate(date: string): boolean {
  const day = /^\d{4}-\d{2}$/.test(date) ? `${date}-01` : date;
  const time = Date.parse(day);

  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
}

/**
 * The latest calendar day it is anywhere on Earth (UTC+14): a note dated the day its writer lives is never after it,
 * whatever their time zone and the runner's.
 */
const latestToday = (): string => new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);

/**
 * What is wrong with a page of notes: its entries are its `##` sections, dated one by one or by the page's head.
 * `today` is a calendar day, `2026-12-23`, compared as text with the dates the page gives.
 */
function faultsOf(page: string, today: string): readonly string[] {
  const [head = '', ...entries] = page.split(/^## /m);
  const faults = PRIVATE.filter(([, pattern]) => pattern.test(page)).map(([what]) => `holds ${what}`);
  const claims = entries.map((entry) => entry.split('\n')[0] ?? '');

  if (page.length > LONGEST_PAGE) faults.push('page too long');

  for (const [index, entry] of entries.entries()) {
    const claim = claims[index] ?? '';
    const date = dateOf(entry) ?? dateOf(head);

    if (date === undefined) faults.push(`${claim}: no date`);
    else if (!isDate(date)) faults.push(`${claim}: no such date, ${date}`);
    else if (date > today) faults.push(`${claim}: dated after today`);

    if (!/^- (?:evidence|redo): \S|\]\(https:\/\//m.test(entry)) faults.push(`${claim}: nothing to back it`);

    if (entry.length > LONGEST_ENTRY) faults.push(`${claim}: too long`);

    if (claims.indexOf(claim) !== index) faults.push(`${claim}: written twice`);
  }

  return faults;
}

/**
 * The entries of the wiki's folder, but the hidden ones (`.obsidian/`, which `.gitignore` leaves out with
 * `.ai/wiki/.*`): a file of another kind, a `graph.json` an editor wrote, is no page, and the index test names it.
 */
const pagesOf = (): readonly string[] => readdirSync(NOTES).filter((name) => !name.startsWith('.'));

describe('the research notes', () => {
  it('are dated, backed, short and publishable @allure.label.tag:docs', () => {
    const pages = pagesOf().filter((file) => file !== 'index.md');

    expect(pages.length).toBeGreaterThan(0);

    for (const page of pages)
      expect(faultsOf(readFileSync(join(NOTES, page), 'utf8'), latestToday()), page).toEqual([]);
  });

  it('keep their index and their schema publishable too @allure.label.tag:docs', () => {
    const others = [join(NOTES, 'index.md'), join(NOTES, '..', 'schema.md')].map((path) => readFileSync(path, 'utf8'));

    expect(others.flatMap((text) => PRIVATE.filter(([, pattern]) => pattern.test(text)).map(([what]) => what))).toEqual(
      [],
    );
  });

  it('are all in the index, and link to pages that exist @allure.label.tag:docs', () => {
    const pages = pagesOf();

    const linksOf = (page: string): (string | undefined)[] =>
      [...readFileSync(join(NOTES, page), 'utf8').matchAll(/\]\(([\w-]+\.md)\)/g)].map(([, link]) => link);

    expect(linksOf('index.md').sort()).toEqual(pages.filter((page) => page !== 'index.md').sort());
    expect(pages.flatMap(linksOf).filter((link) => link === undefined || !pages.includes(link))).toEqual([]);
  });

  it('say what would make a platform fact false, since an upgrade does it without a word @allure.label.tag:docs', () => {
    const [, ...facts] = readFileSync(join(NOTES, 'platforms.md'), 'utf8').split(/^## /m);

    expect(facts.length).toBeGreaterThan(0);
    expect(facts.filter((fact) => !/^- stale when: \S/m.test(fact))).toEqual([]);
  });

  const TODAY = '2026-12-23';
  const ENTRY = '## A menu weighs 2 kB\n- date: 2026-12-20\n- evidence: two builds compared.\n';

  it.each([
    ['nothing in a dated entry with its evidence', ENTRY, []],
    [
      'nothing in a page dated once, its source cited',
      'date: 2026-12\n\n## Skills\n- Short ones are read. [source](https://example.com)\n',
      [],
    ],
    ['a home folder', `${ENTRY}- redo: /Users/ada/site\n`, ['holds a home folder']],
    ['a home folder of Windows', `${ENTRY}- redo: C:\\Users\\ada\n`, ['holds a home folder']],
    ['the same in lowercase', `${ENTRY}- redo: c:\\users\\ada\n`, ['holds a home folder']],
    ['nothing in the path of an address', `${ENTRY}- See [it](https://example.org/home/start).\n`, []],
    ['an email address', `${ENTRY}- redo: ask ada@example.com\n`, ['holds an email address']],
    ['a key', `${ENTRY}- redo: ghp_${'a1'.repeat(12)}\n`, ['holds a key']],
    ['an Anthropic key', `${ENTRY}- redo: sk-ant-api03-${'a1'.repeat(12)}\n`, ['holds a key']],
    ['a missing date', ENTRY.replace(/- date.*\n/, ''), ['A menu weighs 2 kB: no date']],
    ['nothing in an entry dated today', ENTRY.replace('2026-12-20', TODAY), []],
    ['a date to come', ENTRY.replace('2026-12-20', '2027-01-02'), ['A menu weighs 2 kB: dated after today']],
    [
      'a date that does not exist, under a page dated well',
      `date: 2026-12\n\n${ENTRY.replace('2026-12-20', '2026-13-45')}`,
      ['A menu weighs 2 kB: no such date, 2026-13-45'],
    ],
    ['a claim alone', ENTRY.replace(/- evidence.*\n/, ''), ['A menu weighs 2 kB: nothing to back it']],
    ['a long entry', `${ENTRY}${'word '.repeat(400)}\n`, ['A menu weighs 2 kB: too long']],
    ['the same claim twice', `${ENTRY}\n${ENTRY}`, ['A menu weighs 2 kB: written twice']],
  ])('finds %s', (_, page, faults) => {
    expect(faultsOf(page, TODAY)).toEqual(faults);
  });
});
