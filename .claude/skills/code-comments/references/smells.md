# Comment smells

Each smell has a short description, the reason it costs the reader, and a before and after taken from this repository. The scanner flags the ones marked *(scanned)*; the others need reading.

## Contents

- Restated rule
- Description of looks
- Telegraphic notes *(scanned in part)*
- Colon chains *(scanned)*
- Definition by negation *(scanned)*
- Decoration *(scanned)*
- Comment rot
- Missing failure
- Paraphrase
- Deodorant
- History and process *(scanned)*
- Ids *(scanned)*
- Filler and em dashes *(scanned)*
- Long sentences *(scanned)*
- Misplaced comment

## Restated rule

A comment that says what the selector, the media query or the declarations already say: a section label, the component's name, "on a phone", "three columns", "the chevron turns over when open". In a stylesheet it is the commonest smell by far: a pass removing them halved the comment lines of this repository's CSS.

```css
/* Before: two comments, each deleted. */
/* Pager: the previous page at the start, the next at the end, each a box with its word and its title. */
[data-slot='pager'] {

[data-slot='navbar-trigger']::after {
  content: '';
  display: inline-block;
  /* Room between the label and its chevron. */
  margin-inline-start: 0.3rem;
```

What survives the cut is the clause the rule cannot say: "Three columns: the previous link, the place, the next link; each link keeps its column when the other is missing." becomes "Each link keeps its column when the other one is missing."

## Description of looks

A comment that describes how something looks ("raised cards with serif titles", "a terracotta bar along its top", "a quiet tone"). The declarations hold the look exactly; the comment holds it approximately and is the first thing to go stale when a designer changes it. Delete it. If a look has a reason (a contrast ratio, a layer it must clear), keep the reason alone.

```css
/* Before */
/* Code blocks sit on a white card in light mode (AA contrast with Shiki's light theme) and on dark glass in dark mode. */

/* After */
/* AA contrast with Shiki's light theme. */
```

## Telegraphic notes

A comment written as a note to oneself: a possessive label, a colon, then noun phrases with no verb. Whoever wrote it had the subject in mind; the reader has to rebuild it from the code below.

```ts
// Before
// Its end: ↓ stays on it, moving no result behind it.
// Its own key only: `in` would find `Object.prototype`'s for a folder named `constructor`.

// After
// At the list's end, ↓ stays on the last item and moves no result behind it.
// Only the object's own keys count: `in` would find `Object.prototype`'s for a folder named `constructor`.
```

The scanner flags the "Its X:" and "Their X:" openings. Other verbless sentences ("A spoken placeholder: the shown one drawn below, never heard") need reading.

## Colon chains

Several statements joined by colons, semicolons and appositions into one sentence: statement, consequence, example and exception all at once. The reader parses instead of reading.

```css
/* Before */
/* Narrow screens: the open drawer above the navbar, whose dark glass lifts it (`z-index: 50`) over the page and, without
   this, over the drawer's first lines too. Open only: a closed drawer's handle stays under the bar, never over the menu
   a compact navbar opens beneath it. */

/* After */
/* On a narrow screen the open drawer goes above the navbar. The navbar's dark glass has `z-index: 50`, which would
   otherwise put it over the drawer's first lines. A closed drawer's handle stays under the bar, so that it never covers
   the menu a compact navbar opens below itself. */
```

## Definition by negation

"X, never Y", "no A, no B", three negations in a sentence. It argues against a reading nobody proposed, and hides what the thing does.

```ts
// Before
// The active or hovered result, once each time it changes: the latest callback, never a reason to call again.

// After
// Reports the active or hovered result once per change. The callback is read through `useEffectEvent`, so that a
// new callback does not report the same result again.
```

A negation stays when a reader would otherwise assume the opposite, with its reason: "`overflow-x: clip` creates no scroll container: one would break `position: sticky`."

## Decoration

Adjectives that describe an impression instead of a value: crisp, frosted, luminous, volcanic, bouncy, cleanly, smoothly, comfortable, premium. They cannot be checked against the code, so they cannot be kept true.

```css
/* Before */
/* Leave comfortable breathing room under the floating navbar when jumping to an anchored heading. */
/* Light: crisp mineral alabaster (zero yellow cast), neutral stone, basalt ink and deep terracotta accents. */

/* After */
/* A followed anchor stops 5.5rem below the screen's top, so that the floating navbar does not cover its heading. */
/* The light theme: an off-white with no yellow cast, a neutral grey stone, near-black ink and terracotta accents. */
```

## Comment rot

A comment that was true once. It is the most expensive smell, because readers trust it and the scanner cannot see it. Check each claim against the code when you touch either.

```css
/* Before: no rule keeps the article clear of the handle any more. */
/* Collapsed or absent table of contents: the article claims the entire viewport width, keeping clear of the 2rem handle. */

/* After */
/* Without a table of contents, or with it closed, its column shrinks to nothing and the article takes the whole
   width. */
```

Invariants in a module header name the test that checks them: when the test is renamed or removed, the header changes with it.

## Missing failure

A non-obvious line with no comment, or a comment that says what the line does but not what goes wrong without it, or buries it in a parenthesis at the end. The next reader removes the line as noise and reintroduces the bug. Lead with the failure.

```ts
// Before
// Only reassign the canvas backing store when its pixel size actually changes (assigning clears the bitmap).

// After
// Assigning the canvas's size clears its bitmap: reassign it only when the pixel size changes.
```

## Paraphrase

A comment that says what the code or its name already says: `// Increment the counter` above `count++`, a `@param id - The id.`, a JSDoc summary that repeats the function's name. It doubles the reading and adds nothing. Delete it, or replace it by what the name cannot say: a unit, a default, a range, an edge case.

## Deodorant

A comment that apologizes for unclear code: "This is a bit tricky:", "The following block computes…", a paragraph that explains a variable named `x`. Rename the variable, extract the block into a function named after what the comment said, and delete the comment.

## History and process

"Now uses", "previously", "the old way", "as decided with the user", "after the refactor". A comment describes the code as it is; git holds how it got there and who asked for it.

## Ids

Bug, step, decision, spec or ticket numbers. They point to something the reader cannot open from the code. Name the behavior instead, or the test file that checks it.

## Filler and em dashes

"Actually", "simply", "basically", "really", "note that", "please": delete them and reread. An em dash becomes a period, a comma or parentheses.

## Long sentences

Over 40 words, a sentence is almost always two or three. Split it at its colons and semicolons, and give each part a subject and a verb.

## Misplaced comment

A design decision explained on one line deep in a function, where only the reader of that line finds it; or a line's quirk explained in the module header, far from the line. Decisions that shape the module go in its header; the reason for one line goes on that line.
