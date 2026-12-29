---
name: animation
description: Use this skill whenever designing, implementing or debugging visual composition, typography, UI motion, transitions or `@figatellultimate/visual-effects` (use modeling for physical objects and materials, camera for framing and orbits).
---

# Animation
> When the view moves or changes size, [check the edges throughout the motion](references/page-turn.md#check-coverage-throughout-the-motion). A background can fill both endpoints and still run out halfway through a pan.

What should someone understand, feel or be able to do as the interface changes? A quick response can confirm an action. A slower transition can show where something went. Sometimes a still state communicates the change best.

## Start with the visible result

1. Reproduce the actual gesture on the affected screen with real content. Save the original at its display size. For new work, inspect the closest existing view and its tokens, type, icons and spacing. Name the one thing the reader should notice first.
2. Pick the relevant check below. Write one observable prediction before editing. For example, “the first letter after the icon stays on the same baseline and at the same distance from its painted edge.” A generic goal like “make it smooth” gives no stopping point.
3. Change one cause at a time. Repeat the same capture. Inspect the result yourself at normal size and speed, then magnify the first discrepancy. Keep the improvement only if the main action and surrounding layout still work.

| Task | Start here | Evidence to bring back |
| --- | --- | --- |
| Static page, illustration, icon or text spacing | [Compose a still](references/scene-review.md#compose-a-still) | Matched crops at the intended size and the tightest supported width |
| Zoom, resize, scroll or a flash during replacement | [Check the handoff](references/scene-review.md#check-the-handoff) | The last opaque frame, first blended frame and live result, with positions |
| A moving object looks wrong | [Isolate depth and motion](references/scene-review.md) | The first failing pose with one variable frozen, then normal playback |
| A fix shifts deformation to a neighbor or seam | [Check seams and transferred deformation](../modeling/SKILL.md#check-seams-and-transferred-deformation) | Object-space remeasurements of neighboring rigid parts, overhangs, and edges |
| Chart, diagram or replay | [Dashboard checks](../report-dashboards/SKILL.md#inspect-the-rendered-result) | The same datum, label, focus and hit area before and after redraw |

When the view cannot run, give the exact missing interaction and expected result. Distinguish a computed coordinate, a screenshot you inspected and a sequence you watched. Each answers a different question.

## Design for the moment

- **Attention.** Where should the eye go, and when should it rest? Timing, contrast, sound and stillness can all direct attention. Watch the main action in context to judge whether secondary effects help.
- **Continuity.** What connects the two states? It might be a shared element, a direction, a rhythm or a point that stays still. For a physical gesture, look at how the object is held and how its parts move together.
- **Rhythm.** Consider the frequency of the action, the distance travelled and the time someone needs to read the result. Try the motion at normal speed and in succession. A delightful first encounter can feel slow on repetition.
- **Interruption.** What would someone expect if they act again halfway through? Depending on the task, the motion could reverse, follow a new target, finish early or briefly defer conflicting input. Keep focus and available controls consistent with that choice.

## Choose a technique

Start with what the project already supports. DOM transforms can keep live content interactive. A mask can change what is visible while the layout stays still. Geometry can express a changing shape, and a scene graph can help when several objects share perspective, lighting or occlusion.

These are independent options. If adjusting timing or spacing repeatedly leaves the same visual problem, look for a missing relationship between elements, a wrong assumption about state or a limitation of the renderer. Compare the same gesture before and after a substantial change.

## Keep the interaction usable

Respect reduced motion and preserve meaning without animation or sound. `useReducedMotion` of `@figatellultimate/ui` stays still until the browser answers, and `animates` of `@figatellultimate/facets/react` gates decorative effects. Anything that starts by itself and lasts more than five seconds beside other content must be pauseable ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide)): the reports share one `Pause animations` button (`tooling/report-motion.ts`), so new loops join it instead of adding their own. Consider how input capabilities, available space and rendering cost affect the experience. A narrow window alone says little about the device.

Plan for completion, cancellation and rendering failures. Temporary visuals and cloned live-page stages should strip duplicate `id` attributes and set `inert` so they stay out of keyboard navigation, browser find, and assistive technology ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert)). Restore any affected focus, scrolling and controls when the effect ends.

## Copies of a live page

- Freeze already-decoded `<img>` elements onto synchronously painted `<canvas>` copies (matching the rendered box and computed styles, with explicit `width`/`height` fallback if unloaded) inside live-DOM handoff overlays, so hard-refresh revalidation cannot collapse fluid-sized images to `0×0` on frame 0; keep `<img>` for SVG/serialization snapshots.
- Hold transition motion until the handoff overlay fade completes (`onfinish`/`oncancel`) so the animated layer never moves or compiles first-frame shaders behind a semi-transparent static copy.
- Resolve offscreen and intermediate copies by canonical item identity rather than display or menu order, compute full-document metrics before trimming offscreen DOM, and populate mount-injected metadata so intermediate states neither drop fields nor copy values from the departing page — for example, Figatellultimate’s reading metadata (#369) and `SeriesPartItem.order`.

## Verify what matters

Choose checks that could reveal the suspected problem. For timing, watch real interactions. For a flash, inspect consecutive frames around the handoff. For stutter, profile a representative device. For navigation, check the intended destination and the path taken to reach it.

A passing state test can miss a distracting frame. If feedback and measurements disagree, ask what the measurement leaves out. Report what you observed and where uncertainty remains.

For a complex scene, a small prediction makes feedback actionable. For example, “the hinge stays attached as the camera moves.” Compare that prediction with a frame near the hardest angle. If only code or logs are available, record the missing visual check and how to reproduce it. See [diagnosing depth and motion](references/scene-review.md) for examples.

### Check it

- Run a cold / hard-refresh (`ignoreCache: true`) capture with an immediate click in both light and dark themes (including scrolled over an image), asserting zero brightness or layout spikes across the live → overlay → animated-layer handoff frames.

## Optional case studies

These examples record decisions made for particular projects. Their timings, tools and test cases depend on that context.

- [Paged lists](references/paged-list.md) — coordinating scrolling, content replacement and controls.
- [Ink and daylight](references/page-turn.md#ink-and-daylight) — two ways to reveal content without moving the layout.
- [Page turns](references/page-turn.md) — why one project moved from HTML to WebGL and Three.js.
- [Reviewing a scene](references/page-turn.md#review-the-shot) — balancing detail, sound and attention, with examples of what tests can miss.
