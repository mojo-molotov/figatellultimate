---
name: short-commands
description: Give a person a command to type, or a text to copy, so that they see it, can read what it runs, and can copy it whole. Use this skill whenever the user has something to type or to paste - a script written for them, an installation, a sign-in, a setting only they may change, a `!` command, a prompt or a message they asked for - before writing that message, and whenever a command would be longer than one line of a terminal.
---

# Short commands

What a person types runs with their rights. They must see it, be able to read it, and copy it whole.

## The message

1. **What it does**, in one or two sentences: what changes, and how to undo it when it can be undone.
2. **The notice**, when the command starts a script. It is framed and stands out, never a sentence lost in the text:

   | ℹ️ **READ IT FIRST** |
   | --- |
   | You can read this script in your own terminal before running it: |
   | **`cat .tmp/<name>.sh`** |

   Give it **every time**, for a script already run as well: it may have changed since, and then say what did. `cat` is one way; name another when the machine has no `cat`.
3. **The command, alone and last**, in a block of its own.
4. **Then stop.** The turn ends there. What they type waits in the queue while the work goes on, and what is written after pushes the command out of sight: people have had to ask for one again. The work resumes at their answer, or when a task in the background ends.

A command is never announced without being given. Two commands to type are two messages, unless the second is a single word that finishes the first (`/reload-plugins`): then it is named before the command.

A text to copy (a prompt, a message) follows the same rule, without the notice: the text in a block, last, then stop.

## The command

- **One line, 60 characters at most.** One of 170, with two whole paths, scrolled inside a box and could not be copied.
- **Longer, it becomes a script**, and the person types its name: `! sh .tmp/<name>.sh`. In Claude Code, `!` runs it in the session and its output joins the conversation.
- **Never `!` for a secret.** A password, a key or a code is typed in the system's own window, or in a terminal of theirs, never where an agent reads.
- The path is relative to the folder where they are. Try the command from there, or say that it was not tried.

## The script

It is written to be read by the person who will run it:

- in `.tmp/`, which git ignores: check it (`git check-ignore .tmp/<name>.sh`), and never push it;
- a first line that says what it does and who runs it, then short steps, with a comment where a step would surprise;
- `set -e`, and a check before the first change: nothing is half done when something is missing;
- nothing hidden: no encoding, no download run at once, no secret, no other script that the notice does not name;
- safe to run twice;
- a last line that says what was done, and what to type next.

Check its syntax with `sh -n`, and what it will put in place with its own tests, before giving it. Do not change it once it was given, or give the notice again and say what changed.

## What it does not allow

- A script is not a way round a refusal. When a guard, a hook or the user stopped a command, the script that holds it says so in the message, and only the person decides to run it.
- When the user is away, nothing waits for them on the screen: write the command, with its notice, where what waits for them is kept, and go on with something else.

## Example

> It puts version 0.10.1 of the extension in place; the former one stays in `.tmp/`. Then type `/reload-plugins`.
>
> | ℹ️ **READ IT FIRST** |
> | --- |
> | You can read this script in your own terminal before running it: |
> | **`cat .tmp/afk.sh`** |
>
> `! sh .tmp/afk.sh`
