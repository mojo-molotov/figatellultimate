import { Writable } from 'node:stream';

import { describe, expect, it } from 'vitest';

import { parseCli } from '../../input/args.js';
import { createPlainUi, createQuietUi } from '../ui.js';

function capture(): { readonly stream: Writable; readonly read: () => string } {
  let text = '';

  const stream = new Writable({
    write(chunk, _encoding, callback) {
      text += String(chunk);
      callback();
    },
  });

  return { stream, read: () => text };
}

describe('createQuietUi and --quiet', () => {
  it('suppresses non-error output while keeping errors and error-bearing problems', () => {
    const out = capture();
    const ui = createQuietUi(createPlainUi(out.stream));

    ui.intro('figatellultimate');
    const phase = ui.phase('Scanning');

    phase.done('Done');
    ui.info('info message');
    ui.warn('warn message');
    ui.block('Summary', ['1 page']);
    ui.result({ ok: true }, [{ title: 'Result', lines: ['ok'] }]);
    ui.problems('Warnings', ['a warning'], [{ code: 'w', severity: 'warning', message: 'a warning' }]);
    ui.outro('finished');

    expect(out.read()).toBe('');

    ui.error('fatal error');
    ui.problem({ code: 'bad', message: 'broken config' });
    ui.problems('Errors', ['an error'], [{ code: 'e', severity: 'error', message: 'an error' }]);

    expect(out.read()).toContain('fatal error');
    expect(out.read()).toContain('broken config');
    expect(out.read()).toContain('an error');
  });

  it('parses --quiet / -q and rejects combining it with --json', () => {
    expect(parseCli(['check', '--quiet'])).toMatchObject({ kind: 'command', command: { name: 'check', quiet: true } });
    expect(parseCli(['build', '-q'])).toMatchObject({ kind: 'command', command: { name: 'build', quiet: true } });
    expect(parseCli(['check', '--json', '--quiet'])).toMatchObject({
      kind: 'usage-error',
      message: 'Choose --json or --quiet, not both.',
    });
  });
});
