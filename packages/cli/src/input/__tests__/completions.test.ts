import { describe, expect, it } from 'vitest';

import { completionSpec } from '../args.js';
import { SHELLS, generateCompletions, isSupportedShell } from '../completions.js';

describe('shell completions', () => {
  const spec = completionSpec();

  it('recognizes every supported shell name', () => {
    for (const shell of SHELLS) {
      expect(isSupportedShell(shell)).toBe(true);
    }

    expect(isSupportedShell('cmd')).toBe(false);
  });

  it.each(SHELLS)('generates %s completions containing every command, option, and shell', (shell) => {
    const script = generateCompletions(shell, spec);

    expect(script).toContain(spec.program);

    for (const command of spec.commands) {
      expect(script, `${shell} missing command ${command}`).toContain(command);
    }

    for (const option of spec.options) {
      const needle = shell === 'fish' ? `-l ${option.long}` : `--${option.long}`;

      expect(script, `${shell} missing ${needle}`).toContain(needle);
    }

    for (const target of spec.shells) {
      expect(script, `${shell} missing shell ${target}`).toContain(target);
    }

    for (const mode of spec.modes) {
      expect(script, `${shell} missing mode ${mode}`).toContain(mode);
    }
  });
});
