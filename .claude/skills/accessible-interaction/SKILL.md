---
name: accessible-interaction
description: Use this skill whenever building or modifying UI components, interactive reports, navigation controls, focus handling, or keyboard/screen-reader behavior.
---

# Accessible Interaction

Make every interactive experience operable by keyboard, touch, and assistive technologies across themes and viewports.

## Rules

1. **Use semantic HTML and native controls first:** prefer `<button>`, `<a>`, `<details>`, `<label>`, and native inputs over custom ARIA widgets.
2. **Cover every input and sensory mode:** verify keyboard navigation, visible focus, touch target sizing, screen-reader names/announcements, contrast, and `prefers-reduced-motion`.
   - **A button that disables itself drops the focus.** At the last zoom level, `disabled` sent the focus to `<body>`, out of the dialog and its Tab trap. Mark the bound with `aria-disabled`, dim it, and let the click do nothing.
   - **So does a control that leaves the page as it is used.** On a phone, the pagination's link to the first page made the list load on scroll and removed the pagination, the focused link with it. Follow each control to every state it leads to, and read `document.activeElement` there.
   - **A focus moved by code scrolls the page to it.** The blog's heading, focused when the folders replaced the filtered posts, undid the place Forward had just restored. Pass `{ preventScroll: true }`, unless going there is the point.
   - **What a script replaces is hidden only where scripts run.** On a phone, a style hid the pagination that scrolling replaces before the script had started, so without scripts the rest of the list was out of reach. Put such a rule in `@media (scripting: enabled)`, and open the page once with `javaScriptEnabled: false`. Then look at each control that is left: that rule, written for the pagination's links, also uncovered a page select and a button that only a script answers. Those go under `@media (scripting: none)`.
3. **Never rely on color, hover, or geometry alone:** pair status colors and chart series with text labels, patterns, or accessible tables.
4. **Verify light and dark themes plus responsive layouts:** check contrast and readability in both themes and narrow mobile viewports.
   - **With hard content, not only the example's:** a title of 120 characters, a long address or word with no space, French text a third longer than English, a list with 0, 1 and 100 items, a wide table, a very wide and a very tall image, an entry without image, tags nor description.
5. **Pair automation with manual checks:** run `axe-core` and keyboard assertions where applicable, and note what still requires real assistive-technology verification.

## Related skills

- Read `report-dashboards` (`.claude/skills/report-dashboards/SKILL.md`) for accessibility rules specific to custom dashboards and charts.
