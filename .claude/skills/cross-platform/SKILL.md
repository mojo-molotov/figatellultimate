---
name: cross-platform
description: What has broken here from one system or machine to the next, and where portability is checked. Use this skill whenever writing a CLI command, a file-system helper, a child process, a script or a test expected to run on Windows, macOS and Linux, or when one fails on a single system.
---

# Cross-platform

- **A tool's output depends on its user's configuration.** With `log.showRoot=false` in a machine's git configuration, `git log` lists no file for a root commit, and the shallow clone warning stayed silent. Pass every option the parsing relies on (`--root`), and have the test's fake answer only when it is passed.
- **Ask git for paths with `-z`.** Without it, a path that holds an accent or a quote comes back quoted and escaped (`"caf\303\251/a.mdx"`), and matches nothing. A site under `clients/Café/` lost the date of every page, without a word. Read them between `\0`, never trimmed, and test one such path in a real repository.
- **A path has two writings on Windows, and a tool may keep either.** `join` gives `\`, TypeScript writes `/`, except for a file an import resolved, whose name it keeps as given. Compared as text, half a package belonged to nobody, and the packages' report found no change in it. Give each path one writing where it comes in (`resolve(path).replaceAll(sep, '/')`), and make what matched nothing an error. A folder written with its final separator shows the same fault on a Mac.
- **Set `maxBuffer` when the output grows with the repository.** Node keeps 1 MiB by default, then kills the command. The build's `git log` reached 822 KB here, its error was caught as "no git", and every modification date would have gone without a word.
- **Windows refuses what other systems allow, even for files that are never written.** Git there rejects a tree path with a quotation mark (`core.protectNTFS=false` when a test needs one), and denies one of two processes writing the same file at once: three pushes to one local repository shared an object, and a test failed one time in many. Give each writer its own file (`receive.unpackLimit=1` keeps a push as a pack) rather than a retry.
- **A person's file keeps what it had.** The repository's own `.gitattributes` gives LF everywhere, so nothing here showed that `figatellultimate add` left a Windows project with files half in CRLF and half in LF, and indented `package.json` anew. What rewrites a file reads its line endings and its indentation first, and a test replays the change on the same project written in the other style.
- **A shell completes files better than a script does.** Offered as words, a folder closed with a space and `my config.ts` became two names. Hand the files over to the shell (`-o default`, `_files`), and press Tab in a real terminal, macOS's bash 3.2 included (`pty` in Python opens one): a test that calls the completion function sees the words, never what the shell writes from them.
- **A failure on one system alone is a real one**, never noise to skip: reproduce it, or say what stops you.
- **Where it is checked:** Linux and Windows at every push (`.github/workflows/ci.yml`), macOS weekly and on demand (`.github/workflows/macos.yml`).
