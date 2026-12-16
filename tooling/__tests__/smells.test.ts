import { describe, expect, it } from 'vitest';

import { smellReport } from '../smells.ts';

const at = (uri: string, startLine: number) => ({
  physicalLocation: { artifactLocation: { uri }, region: { startLine } },
});

const duplication = (first: ReturnType<typeof at>, second: ReturnType<typeof at>) => ({
  ruleId: 'qlty:identical-code',
  message: { text: 'Found 17 lines of identical code' },
  locations: [first],
  relatedLocations: [second],
});

const complexity = (name: string, actual: number) => ({
  ruleId: 'qlty:function-complexity',
  message: { text: `${name} (${String(actual)})` },
  locations: [at('packages/a.ts', 3)],
  properties: { actual },
});

describe('smellReport', () => {
  it('reports a duplication once with its places, and a function only above the ceiling, the highest shown first', () => {
    const [a, b] = [at('packages/a.ts', 9), at('packages/b.ts', 2)];
    const results = [complexity('low', 20), duplication(b, a), complexity('huge', 151), duplication(a, b)];

    expect(smellReport({ runs: [{ results }] })).toEqual({
      problems: ['Found 17 lines of identical code: packages/a.ts:9, packages/b.ts:2', 'huge (151): packages/a.ts:3'],
      complex: ['huge (151): packages/a.ts:3', 'low (20): packages/a.ts:3'],
    });
  });

  it.each([{}, { runs: [] }, { runs: [{}] }])('refuses a report that is not one: %j', (report) => {
    expect(() => smellReport(report)).toThrow();
  });
});
