---
name: animation
description: Design, correct and check something that moves on a page, so that it looks like the thing it imitates, survives a click halfway, ends without a jump and stays smooth in the reader's own browser. Use this skill whenever adding or changing an animation, a transition, a scroll effect, a page turn, a list that slides from one page to the next, a decor or an effect of `@figatellultimate/visual-effects`, whenever something flickers, jerks, blinks or jumps at its end, and whenever a remark on a movement comes back after it was tuned.
---

# Animation

Most of it was learned on two animations built for another documentation site, from notes the maintainer asked to keep here: what a fault of ours showed says so. Read the one that is close to yours, with its formulas, its figures and what nobody has seen yet:

- [references/page-turn.md](references/page-turn.md): anything that bends, folds or stacks. It took three models before its reader approved it, and each was dropped for a reason worth reading.
- [references/paged-list.md](references/paged-list.md): what leaves while something else arrives, controls that travel, a scroll that moves meanwhile.

## Before any code: the model

1. **Name the real thing, and what holds it.** Sheets are held by a spine, a door by its hinge, a drawer by its rails. What is fixed is drawn first: pages that each folded along their own line never looked bound, whatever the space between them.
2. **Look for how it really moves**, in a source that measured it, and note what you opened and what you did not.
3. **When the same remark comes back after each new setting, the setting is not the problem: the model is.** Four spacings were tried, from "too tight" to "too wide", before the shared line was found missing. Two tunings that fail are enough to stop tuning. The edge of a cover went from 3 px to 14, then 42, and each width made the fault easier to see: it was painted on the face, where a side was needed.
4. **Ask how each detail changes with the angle**, not only how it looks in one picture. What is painted on a face narrows with it; what stands square to it does the reverse. No still image shows the difference: replay the formulas over the whole turn, in a few lines, and compare with the real thing.
5. **Choose the tool by the shape.** What slides, fades or scales is HTML: `transform` and `opacity` on the real elements, and text, links and focus keep working. What bends is a mesh on one canvas: imitated with strips of HTML, one curve took 144 layers, and a list beside it lost its text during the turn. **Side effects that keep coming are an answer**: the technique changed before their cause was found.
6. **Ask which way it goes, and what decides it.** A movement that says "forward" needs the real order. The pages turned the wrong way for three versions, because the menu, newest first, was read as the order of the book. What the screen shows may be a choice of display: look for the field that decides (there, the date of each article). Reading the menu backwards passed every test too, until the day someone sorts it otherwise.
7. **Know the end before the start.** Load what arrives, hidden, and measure where everything will stop. A place that was estimated is corrected on the way, and that shows.
8. **What crosses is timed together.** Two movements can each be right and collide. Calculate when one leaves the other's way: a delay adjusted by eye holds for one window size.
9. **Show it early.** One element, one movement, then three values side by side for the user to choose. Speed comes last.

## While it moves

