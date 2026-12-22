---
---

Work on a train already open has its own branches, `wagon/<name>`, which CI lets join a train alone. `tooling/train.ts` boards a pull request, and refuses it when a check is not green or the train is full.
