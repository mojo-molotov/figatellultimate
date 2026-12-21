---
'@figatellultimate/cli': patch
---

Harden Windows `cmd.exe` argument quoting in `windowsCommandLine` by removing `%` from the unquoted allowlist and escaping `%` inside quoted arguments.
