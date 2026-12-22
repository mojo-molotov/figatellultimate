---
name: secrets-hygiene
description: Use this skill whenever handling logs, CI artifacts, generated reports, benchmark outputs, test fixtures, or published package contents to prevent leaking secrets or private paths.
---

# Secrets Hygiene

Prevent tokens, credentials, and private local context from leaving the machine or entering published artifacts.

## Rules

1. **Never print secrets or raw environment maps:** redact credentials before logging, throwing diagnostics, or writing test/CI output.
2. **Keep secrets out of committed files:** never store real tokens, keys, or private host paths in fixtures, snapshots, or examples; use obvious synthetic markers in tests.
   - **A file that may hold a key is closed again at each write.** `writeFileSync`'s `mode` only applies to a file it creates: the copy the guard's installer keeps of a tool's settings stayed readable by everyone when an older one was there. Follow it with `chmodSync(file, 0o600)`.
3. **Inspect generated artifacts before publication:** verify package contents (`tooling/release/check-tarballs.mts`), license metadata (`tooling/licenses.ts`), SBOM output (`tooling/release/sbom.mts`), and report/benchmark artifacts before publishing or uploading.
4. **Treat any exposed secret as compromised:** rotate and revoke immediately; removing it from the latest commit is not sufficient.
5. **Separate processing confidentiality from storage and logging:** a model provider's confidential-inference claim protects data only while processed inside the enclave or trusted VM; it does not cover local logs, exported prompts, CI artifacts, or endpoint retention. Verify provider documentation for each endpoint independently.

## Sanitized data-flow trace for the `#464` skill-distill pilot

Before running any session-extraction pilot (such as `#464`), trace and verify every hop:

| Stage | Data leaving or stored | Recipient | Retention / deletion |
| --- | --- | --- | --- |
| Local logs / run dir | Raw session transcripts, environment context, absolute paths (ignored locally) | Local disk only | Never committed; delete after extraction |
| Sanitized prompt input | Redacted task description + disposable fixture (no tokens, no personal paths) | Selected model provider | Subject to provider zero-retention or documented window |
| Temporary worktrees | Isolated clean checkout of reference revision (no push/publish permissions) | Local disk only | Remove immediately after trial completes |
| Trial outputs | Pass/fail counts, elapsed time, failure modes (no raw transcripts) | Local run dir → sanitized summary | Keep only aggregated evidence; discard raw logs |
| PR evidence | Sanitized summary, metrics, and decision | Public GitHub repository | Permanent — must contain zero secrets or private paths |

### Synthetic marker verification

Seed a harmless synthetic private path (e.g., `/Users/SYNTHETIC_PRIVATE_USER/secret-workspace`) and a synthetic token (e.g., `SYNTH_TOKEN_DO_NOT_LEAK_0000`) in the test input before running an extraction or trial, then grep exported prompts, generated reports, benchmark artifacts, and the PR diff to verify **neither marker appears** anywhere outside the disposable local input.

## Related skills

- Read `workflow-security` (`.claude/skills/workflow-security/SKILL.md`) for GitHub Actions permissions, action pinning, and untrusted input rules.
