---
paths:
  - packages/ui/**
  - packages/themes/**
  - packages/visual-effects/**
  - examples/next/app/**
  - examples/next/components/**
  - tooling/dashboards/**
---

# Accessible interaction & UI

- **Reuse before writing**: search `packages/ui/src` for the behavior first (`grep -rn clipboard packages/ui/src`) and use the site's component as it is: `CodeBlock` for any text to copy, `Accordion`, `ShareButton`, and in the example `CorsicamonBubble` for any speech bubble. A second copy button, with its status line below the text, was once written beside the one that exists.
- **Nothing moves from one choice to the next**: panels that replace each other keep the same title and start their text at the same height; give a title of its own only to the one used differently, on one line at 320 px.
- **Focus preservation**: use `aria-disabled` (never `disabled`) on controls that can become unavailable during interaction; follow every control whose use removes it from the DOM and verify `document.activeElement`; pass `{ preventScroll: true }` on programmatic focus unless scrolling is the goal.
- **Visual & contrast verification**: inspect light/dark modes, narrow widths, and forced colors; `axe-core` `incomplete` over blurs/gradients is not a pass — verify with `examples/next/scripts/browse-contrast.ts`.
- **Screen readers & naming**: hide decorative glyphs (`aria-hidden`); keep button names to visible text and put sort state/next action in description + pre-existing `role="status"`; spell common words out (`Average`, `Performance`, `against`), expand acronyms after their letters (`aria-label="LCP, Largest Contentful Paint"`), keep help buttons to one clear sentence, and verify via `Accessibility.getFullAXTree`.
- **Progressive enhancement & touch**: hide script-replaced controls only inside `@media (scripting: enabled)` and script-only controls under `@media (scripting: none)`; open script-toggled content in `@media print` and without JS; scope sticky `:hover` effects to `@media (hover: hover) and (pointer: fine)`; ensure inline link tap targets >=24 px via block padding; verify zero hydration layout shift at 320/390 px; test long/empty/French content and nested links/headings/tables.
- **Dialog-close hover suppression**: treat result selection in a modal or search dialog as the start of departure — suppress hover/preview side effects on the outgoing view once navigation begins, and restore them cleanly if navigation is cancelled, fails, or returns.
  - Verify both pointer and keyboard selection trigger no stray hover/preview effect during dialog-close overlap, and that dismissing the dialog without navigating leaves hover working afterward.
- **Refs & handlers**: compose own `ref` and event handlers alongside caller props (`useSharedRef`, checked by `tooling/boundaries/own-handlers.ts`); never query the DOM from React components (`figatellultimate/react-no-dom-queries`) or use environment detection (`useSyncExternalStore` instead).
- **Honest scope**: never report a real screen reader or real phone as verified unless the user tested it.

For static graphics, typography, transitions and canvas handoffs, follow the visual checks in `.claude/skills/animation/references/scene-review.md`. See `.claude/skills/animation/SKILL.md` for motion physics and `.claude/skills/report-dashboards/SKILL.md` for CI dashboards.
