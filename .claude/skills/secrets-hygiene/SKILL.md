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

## Check with synthetic markers

Before content from a session or a machine leaves it (an export, a trial, a report), seed its input with a made-up private path (`/Users/SYNTHETIC_PRIVATE_USER/secret-workspace`) and token (`SYNTH_TOKEN_DO_NOT_LEAK_0000`), then search the exported prompts, the reports, the artifacts and the pull request's diff: neither may appear outside the disposable input.

## Related skills

- Read `workflow-security` (`.claude/skills/workflow-security/SKILL.md`) for GitHub Actions permissions, action pinning, and untrusted input rules.
