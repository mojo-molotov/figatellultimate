import { describe, expect, it } from 'vitest';

import { codeqlRules } from '../codeql.ts';

const rule = (id: string, text: string) => ({ id, shortDescription: { text } });

describe('codeqlRules', () => {
  it('lists every rule with its number of alerts, whichever component declares it, suppressed alerts left out', () => {
    const javascript = {
      runs: [
        {
          tool: {
            driver: {},
            extensions: [{ rules: [rule('js/xss', 'Cross-site scripting'), rule('js/redos', 'Slow')] }],
          },
          results: [{ ruleId: 'js/xss' }, { ruleId: 'js/xss' }, { ruleId: 'js/xss', suppressions: [{}] }],
        },
      ],
    };

    const actions = { runs: [{ tool: { driver: { rules: [rule('actions/injection', 'Injection')] } } }] };

    expect(codeqlRules([javascript, actions])).toEqual([
      { id: 'actions/injection', description: 'Injection', alerts: 0 },
      { id: 'js/redos', description: 'Slow', alerts: 0 },
      { id: 'js/xss', description: 'Cross-site scripting', alerts: 2 },
    ]);
  });

  it('refuses what is not SARIF', () => {
    expect(() => codeqlRules([{ alerts: [] }])).toThrow();
  });
});
