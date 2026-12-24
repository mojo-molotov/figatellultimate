---
name: short-commands
description: Show a person what is about to run on their machine, so that they can read it first, review it with you, and copy the command whole. Use this skill whenever the user has something to type or to paste - a script written for them, an installation, a sign-in, a setting only they may change, a `!` command, a prompt or a message they asked for - and whenever you are about to start a script that comes from the internet yourself, such as an installer, a package's build script or a tool never run here, before writing that message or running that command.
---

# Short commands

What runs on a person's machine runs with their rights. They must see it, be able to read it, get help to understand it, and copy it whole.

## The notice

It is framed and stands out, just above the command, never a sentence lost in the text:

| ℹ️ **READ IT FIRST** |
| --- |
| In your own terminal, before anything runs: **`cat .tmp/<name>.sh`** |
| Too long, or unclear? Say **"review it with me"**: I explain it step by step, with diagrams, and zoom in on any part. |

Both lines are always there: the exact command that shows the script, and the offer to review it together. Give the notice **every time**, for a script already run as well: it may have changed since, and then say what did. Where the machine has no `cat`, name what it has (`less`, `Get-Content`).

It is due in two cases:

- **They run it**: a script written for them.
- **You run it, and it brings a script from the internet**: an installer, a package's build script, a tool never run here. The notice comes **before** the command, in a message that ends the turn, and you start nothing until they say yes. A guard's question comes too late to read a script, and shows only the command.

A command whose whole text is on the line, and which starts no script, needs no notice: they have already read it.

## The message

1. **What it does**, in one or two sentences: what changes, and how to undo it when it can be undone.
2. **The notice.**
3. **The command, alone and last**, in a block of its own. When you are the one to run it, the question that asks for their yes takes this place, and names the command.
4. **Then stop.** The turn ends there. What they type waits in the queue while the work goes on, and what is written after pushes the command out of sight: people have had to ask for one again. The work resumes at their answer, or when a task in the background ends.

A command is never announced without being given. Two commands to type are two messages, unless the second is a single word that finishes the first (`/reload-plugins`): then it is named before the command.

A text to copy (a prompt, a message) follows the same rule, without the notice: the text in a block, last, then stop.

## The command

- **One line, 60 characters at most.** One of 170, with two whole paths, scrolled inside a box and could not be copied.
- **Longer, it becomes a script**, and the person types its name: `! sh .tmp/<name>.sh`. In Claude Code, `!` runs it in the session and its output joins the conversation.
- **Never `!` for a secret.** A password, a key or a code is typed in the system's own window, or in a terminal of theirs, never where an agent reads.
- The path is relative to the folder where they are. Try the command from there, or say that it was not tried.

## A script written for them

It is written to be read by the person who will run it:

- in `.tmp/`, which git ignores: check it (`git check-ignore .tmp/<name>.sh`), and never push it;
- a first line that says what it does and who runs it, then short steps, with a comment where a step would surprise;
- `set -e`, and a check before the first change: nothing is half done when something is missing;
- nothing hidden: no encoding, no download run at once, no secret, no other script that the notice does not name;
- safe to run twice;
- a last line that says what was done, and what to type next.

Check its syntax with `sh -n`, and what it will put in place with its own tests, before giving it. Do not change it once it was given, or give the notice again and say what changed.

## A script from the internet

1. **Download it without running it**, into a new empty folder, and note its exact source and version. For a skill, a plugin, an MCP server or a hook, follow [agent-code-review](../agent-code-review/SKILL.md); for a package's build script, [dependency-gate](../dependency-gate/SKILL.md).
2. **Read it whole**, then say in a few lines what it does, what it reaches, and what you could not read. "I scanned it" is not "I read it".
3. **Give the notice with the path of that copy.** With several files, name the one that starts, say how many others it calls, and give the command that lists them.
4. **After their yes, run that copy**, never a new download: what the address serves may have changed. An installer that downloads more by itself is said so in the message: that part was not read.

## When they ask for a review

They ran `cat`, and it was too long or made no sense. That is a good reason to stop, never one to hurry them. Nothing runs during the review.

1. **The whole path first, in one ASCII diagram** of 76 columns at most, with a title: who starts it, what it downloads, what it writes and where, what it can reach, what stays afterwards. Number the parts worth a closer look, `[1]`, `[2]`, in the left margin.
2. **Then the script, in the order it runs**, a few lines at a time, with their line numbers so that they can follow in their own terminal: what these lines do, in plain words, and what would go wrong without them. Explain a command the first time it appears.
3. **A smaller diagram for the part that raises the most doubt**, none for form. Mark what you checked and what you only suppose.
4. **End with one question, then the list to zoom in**: one line per number, its name and where it stands. When they give a number, draw that part alone, in more detail, number its own parts, and end with the same list.
5. **Say what is wrong when something is.** Correct a script of yours, say what changed, and give the notice again. For one from elsewhere, advise against it and offer another way.
6. When they are satisfied, give the notice and the command again, last. When they are not, the answer is no, and the work goes on without it.

In Claude Code, `/afk consider` starts the same review for a command the guard has just stopped.

## What it does not allow

- A script is not a way round a refusal. When a guard, a hook or the user stopped a command, the script that holds it says so in the message, and only the person decides to run it.
- When the user is away, nothing waits for them on the screen: write the command, with its notice, where what waits for them is kept, start nothing from the internet, and go on with something else.

## Example

> It puts version 0.10.1 of the extension in place; the former one stays in `.tmp/`. Then type `/reload-plugins`.
>
> | ℹ️ **READ IT FIRST** |
> | --- |
> | In your own terminal, before anything runs: **`cat .tmp/afk.sh`** |
> | Too long, or unclear? Say **"review it with me"**: I explain it step by step, with diagrams, and zoom in on any part. |
>
> `! sh .tmp/afk.sh`
