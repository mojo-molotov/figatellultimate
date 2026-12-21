# Authoring components design

Design principles for reusable MDX authoring components (callouts, tabs, steps, cards) shipped with `@figatellultimate/ui` (`#363`).

## Principles

- **Semantic HTML first:** callouts, tabs, and step lists degrade cleanly to readable headings/lists without JavaScript.
- **Keyboard & screen-reader support:** interactive components (tabs, disclosures) expose proper ARIA roles, focus states, and arrow-key navigation.
- **Theme tokens only:** style with existing palette tokens and slots so custom themes never fight hard-coded colors.
- **Minimal API surface:** keep props small, typed, and consistent with existing `@figatellultimate/ui` conventions; document breaking slot/token changes as major changesets.
