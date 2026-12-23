---
name: accessible-interaction
description: The accessibility faults met in figatellultimate's components and reports, and what must be tried by hand. Use this skill whenever building or changing a UI component, an interactive report, a navigation control, focus handling, or keyboard and screen-reader behavior.
---

# Accessible interaction

- **A button that disables itself drops the focus.** At the last zoom level, `disabled` sent the focus to `<body>`, out of the dialog and its Tab trap. Mark the bound with `aria-disabled`, dim it, and let the click do nothing.
- **So does a control that leaves the page as it is used.** On a phone, the pagination's link to the first page made the list load on scroll and removed the pagination, the focused link with it. Follow each control to every state it leads to, and read `document.activeElement` there.
- **A focus moved by code scrolls the page to it.** The blog's heading, focused when the folders replaced the filtered posts, undid the place Forward had just restored. Pass `{ preventScroll: true }`, unless going there is the point.
- **Look at it in both brightnesses, on a narrow screen and in forced colors**, which erase backgrounds: `axe-core` sees none of the three.
- **Say what was not tried**: a real screen reader and a real phone are the user's to try, and are never reported as done.
- **Try hard content, not only the example's:** a title of 120 characters, a long address or word with no space, French text a third longer than English, a list with 0, 1 and 100 items, the sentence that counts them (a first build read `1 entries`), a wide table, a very wide and a very tall image, an entry without image, tags nor description.
- **What a script replaces is hidden only where scripts run.** On a phone, a style hid the pagination that scrolling replaces before the script had started, so without scripts the rest of the list was out of reach. Put such a rule in `@media (scripting: enabled)`, and open the page once with `javaScriptEnabled: false`. Then look at each control that is left: that rule, written for the pagination's links, also uncovered a page select and a button that only a script answers. Those go under `@media (scripting: none)`.

For the custom dashboards and their charts, read `report-dashboards` (`.claude/skills/report-dashboards/SKILL.md`).
