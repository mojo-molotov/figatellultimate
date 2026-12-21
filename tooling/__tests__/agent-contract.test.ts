import { describe, expect, it } from 'vitest';

import {
  AGENT_CONTRACT_SCHEMA_VERSION,
  buildAgentContract,
  checkAgentContract,
  hashContractConfig,
  parseAgentContract,
  type AgentContract,
  type AgentContractCheck,
} from '../agent-contract.ts';

describe('agent-contract versioning and staleness', () => {
  it('computes order-independent hashes and reports fresh contracts', () => {
    const hashA = hashContractConfig({ a: 1, b: 2 });
    const hashB = hashContractConfig({ b: 2, a: 1 });
    const contract: AgentContract = buildAgentContract({ a: 1, b: 2 });
    const check: AgentContractCheck = checkAgentContract(contract, { b: 2, a: 1 });

    expect(hashA).toBe(hashB);
    expect(contract.schemaVersion).toBe(AGENT_CONTRACT_SCHEMA_VERSION);
    expect(check.status).toBe('fresh');
    expect(check.ok).toBe(true);
  });

  it('detects stale hashes and unsupported major schema versions', () => {
    const staleContract = buildAgentContract({ locales: ['en'] });
    const staleCheck = checkAgentContract(staleContract, { locales: ['en', 'fr'] });
    const futureContract = buildAgentContract({ locales: ['en'] }, '2.0.0');
    const futureCheck = checkAgentContract(futureContract, { locales: ['en'] });

    expect(staleCheck.status).toBe('stale');
    expect(staleCheck.ok).toBe(false);
    expect(futureCheck.status).toBe('unsupported-version');
    expect(futureCheck.ok).toBe(false);
  });

  it('parses valid agent contracts and rejects malformed JSON shapes', () => {
    const built = buildAgentContract({ ok: true });
    const parsed = parseAgentContract({ ...built });

    expect(parsed.schemaVersion).toBe(AGENT_CONTRACT_SCHEMA_VERSION);
    expect(() => parseAgentContract([])).toThrow(TypeError);
    expect(() => parseAgentContract({ schemaVersion: '1.0.0', configHash: 123, payload: {} })).toThrow(TypeError);
  });
});
