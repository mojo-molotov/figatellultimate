# Kinds of comments

One section per kind: its reader, what it holds, a template, and an example from this repository. The smells each kind attracts are in `smells.md`.

## Contents

- Module header
- JSDoc of an export
- JSDoc of a member
- Internal functions and constants
- Inline `//`
- Test comments
- CSS comments
- Scripts and configuration files

## Module header

**Reader**: someone about to change the module. **Required** on every module by `tooling/__tests__/docs.test.ts`, lines within 120 columns.

It holds, in this order, each part only when it has something to say:

1. **What it is**, in one to three short sentences. The first one names the thing; the next ones add one fact each.
2. **A diagram** of the flow or the markup, when it helps. Aligned columns, no wrapped line.
3. **Key design decisions**, as bullets: the decision, then its reason; the rejected alternative when someone would try it again. A single decision is one paragraph, "Key design decision: …".
4. **Invariants, checked by** the test file: only those a change to the module could break silently, one sentence each. The test titles are the exhaustive list.
5. **Limitations**: what it deliberately does not do, and why.

```ts
/**
 * A callout: a note, a tip, a warning set apart from the prose around it, folded or not. A server component, its fold
 * a native `<details>`: nothing ships to the browser.
 *
 *     not folded   <div role="note" data-slot="callout" data-kind="tip">     icon, title, then its content
 *     folded       <details data-slot="callout" data-kind="warning">          <summary> icon and title </summary>
 *
 * Key design decisions:
 *     - A note (`role="note"`), never an `<aside>` landmark: a page holding ten callouts would list ten landmarks.
 *     - Folded in a native `<details>` (`fold`): keyboard and screen readers know it, and it opens without
 *       JavaScript.
 *
 * Invariants, checked by `callout.test.tsx`:
 *     - A folded callout is a disclosure, closed or open as the content says.
 *     - Only GitHub's kinds get an icon, hidden from assistive technologies.
 */
```

Bullets are indented four spaces after ` * `, continuation lines six. When several tests check a module, name each file in the line ("Invariants, checked by `x.test.ts` and `x.cli.test.ts`:"), or, when each invariant has its own test, write "Invariants, checked by the test each one names:" and end each bullet with its file in parentheses; the browser family replays the same component files, so it is never named apart. A stylesheet entry point has the same header; a partial needs none.

An essential invariant is one whose breakage would not show in a review of the diff: an order the browser depends on, a value read by another package, a guarantee callers rely on. "Renders a heading" is not one; "A choice is applied and remembered only once its stylesheets have loaded" is.

## JSDoc of an export

**Reader**: someone calling it, in their editor's tooltip. **Required**: a summary, `@param` for each parameter, `@returns`, `@throws` when it throws, an `@example` for a public function or component (checked by `docs.test.ts`).

- **Summary**: what it does, from the outside. Not how; the header or an inline comment holds that.
- **`@param`**: what the type cannot say (its source, its unit, its default, a constraint). The house style for a short one is a noun phrase and a colon: "Its name: a key in the messages."
- **`@returns`**: the value, then one sentence per case (the empty case, the failure, the order). Never one sentence of semicolons.
- **`@example`**: two to five lines, real names, the result in a comment.

```ts
/**
 * Closest valid name, used as a fix suggestion; `''` when nothing can be kept.
 *
 * @param name - An invalid name.
 * @returns The closest valid one, `''` when nothing can be kept.
 *
 * @example
 * sanitizeName('My Post'); // 'my-post'
 */
```

```ts
/**
 * @returns A writer whose `commit(files)` writes a file only when its contents change, atomically (a temporary file,
 * then a rename). It removes the generated files no longer produced, with their empty folders, and returns what it
 * did. A file system failure is `err({ reason })`, with its code only.
 */
```

## JSDoc of a member

**Reader**: someone filling an object or a prop, in their editor. **Not required.** A member gets a comment only when it says what its name and type cannot:

