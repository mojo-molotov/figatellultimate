# The one fact a risky change is safe because of

For a change to a public contract, a cache, a parser, the handling of paths, or a helper that several modules share. Not for a line of documentation.

Name the one or two facts that make the change safe, each in a sentence that could be false, then **prove them by running code**. A list of callers is no proof, and neither is an explanation that sounds right.

## How far it is proved

Go as far down as is cheap, and say where you stopped:

1. You said so: worth nothing alone.
2. You point at the `file:line`, or at a library's source.
3. You walked through the failure step by step, and it cannot be reached.
4. You ran a script or a test that calls the real code, and that fails loudly if the fact is false.
5. You reproduced it in the running application (`examples/next`).

A fact that cannot be proved is written **`unproven`**, and the change is not ready.

**Try the proof itself first**: a case known to be right must pass, and the code broken on purpose must fail. A script that compared the link checker with Chromium first reported 21 differences. The browser had not finished moving, and even the plainest anchor "failed": the script was wrong, not the checker.

## In the pull request

- **What it does**: what changed, and what the diff does not show.
- **The one fact it is safe because of**: the sentence, the step reached, and the command with its output, or `unproven`.
- **Risks**: how it breaks, `file:line`, how likely and how bad, how to check.
- **Cleared**: what was checked, and why it is safe.
- **Before you merge**: the cheapest test that would catch the real fault.
