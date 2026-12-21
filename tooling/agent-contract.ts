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
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON `AgentContract` object without type assertions. */
export function parseAgentContract(raw: unknown): AgentContract {
  if (!isRecord(raw)) throw new TypeError('Expected agent contract to be a JSON object.');

  const schemaVersion = raw['schemaVersion'];
  const configHash = raw['configHash'];
  const payload = raw['payload'];

  if (typeof schemaVersion !== 'string' || typeof configHash !== 'string' || !isRecord(payload)) {
    throw new TypeError('Expected string "schemaVersion", string "configHash", and object "payload".');
  }

  return Object.freeze({ schemaVersion, configHash, payload: Object.freeze({ ...payload }) });
}

function main(): void {
  const { values } = parseArgs({
    options: {
      contract: { type: 'string' },
      config: { type: 'string' },
      'supported-version': { type: 'string', default: AGENT_CONTRACT_SCHEMA_VERSION },
    },
  });

  if (values.contract === undefined || values.config === undefined) {
    process.stderr.write(
      'Usage: node tooling/agent-contract.ts --contract <contract.json> --config <config.json> [--supported-version 1.0.0]\n',
    );
    process.exitCode = 1;

    return;
  }

  const contract = parseAgentContract(JSON.parse(readFileSync(values.contract, 'utf8')));
  const configRaw: unknown = JSON.parse(readFileSync(values.config, 'utf8'));

  if (!isRecord(configRaw)) {
    throw new TypeError('Expected current configuration to be a JSON object.');
  }

  const result = checkAgentContract(contract, configRaw, values['supported-version']);

  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);

  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
