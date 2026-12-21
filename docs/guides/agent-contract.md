# Agent contract schema and compatibility policy

Generated machine-readable agent contracts carry an explicit SemVer `schemaVersion` and a deterministic SHA-256 `configHash` so tools and coding agents never guess unsupported formats or act on stale configuration.

> Implementation: [`tooling/agent-contract.ts`](../../tooling/agent-contract.ts) (shared across agent workflows and future upgrade checks).

## Current schema version

- **Current `AGENT_CONTRACT_SCHEMA_VERSION`:** `1.0.0`

## Compatibility policy

| Change type | Version bump | Agent behavior |
| --- | --- | --- |
| Clarifications or optional additive fields | `PATCH` / `MINOR` (same `MAJOR`) | Accepted if `configHash` matches the current configuration. |
| Breaking field rename, removal, or semantic change | `MAJOR` | `checkAgentContract` returns `status: 'unsupported-version'` (`ok: false`) without throwing or guessing. |

## Staleness detection

`checkAgentContract` canonicalizes object keys before hashing with SHA-256, so identical configs always produce identical hashes regardless of key order.

| Status | `ok` | Meaning |
| --- | --- | --- |
| `fresh` | `true` | Major version is supported and `configHash` matches the current config payload. |
| `stale` | `false` | Major version is supported, but the config payload has changed since the contract was generated. |
| `unsupported-version` | `false` | Contract major version differs from the supported major version. |

## Verify a generated contract

```sh
node tooling/agent-contract.ts --contract <contract.json> --config <config.json>
```

When the command reports `stale` or `unsupported-version`, regenerate the contract from the current `figatellultimate.config.ts` and schemas with `buildAgentContract`, commit the refreshed file, and re-run the check.
