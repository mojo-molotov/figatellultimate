---
'@figatellultimate/ui': patch
---

The language menu loads when the reader reaches its button, instead of on every page: a page ships only the button, without the library that places the menu. If the menu cannot load, its links show as a plain list. The list scrolls and closes on selection, Escape or an outside press. Moving away while the menu loads cancels the opening.
