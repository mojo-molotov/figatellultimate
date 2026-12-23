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
- **What turns into a button asks where its author may put it.** An article's image becomes a button that enlarges it; written as a link (`[![Map](/map.png)](https://…)`), it was a button in a link, and took its click. For each element of an article that a component replaces, try it in a link, a heading, a table's cell and a callout.
- **What a script replaces is hidden only where scripts run.** On a phone, a style hid the pagination that scrolling replaces before the script had started, so without scripts the rest of the list was out of reach. Put such a rule in `@media (scripting: enabled)`, and open the page once with `javaScriptEnabled: false`. Then look at each control that is left: that rule, written for the pagination's links, also uncovered a page select and a button that only a script answers. Those go under `@media (scripting: none)`.
- **Choose a control's place on the real page, with three answers to one question.** The share button had sat under the related posts, against the footer, beside nothing it acts on. Three places drawn on a real article, on a phone and a desktop, settled it in one look: at the end of the date's line, it needs no row, shows as the page opens, and is the same everywhere. Ask first what the control acts on, then where that already has an empty end.
- **An inline link is as tall as its letters, not as its line.** A breadcrumb's links measured 17 px on a line of 22: a padding reckoned from the line left them at 23.4, under the 24 a finger needs. Read the box in the browser, and give an inline link its height by a block padding, which moves nothing around it.
- **A label that changes as the page hydrates must not change the room it takes.** "Copy link" is prerendered and becomes "Share" on a phone: the longer one wrapped the date onto a second line, and the article would have moved by 14 px. Measure the prerendered state and the hydrated one, at 320 and 390 px, with `layout-shift` observed.

For the custom dashboards and their charts, read `report-dashboards` (`.claude/skills/report-dashboards/SKILL.md`).
