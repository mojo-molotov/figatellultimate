# The guard for your machine

A hook that reads each shell command your agent is about to run. When one installs a skill, a plugin or an MCP server, or runs a download nobody has read, it stops there until you have looked at the source. It says nothing the rest of the time, and nothing is sent anywhere.

It is optional and nobody else can turn it on for you: opening this repository starts nothing.

## Install it with your agent

Paste this into your agent, from an up-to-date clone of `dev` (never from the branch of a pull request):

```text
Install this repository's agent guard on my machine, for the coding agents I use.

1. Check that the current branch is dev, without local changes, and up to date with origin. Otherwise stop and tell me.
2. Read tooling/agent-guard.ts, tooling/agent-guard-install.ts and the modules of tooling/agent-guard-mod/ (they run inside Claude Code) whole. Tell me in a few lines what they do, which files outside the repository they change, and anything that looks wrong. Give me the command that shows each one in my own terminal, and offer to review them with me, step by step and with diagrams. Run nothing yet.
3. Ask me which of these I use: claude, codex, grok, cursor, gemini, copilot.
4. Run "pnpm guard:agents <the tools>", which writes nothing, and show me the files it would change.
5. Wait for my yes, then run the same command with --write.
6. Tell me what is left for me to do by hand, and how to remove it.
```

## Install it yourself

| ℹ️ **READ IT FIRST** |
| --- |
| In your own terminal, before anything runs: **`cat tooling/agent-guard*.ts tooling/agent-guard-mod/*.ts`** |
| Too long, or unclear? Tell your agent **"review it with me"**: it explains them step by step, with diagrams, and zooms in on any part. |

```sh
pnpm guard:agents claude codex           # what would change, nothing written
pnpm guard:agents claude codex --write
```

It copies the guard to `~/.agent-guard/` and adds one hook to the file of each tool. What you had there stays, and the file as it was is kept beside it, ending in `.before-agent-guard`.

| Tool | File completed | When it finds something | Left for you |
| --- | --- | --- | --- |
| Claude Code | `~/.claude/settings.json` | asks you | type the line it prints, for [`/afk`](#when-you-are-away) |
| Grok | the same: it reads Claude Code's hooks | asks you | trust the folder, or Grok runs no hook in it |
| Cursor | the same: it reads Claude Code's hooks | refuses, since Cursor runs a command whose hook asks | leave its import of third-party settings on, as it is at first |
| Codex | `~/.codex/hooks.json` | refuses, since Codex runs a command whose hook asks | approve it once: `/hooks` |
| Gemini CLI | `~/.gemini/settings.json` | refuses: it knows no such question | nothing |
| Copilot CLI | `~/.copilot/hooks/agent-guard.json` | asks you, or refuses when it works alone | nothing |

The shapes for Gemini and Copilot come from [their](https://geminicli.com/docs/hooks/reference/) [documentation](https://docs.github.com/en/copilot/reference/hooks-configuration), read on 2026-12-22, and were not tried in the tools. Cursor's comes from [its page](https://cursor.com/docs/agent/hooks) and [the one on Claude Code's hooks](https://cursor.com/docs/reference/third-party-hooks), read on 2026-12-24, and was not tried there either.

**Check it** by asking your agent to run `claude mcp add guard-test -- true`: it must be stopped. If you are asked, answer no.

**Update it** by running the command again after a `git pull`: the copy never follows the repository by itself. It is plain JavaScript, run by the Node of the folder you are in, 20 or later. The installed guard stops an agent that updates it, since a branch could bring a weaker one: do it from `dev`, and say yes or type it yourself.

**Remove it** by deleting `~/.agent-guard/`, the hook that names it in the file of each tool, and by typing `/plugin uninstall afk` in Claude Code.

## When you are away

In Claude Code, type `/afk on` before you leave and `/afk off` when you are back; `/afk` alone says where it stands. It answers at once, even while Claude works, and a reminder stays under the prompt while the mode is on. Claude cannot start it: only your own Enter, in this terminal, does.

To have it, type in Claude Code the line that the guard's installation prints, once:

```text
/plugin install afk --marketplace <your home>/.agent-guard/claude
```

It loads the copy on your machine, which you can read there, and nothing from the network. Without a recent Claude Code, or in any other tool, use a terminal, from the clone:

```sh
pnpm guard:agents afk on    # before you leave
pnpm guard:agents afk off   # when you are back
```

Turning it on, and off again, asks who you are, in a window of the system: Touch ID or the session's password on a Mac, Windows Hello (face, fingerprint or PIN) on Windows, polkit's window on a Linux desktop, which wants an administrator's password. **Type a password in that window only, never in a terminal nor in a conversation**: the guard receives one word, recognized or not. Cancel, and the mode stays as it was. Asked for the mode it is already in, it answers `Already on.` or `Already off.` and opens no window.

Without any of these (no Windows Hello, a server, WSL), the command says so and changes nothing. In a terminal of yours, `touch ~/.agent-guard/afk` turns it on and `rm ~/.agent-guard/afk` turns it off. A mode turned on through the window holds without that file: end it at that window. When the machine has none any more (you came back over SSH), remove the journal with it, and the list of what was refused: `rm ~/.agent-guard/afk ~/.agent-guard/afk.log`.

While it is on, the guard refuses where it would have asked, in every tool, and refuses as well what cannot be undone: a forced push, a publication, the deletion of a repository. The agent is told to write the command down for your return. Type it yourself: saying that you leave changes nothing, and an agent that tries to switch it is stopped. If the file of the mode disappears, the mode holds, and `/afk off` tells you.

### What waits for you

In Claude Code, a question or a plan to approve would have stopped the work until your return. It is refused, Claude takes the sound default, and the question waits in a file of yours, under "Waiting for the user".

- **Which file**: the first `/afk` finds a to-do file at the root that git ignores, or makes an `AFK.md` and has git ignore it on your machine only. Outside a repository it is `~/.agent-guard/questions.md`. `/afk setup` changes it. A file that git tracks is refused, since your questions would be pushed.
- **`/afk off`** says how long you were away, how many commands were refused, and how many choices wait.
- **`/afk consider`** has Claude explain before you decide: first the command it was just stopped on, then each choice that waits, one at a time, with diagrams whose numbered parts you can ask to see closer. Say no to the guard's question first, then type it.

## When it stops you

The guard's question shows the command, not the script behind it. Before that question, your agent owes you a notice, `READ IT FIRST`: how to read the script it is about to start, and the offer to review it with you. Without one, say no and ask for it.

- **You do not know what to answer**: say no, then type `/afk consider` in Claude Code, or ask your agent what the command does.
- **You were about to install something**: follow [the review](../SKILL.md#before-installing), then answer yes, or run the command yourself where the tool refused it.
- **Nothing was being installed**: say no, and open an issue with the command. It is a case for the table of `tooling/__tests__/agent-guard.test.ts`. An agent never rewords a real install to get past the guard.

## What it does not see

It promises two things: to stop the install commands of the tools it knows, and a script fetched and run by the same command, as a page tells you to paste them. A list of forbidden commands never ends, so a disguise or a program it does not know is out of its reach, and such a gap is not a bug.

A script that installs, a command built from variables, an ordinary `npm install`, a settings file edited without the shell, and what you type yourself in a terminal all pass. The review is the protection; the guard catches the moment it was forgotten.
