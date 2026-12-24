---
name: animation
description: Design, correct and check something that moves on a page, so that it looks like the thing it imitates, survives a click halfway, ends without a jump and stays smooth in the reader's own browser. Use this skill whenever adding or changing an animation, a transition, a scroll effect, a page turn, a decor or an effect of `@figatellultimate/visual-effects`, whenever something flickers, jerks, blinks or jumps at its end, and whenever a remark on a movement comes back after it was tuned.
---

# Animation

Most of it was learned on a page turn built for another documentation site, whose reader still saw it flicker once everything measured well. That case, with its formulas, is in [references/page-turn.md](references/page-turn.md): read it before moving a sheet, a card or anything that bends or folds.

## Before any code: the model

1. **Name the real thing, and what holds it.** Sheets are held by a spine, a door by its hinge, a drawer by its rails. What is fixed is drawn first: pages that each folded along their own line never looked bound, whatever the space between them.
2. **Look for how it really moves**, in a source that measured it, and note what you opened and what you did not.
3. **When the same remark comes back after each new setting, the setting is not the problem: the model is.** Four spacings were tried, from "too tight" to "too wide", before the shared line was found missing. Two tunings that fail are enough to stop tuning.
4. **Show it early.** One element, one movement, then three values side by side for the user to choose. Speed comes last.

## While it moves

- **Move with `transform` and `opacity`.** They can skip layout and paint ([web.dev](https://web.dev/articles/animations-overview)). Chromium also composites `filter` by itself ([Chrome](https://developer.chrome.com/blog/hardware-accelerated-animations)), but a large blur still costs, and other engines have to be measured. A `clip-path`, a gradient driven by a variable, a `background-position` or a size is drawn again at each frame. For shading, fade a fixed gradient.
- **Draw once, before the start.** What is measured, cloned or loaded during the movement drops frames. Layers cost memory: build the ones in view.
- **A click halfway is ordinary use.** Keep a position and a speed for each thing, updated at each frame, rather than a timeline that has to finish. A new destination changes the target. A movement sent back brakes, waits, then leaves: reversed at once, it reads as a bug.
- **Never show the same content twice**, still in one place and moving over itself in another: it seems to shimmer.
- **The last frame is the real page.** Same nodes, same pixels: move what is there rather than draw it again on arrival, and remove a moving part only once nothing of it, nor of its shadow, is visible.
- **A window that resizes, a menu that opens, a page left with Back**: drop the movement and show its end.

## When it does not play

- **Reduced motion, always**: the end state at once, nothing lost with it. `useReducedMotion` of `@figatellultimate/ui` is still until the browser has answered, and `animates` of `@figatellultimate/facets/react` tells the decorative effects whether to play.
- **A touch screen**, for a decorative one. A tablet with a trackpad reports a fine pointer, so try one rather than trust the query.
- **What starts by itself and lasts more than five seconds** beside other content can be paused ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide)). The reports have one `Pause animations` button: a new loop joins it, and never brings its own.
- **It carries no meaning alone.** What it says is also on the page.

## Copies of a live page

An effect that moves a page moves copies of it, and each trap below was met:

- Remove every `id`, and make the whole stage `inert`: no focus, no click, nothing for a screen reader nor for the browser's search ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert)).
- Take the copy before the page changes, at its exact place and width. The original can still move while the animation runs: the copy follows it.
- A style that depends on a parent is lost elsewhere, the size of images first. Images in a copy load eagerly.
- Trim what lies outside the window: an article is easily ten times its height.
- A scrollbar that comes and goes moves the page: reserve its place.

In React, reach the nodes through refs, and keep the copies out of the tree that React owns.

## Check it

**When the reader and the measurement disagree, believe the reader.** Positions were right, final screenshots too, and it still flickered.

1. **Film it**, frame by frame, beside a log of each position. Sort the frames by their timestamp: some arrived out of order, and flashes were chased that existed in the recording alone.
2. **Plant one wrong frame** and see that the check finds it. One that cannot fail proves nothing.
3. **Compare the last frame with the real page**, pixel by pixel.
4. **Read a performance trace** while it moves: no repeated `Paint` for what should only be composited, no long task. Measure alone: several browsers at once make slow frames that nobody sees.
5. **Try the reader's browser**, then the three engines. A decor of the reports jerked in WebKit alone.
6. **Go through the cases**: once, several in a row, both directions, both themes, a click that goes further, one that goes back, three quick clicks, Back and Forward, leaving halfway, the first and the last.
7. **Say what was not seen**: a phone, a browser, a real reader. A formula that was calculated is not an animation that was watched.

A test keeps the logic (the target after a click, the end state, reduced motion), through what the page shows. How it looks is judged by eye, and the user has the last word.
