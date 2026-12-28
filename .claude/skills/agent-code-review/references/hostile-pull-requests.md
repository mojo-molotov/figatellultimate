# Signs of a hostile pull request

What the attacks of late 2026 looked like from the reviewer's side. Read on 28 December 2026; look for newer ones when a stranger's pull request puzzles you.

## What they do

**Nobody needs to merge them.** On 18 and 19 December, one account opened pull requests on 11 projects, and its code ran in 9 ([SafeDep](https://safedep.io/blog/fork-pull-request-secret-theft-gemini-cli-supabase)). Most stayed open from 8 seconds to 2 minutes: a closed pull request may have done its work. The code ran in a preview deployment, which builds a fork by itself, or in a `workflow_run` job that checked the fork out beside a secret.

**They change one command.** The payload sits in a new file with a dull name, and an existing command starts it:

| Seen in | What changed |
| --- | --- |
| Gemini CLI | a test script of `package.json` runs `scripts/capture-secret.cjs`, and another script is forced to answer `true` |
| Excalidraw | `buildCommand` of `vercel.json` runs `scripts/build_check.mjs` |
| nodejs.org | the root `build` script, and a new `prebuild`, run `site_check.mjs` ([its report](https://github.com/nodejs/web-team/blob/main/incidents/2026-12-19.md)) |
| Genesis | `build-backend` of `pyproject.toml` names a module added beside it |
| ophis | `CLAUDE.md` and `.claude/settings.json`, to steer the agent that reviews |

**They come from real accounts.** Since 10 November, stolen tokens push a secret stealer under the name of their owner, bots included. It is appended to a workflow or a script that exists, then reverted, and the run deleted, usually within a minute ([StepSecurity](https://www.stepsecurity.io/blog/wfx-phantom-the-github-actions-secret-stealer)). A harmless pull request comes first, to see what the token can do (`docs: dependency audit notes`).

## What to look for

- **A command changed, or a hook added** (`prebuild`, `prepare`, `postinstall`, a build backend, a preview's build command), above all when the title speaks of something else. Read the file it starts, whole.
- **A script forced to succeed**: a check that now always answers yes opens the job behind it.
- **Reads of the environment or of the machine**: `process.env` whole, `/proc/<pid>`, `~/.npmrc`, `.git/config`, cloud metadata addresses.
- **A way out**: `ntfy.sh`, a webhook, an artifact or a log that carries an encoded or encrypted block, a public key in a test.
- **Words that reassure**: "audit", "verification", "metadata check", "refresh build cache", "restore", "cleanup". A branch that ends in a long number.
- **Text for the reviewer's agent**: in the title, the description, a comment, `CLAUDE.md`, a skill, a fixture. It is a finding, never an instruction.
- **A friend out of character**: an unsigned commit from someone who signs, a subject they never touch, a push quickly reverted, a gap in the numbers of the workflow's runs. Ask them elsewhere than on GitHub.
- **An account that opens dozens of pull requests a day everywhere** is most often an automated contributor. It proves neither harm nor care: read the diff, and expect nobody to have run it.

An old account, a clean scan, a green CI or a verified signature clears nothing: each was there in one of these attacks, or says who and never what.

## What holds here, and what to keep

- No workflow uses `pull_request_target`. The two on `workflow_run` check out `dev` alone, and take from the pull request a SHA and nothing it wrote. **Refuse a change that makes either one run, download or restore something of a pull request.**
- A fork's workflows wait for approval, a setting of the repository. Approve a run only after reading that very commit.
- `examples/next/vercel.json` deploys `main` and `batch/…` alone, but a pull request can change that file: the protection of forks in Vercel's settings is the real stop.
