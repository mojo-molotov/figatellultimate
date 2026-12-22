---
name: accessible-interaction
description: The accessibility faults met in figatellultimate's components and reports, and what must be tried by hand. Use this skill whenever building or changing a UI component, an interactive report, a navigation control, focus handling, or keyboard and screen-reader behavior.
---

# Accessible interaction

- **A button that disables itself drops the focus.** At the last zoom level, `disabled` sent the focus to `<body>`, out of the dialog and its Tab trap. Mark the bound with `aria-disabled`, dim it, and let the click do nothing.
- **Look at it in both brightnesses, on a narrow screen and in forced colors**, which erase backgrounds: `axe-core` sees none of the three.
- **Say what was not tried**: a real screen reader and a real phone are the user's to try, and are never reported as done.

For the custom dashboards and their charts, read `report-dashboards` (`.claude/skills/report-dashboards/SKILL.md`).
