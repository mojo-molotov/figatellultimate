---
name: secrets-hygiene
description: Use this skill whenever handling logs, CI artifacts, generated reports, benchmark outputs, test fixtures, or published package contents to prevent leaking secrets or private paths.
---

# Secrets Hygiene

Prevent tokens, credentials, and private local context from leaving the machine or entering published artifacts.

## Rules

1. **Never print secrets or raw environment maps:** redact credentials before logging, throwing diagnostics, or writing test/CI output.
2. **Keep secrets out of committed files:** never store real tokens, keys, or private host paths in fixtures, snapshots, or examples; use obvious synthetic markers in tests.
3. **Inspect generated artifacts before publication:** verify package contents (`tooling/release/check-tarballs.mts`), license metadata (`tooling/licenses.ts`), SBOM output (`tooling/release/sbom.mts`), and report/benchmark artifacts before publishing or uploading.
4. **Treat any exposed secret as compromised:** rotate and revoke immediately; removing it from the latest commit is not sufficient.
5. **Document data flow for local tools and pilots:** when a script or agent workflow extracts local logs or session history into temporary worktrees or prompts, state what leaves the machine, who receives it, and how it is retained or deleted.

## Related skills

- Read `workflow-security` (`.claude/skills/workflow-security/SKILL.md`) for GitHub Actions permissions, action pinning, and untrusted input rules.
