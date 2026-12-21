/**
 * Versioned agent contract builder and staleness detector: stamps contracts with an explicit SemVer schema version
 * and a deterministic SHA-256 config hash so agents never guess unsupported formats or rely on stale contracts.
 *
 *     config + schemaVersion ──> buildAgentContract ──> frozen AgentContract
 *     contract + currentConfig ──> checkAgentContract ──> 'fresh' | 'stale' | 'unsupported-version'
 *
 * Invariants, checked by `tooling/__tests__/agent-contract.test.ts`:
 *     - Identical configs produce identical hashes regardless of object key insertion order.
 *     - Incompatible major schema versions return `unsupported-version` without throwing.
 */
import { createHash } from 'node:crypto';

/** Current supported major schema version for generated agent contracts. */
export const AGENT_CONTRACT_SCHEMA_VERSION = '1.0.0';

/** Versioned machine-readable agent contract metadata. */
export interface AgentContract {
  readonly schemaVersion: string;
  readonly configHash: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

/** Result returned by `checkAgentContract`. */
export interface AgentContractCheck {
  readonly status: 'fresh' | 'stale' | 'unsupported-version';
  readonly expectedHash: string;
  readonly actualHash: string;
  readonly ok: boolean;
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(',')}]`;
  }

  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`);

    return `{${entries.join(',')}}`;
  }

  return JSON.stringify(value);
}

/** Computes a deterministic SHA-256 hash over a JSON-serializable configuration object. */
export function hashContractConfig(payload: Readonly<Record<string, unknown>>): string {
  return createHash('sha256').update(canonicalJson(payload)).digest('hex');
}

/** Builds a frozen versioned agent contract stamped with its deterministic configuration hash. */
export function buildAgentContract(
  payload: Readonly<Record<string, unknown>>,
  schemaVersion = AGENT_CONTRACT_SCHEMA_VERSION,
): AgentContract {
  return Object.freeze({
    schemaVersion,
    configHash: hashContractConfig(payload),
    payload: Object.freeze({ ...payload }),
  });
}

function majorOf(version: string): string | undefined {
  const match = /^([0-9]+)\./.exec(version.trim());

  return match?.[1];
}

/** Checks whether a generated contract matches the supported major schema version and current config hash. */
export function checkAgentContract(
  contract: AgentContract,
  currentPayload: Readonly<Record<string, unknown>>,
  supportedVersion = AGENT_CONTRACT_SCHEMA_VERSION,
): AgentContractCheck {
  const expectedHash = hashContractConfig(currentPayload);
  const actualHash = contract.configHash;
  const supportedMajor = majorOf(supportedVersion);
  const contractMajor = majorOf(contract.schemaVersion);

  if (supportedMajor === undefined || contractMajor !== supportedMajor) {
    return Object.freeze({ status: 'unsupported-version', expectedHash, actualHash, ok: false });
  }

  if (actualHash !== expectedHash) {
    return Object.freeze({ status: 'stale', expectedHash, actualHash, ok: false });
  }

  return Object.freeze({ status: 'fresh', expectedHash, actualHash, ok: true });
}
