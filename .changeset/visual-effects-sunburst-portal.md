---
'@figatellultimate/visual-effects': patch
---

Initialize sunburst `opacity` and `scale` to `0` before setting `data-active` to prevent a 1-frame flash on reactivation, and portal `confetti-viewport` to `document.body` so transformed or contained ancestors do not clip confetti.
