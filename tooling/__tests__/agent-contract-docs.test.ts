import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AGENT_CONTRACT_SCHEMA_VERSION } from '../agent-contract.ts';

const ROOT = resolve(import.meta.dirname, '../..');

describe('docs/guides/agent-contract.md', () => {
  it('documents the current AGENT_CONTRACT_SCHEMA_VERSION and status values', () => {
    const doc = readFileSync(resolve(ROOT, 'docs/guides/agent-contract.md'), 'utf8');

    expect(doc).toContain(`\`${AGENT_CONTRACT_SCHEMA_VERSION}\``);
    expect(doc).toContain('`fresh`');
    expect(doc).toContain('`stale`');
    expect(doc).toContain('`unsupported-version`');
    expect(doc).toContain('node tooling/agent-contract.ts --contract <contract.json> --config <config.json>');
  });
});