- **Move with `transform` and `opacity`.** They can skip layout and paint ([web.dev](https://web.dev/articles/animations-overview)). Chromium also composites `filter` by itself ([Chrome](https://developer.chrome.com/blog/hardware-accelerated-animations)), but a large blur still costs, and other engines have to be measured. A `clip-path`, a gradient driven by a variable, a `background-position` or a size is drawn again at each frame. For shading, fade a picture drawn once.
- **Draw once, before the start.** What is measured, cloned or loaded during the movement drops frames. Layers cost memory: build the ones in view.
- **A click halfway is ordinary use.** Keep a position and a speed for each thing, updated at each frame, rather than a timeline that has to finish. A new destination changes the target. A movement sent back brakes, waits, then leaves: reversed at once, it reads as a bug.
- **The time follows the distance, and less and less**: a small move feels instant, a long one may take its time. One duration for all is heavy for the first and hurried for the second; so many milliseconds per step drags at the end. Decide the total, which is what the reader feels, and look at what each step adds.
- **To change the speed of a movement already approved, change its clock**, not its settings: give it `elapsed * tempo`. Loading and fading stay on real time, and a tempo that changes halfway slides to its new value.
- **A remark on the look is answered by the look**, its shape included. The time and the order, already approved, stay as they are.
- **One clock for what moves together.** A height and a scroll that add up on the screen are set in the same frame, from the place the reader must see.
- **Lock what must not be clicked, all of it**: `inert` on the whole block, not two buttons nor a faded look, or the keyboard still reaches the rest. Give it back when the movement looks finished, not when the last timer ends, with the focus where it was.
- **Never show the same content twice**, still in one place and moving over itself in another, or pale on one part just before it arrives on the next: it seems to shimmer, or to come twice.
- **What settles last, and over what, says where the reader is.** An article that turned into the last sheet of a book felt like its end, though the right text was on it: it needed a blank page under it. Look at the order of what is seen, not only at the picture at the end.
- **What holds the thing never leaves the screen**, not even during a pause: a moment with nothing at the spine, and the book fell apart.
- **A movement asked for in phases is checked in each**: closing, pause, reopening. A backwards one has stopping points of its own, and a rule written from the destination misses the departure.
- **After drawing something another way, look for the effects tied to the old one**: a shine went with the face that carried it. And what is prepared more may delay the rest: a second picture for each page held up those a long jump needs.
- **Say early that a wish has no faithful answer**, with a small table (front, back, underneath), before building one.
- **A new look is shown, and shipped apart**, so that it can be refused alone. "Fix everything" approves none: an edge added to a page at rest, never looked at, passed for a broken graphics card.
- **The last frame is the real page.** Same nodes, same pixels: move what is there rather than draw it again on arrival, and remove a moving part only once nothing of it, nor of its shadow, is visible.
- **A window that resizes, a menu that opens, a theme that changes, a page left with Back**: drop the movement and show its end. The same when the drawing fails once, or the graphics card is taken away.
- **A flourish is earned by the distance, not by the destination.** A book that shows its cover on the way to its last page is right from the first one, and absurd from the page beside it: the code asked where the turn ended, never how far it went. Give the limit a name and a figure.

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
- A scrollbar that comes and goes moves the page: reserve its place. What slides out widens it: `overflow-x: clip`, for `hidden` makes a new scrolling area.
- At the end, no copy, class nor inline style is left, even when the movement failed: undo them in a `finally`. Number the movements, so that the end of one does not undo the next.

In React, reach the nodes through refs, and keep the copies out of the tree that React owns.

## Check it

**When the reader and the measurement disagree, believe the reader.** Positions were right, final screenshots too, and it still flickered: the measures were blind to what the reader saw. A vague remark, "it does not seem constant", is a fault to find a measure for, not one to wait for a measure before believing.

1. **Film it**, frame by frame, beside a log of each position. Sort the frames by their timestamp: some arrived out of order, and flashes were chased that existed in the recording alone. Read at each frame what must not happen: an overlap, a step away from the goal, a jump. A page stopped to take its picture shows gaps that the movement never had, and a hidden tab runs slowly: one visible tab per browser.
2. **Plant one wrong frame** and see that the check finds it. A search for missing text found nothing in three frames whose text had been erased: it compared whole pages, where a small loss drowns, and caught it once it looked area by area. Check as well that the movement took place: a run without a fault was one where nothing had moved.
3. **Compare the last frame with the real page**, pixel by pixel.
4. **Read a performance trace** while it moves: no repeated `Paint` for what should only be composited, no long task. Measure alone: several browsers at once make slow frames that nobody sees.
5. **Look at a frame before explaining a look.** A value in the code is not a visible result: an edge was drawn as intended, 3 px of dark gray on black, and its reader saw none. When something is said to be lost, build the older version in a temporary `git worktree` outside the repository, removed afterwards (installing an older branch there can move the repository's hooks: read [gitflow](../gitflow/SKILL.md#no-dead-branch) first, and `git config core.hooksPath` after), serve both on two ports and put their frames side by side: reading the code had given a cause that did not explain what was seen.
6. **Try the reader's browser**, then the three engines. A decor of the reports jerked in WebKit alone.
7. **Go through the cases**: once, several in a row, both directions, both themes, both languages, a phone's width, a click that goes further, one that goes back, three quick clicks, Back and Forward, leaving halfway, the first and the last. **Go to a special place by the short way too**: the end of the book had been designed and judged on the jump from the first page to the last, and its neighbor was the one that looked wrong. **A fault reported in one direction is looked for in the other before answering**: it was there, for a few frames, and nobody had said so.
8. **Beside each check, write what it does not look at.** Twenty-three cases passed while every page turned the wrong way: they saw that a turn played and ended on the right page, and nobody had written that they ignored its direction. That needs no film: read the value the code gives to what it draws, and shuffle the menu, which must change nothing. Such a reading proves that the value reaches the drawing, not that it looks right. Count the frames where the fault is there, before the fix and after it. **A count of zero is worth the question it asks**: a double was looked for on long jumps alone, none was found, and the reader saw at once the double that was left and the wrong order that the fix had brought. Ask it for each length of the movement, and see it fail on an unfinished version.
9. **Click with a real mouse too**: a script clicks a locked link. **Wait for the scripts of the page, not for its links to be visible**: clicked before, a link is an ordinary one, the page loads again, and three groups of tests crashed for it. And check that the version on the screen is the one just built, with a new browser profile after each build: an old log and a cached page were each read for the new one. **A figure that a fix leaves exactly as it was** is first a sign of that.
10. **Say what was not seen**: a phone, a browser, a real reader. A formula that was calculated is not an animation that was watched.

A test keeps the logic (the target after a click, the end state, reduced motion), through what the page shows. How it looks is judged by eye, and the user has the last word.
