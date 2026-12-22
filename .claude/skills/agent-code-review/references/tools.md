# What each tool reads and runs

Read in the official documentation on 2026-12-22. These tools change every month: check the page before relying on a line.

| Tool | Instructions it reads here | Project skills | Run or loaded from the project | Commands to review first |
| --- | --- | --- | --- | --- |
| Claude Code | `CLAUDE.md`; `AGENTS.md` only without one ([memory](https://code.claude.com/docs/en/memory)) | `.claude/skills` | hooks and helpers of `.claude/settings.json`, `.mcp.json`, a skill's own `hooks` and `allowed-tools` ([what runs before trust](https://code.claude.com/docs/en/permissions#what-runs-before-you-trust-a-folder)) | `claude mcp add`, `claude plugin install`, `/plugin` |
| Codex | `AGENTS.md`, 32 KiB in all by default ([guide](https://developers.openai.com/codex/guides/agents-md)) | `.agents/skills`, which this repository has not | `.codex/` once the project is trusted, each hook once approved with `/hooks` ([hooks](https://developers.openai.com/codex/hooks)) | `codex mcp add`, `codex plugin add`, `$skill-installer` |
| Copilot | `AGENTS.md`, or a `CLAUDE.md` at the root ([instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)) | `.github/skills`, `.claude/skills`, `.agents/skills` | what `.github/` holds for it | `gh skill install` |
| Cursor | `AGENTS.md`, `.cursor/rules` ([rules](https://cursor.com/docs/context/rules)) | `.agents/skills`, `.cursor/skills` | `.cursor/` | plugins, MCP servers |
| Gemini CLI | `GEMINI.md`, or the names given in its settings ([context](https://geminicli.com/docs/cli/gemini-md/)) | `.agents/skills`, `.gemini/skills` | `.gemini/` in a trusted folder | extensions, skills, MCP servers |
| Grok | `AGENTS.md` | `.grok/skills`, and those of the other tools | `.grok/`, and Claude's hooks, in a trusted folder | `grok mcp add`, `grok plugin install` |

For all of them: `npx skills add` or `update`, a script piped into a shell, and a `git clone` into a folder of skills.

- **Gemini CLI** reads our rules once told to: `{ "context": { "fileName": ["AGENTS.md", "GEMINI.md"] } }` in your own `~/.gemini/settings.json`.
- **No `.agents/skills` folder or link here**: a second copy would drift, a link does not survive every Windows clone, and a tool that reads both places would list each skill twice. `AGENTS.md` sends to the files.
- **A tool set to approve everything** makes rule 5 empty: whatever its name, turn that mode off in this repository, or work in a container without your credentials.
- **A hook on your machine helps, and does not replace the review**: [guard.md](guard.md) installs ours. It knows the usual commands, not a copy into a folder of skills.
