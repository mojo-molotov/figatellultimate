/** The research wiki: what may be published in it, and what has to be looked at again. */
import { describe, expect, it } from 'vitest';

import { readWiki } from '../../.claude/skills/research-wiki/scripts/wiki.mts';

const TODAY = '2026-12-23';
const ENTRY = '## A menu weighs 2 kB\n- date: 2026-12-20\n- evidence: two builds compared.\n';

const wiki = (page: string, index = '| [Sizes](Sizes) | figures | always |') =>
  readWiki(
    new Map([
      ['Home', `# Index\n\n${index}\n`],
      ['Sizes', `# Sizes\n\n${page}`],
    ]),
    TODAY,
  );

describe('the research wiki', () => {
  it('takes a dated entry with its evidence, or a page dated once whose entries cite their sources', () => {
    const cited = 'date: 2026-12-20\n\n## Skills\n- Short ones are read. [source](https://example.com/skills)\n';

    expect(wiki(ENTRY)).toMatchObject({ faults: [], due: [], entries: [{ page: 'Sizes', date: '2026-12-20' }] });
    expect(wiki(cited)).toMatchObject({ faults: [], due: [], entries: [{ claim: 'Skills', date: '2026-12-20' }] });
  });

  it.each([
    ['a home folder', `${ENTRY}- redo: /Users/ada/site\n`, 'holds a home folder'],
    ['a home folder of Windows', `${ENTRY}- redo: C:\\Users\\ada\n`, 'holds a home folder'],
    ['an email address', `${ENTRY}- redo: ask ada@example.com\n`, 'holds an email address'],
    ['a key', `${ENTRY}- redo: ghp_${'a1'.repeat(12)}\n`, 'holds a key'],
    ['no date', ENTRY.replace(/- date.*\n/, ''), 'no date'],
    ['a date to come', ENTRY.replace('2026-12-20', '2027-01-02'), 'after today'],
    ['nothing to back it', ENTRY.replace(/- evidence.*\n/, ''), 'no evidence'],
    ['the same claim twice', `${ENTRY}\n${ENTRY}`, 'already on Sizes'],
    ['a link to no page', `${ENTRY}See [there](Gone).\n`, 'links to Gone'],
  ])('refuses %s', (_, page, fault) => {
    const { faults } = wiki(page);

    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain(fault);
  });

  it('refuses a page the index leaves out', () => {
    expect(wiki(ENTRY, 'Nothing yet.').faults).toEqual(['Sizes: not in the index']);
  });

  it('asks to look again at an entry of last season, without refusing it', () => {
    const { faults, due } = wiki(ENTRY.replace('2026-12-20', '2026-08'));

    expect(faults).toEqual([]);
    expect(due).toEqual(['Sizes, "A menu weighs 2 kB": 2026-08']);
  });
});
