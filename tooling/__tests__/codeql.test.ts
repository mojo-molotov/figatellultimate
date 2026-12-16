import { describe, expect, it } from 'vitest';

import { codeqlRules } from '../codeql.ts';

const rule = (id: string, text: string) => ({ id, shortDescription: { text } });

describe('codeqlRules', () => {
  it('lists every rule with its number of open alerts, whichever component declares it', () => {
    const javascript = {
      runs: [
        {
          tool: {
            driver: {},
            extensions: [{ rules: [rule('js/xss', 'Cross-site scripting'), rule('js/redos', 'Slow')] }],
          },
        },
      ],
    };

    const actions = { runs: [{ tool: { driver: { rules: [rule('actions/injection', 'Injection')] } } }] };

    expect(codeqlRules([javascript, actions], ['js/xss', 'js/unlisted', 'js/xss'])).toEqual([
      { id: 'actions/injection', description: 'Injection', alerts: 0 },
      { id: 'js/redos', description: 'Slow', alerts: 0 },
      { id: 'js/unlisted', description: 'js/unlisted', alerts: 1 },
      { id: 'js/xss', description: 'Cross-site scripting', alerts: 2 },
    ]);
  });

  it('refuses what is not SARIF', () => {
    expect(() => codeqlRules([{ alerts: [] }], [])).toThrow();
  });
});