| Keep | Example |
| --- | --- |
| A default | "`'any'` (default): at least one selected value; `'all'`: every selected value." |
| An order | "Newest first.", "Sorted by path." |
| A format or a unit | "ISO publication date." |
| A moment | "The index, once loaded.", "The first locale when absent." |
| What a label labels | "The \"see more\" button." on `more: string` |
| Which side of a pair | "The page by night." on `dark: string` |
| A constraint | "A name of the sort registry." on `sort: string` |

Everything else goes: "Active locale code.", "Localized series title.", "Rendered header element.", "Number of entries per batch."

## Internal functions and constants

**Not required.** A one-line JSDoc when the name leaves a question (the unit, the edge case, why it exists). Nothing when the module header already says it: a constant whose comment repeats the header's decision is the "said twice" smell.

```ts
// Before: the header already states the rule and why uppercase is rejected.
/** Naming rule for every segment and slug. Tested on the name as is: uppercase is rejected. */
const NAME_PATTERN = /^[a-z0-9][-a-z0-9]*$/;

// After
const NAME_PATTERN = /^[a-z0-9][-a-z0-9]*$/;
```

## Inline `//`

**Reader**: someone reading this line, about to change it. It says why the line is so: the failure it prevents, the external quirk it works around, the reason for an order. A run of `//` lines is one comment; keep it to one to three sentences.

```ts
// Keeps the pointer until it is released, even outside the frame. The zoom works without it: a browser refuses
// to capture a pointer it no longer counts as active (Firefox throws), so a failure is ignored.
try {
  event.currentTarget.setPointerCapture(event.pointerId);
} catch {
  // Not active: nothing to capture; the release is still caught on the frame, or by the move without button.
}
```

An empty `catch` always gets a comment saying why ignoring is right. A comment that says what the next line does ("Sort the items.") goes.

## Test comments

**Reader**: someone whose change made this test fail. The title says the behavior; a comment says what the title cannot:

- **a precondition** the test asserts or relies on: "Precondition: the image is not under the corner's pointer (happy-dom lays nothing out: every box is empty).";
- **the numbers of a scenario**, so that the expected values can be checked by hand: "Absolute tops 7800, 8400, 8700 and 8900; the page scrolls to 8000.";
- **the history of a race** the test guards, stated as a fact: how often it happened, and why the test repeats.

In tests and in browser scripts (`examples/next/scripts/browse.ts`), "never" usually names the failure the check catches. It stays.

## CSS comments

**Reader**: someone changing the look. The selector names the component, the media query names the screen, the declarations say the layout. Most rules need no comment. One earns its place by saying what the rule cannot:

- **the failure it avoids**: "A tap would leave the hover stuck.", "`clip` creates no scroll container, which would break `position: sticky`.";
- **a browser's quirk**, named: "Safari on iOS leaves parts of a transformed fixed scroller unpainted until it scrolls again.";
- **who sets what the rule reads**: "`ImageZoom` sets `transform-origin` to the pressed point.", "Set by `tocScript` before the first paint.";
- **where a value comes from**: a WCAG criterion ("WCAG 2.5.8: at least 24px tall."), a measured ratio, the z-index of the layer above;
- **a cascade reason**: why `!important`, why a more specific selector, why a `transition` repeats an earlier one's property;
- **a rejected alternative** someone would otherwise try again.

One or two lines, on the declaration it explains. No section labels (`/* Pager */`): the slot names are the sections. No description of the look: the declarations hold it exactly, the comment approximately, and it is the first thing to go stale.

## Scripts and configuration files

`.mjs` tools, `vitest.config.ts`, `eslint.config.ts`, the files of `tooling/`: the same rules. A tool script opens with a `//` header saying what it does and its usage line. A configuration comment says why a value differs from the default ("Five minutes for each test and each hook: stops a hang, never a slow runner."), not what the option is called.
