# A list that changes page

Notes given by the maintainer on 24 December 2026, from the home page of another documentation site: a click on "next" slides the cards out one after another and the others in, while the pagination travels to its new place. In production there, tried in Chrome alone. Figures were measured there; the timing formula was run again here.

## Its order

1. Copy the cards and lay the copy exactly over the list, `inert`.
2. Load the next page in the real list at once, at `opacity: 0`.
3. Measure where the buttons will end.
4. Slide the copy out, then the real cards in. "Previous" is the mirror of "next".

A first version loaded the new cards halfway and estimated their height from the average card. On a phone titles wrap, the estimate was wrong, and the buttons drifted away from their goal before coming back. **Measured first, nothing has to be corrected on the way.**

## Two movements that cross

The buttons rose while the last card, just above them, was still leaving: each animation was right, and they collided. Delays adjusted by eye do not settle it. Calculate when each card clears the way:

```ts
const needed = pager.right - card.left; // the way it must cover to clear the buttons
const time = index * staggerMs + durationMs * timeOf(needed / exitDistance);
```

The buttons start at the latest of these times, or slightly before, as long as they have covered no more than 12 px by then. `timeOf` answers what CSS cannot tell: when a curve has covered a share of its way. For `cubic-bezier(x1, 0, x2, 1)`:

```ts
const timeOf = (share: number): number => {
  let low = 0;
  let high = 1;

  for (let step = 0; step < 20; step += 1) {
    const middle = (low + high) / 2;

    if (middle ** 2 * (3 - 2 * middle) < share) low = middle;
    else high = middle;
  }

  const t = (low + high) / 2;

  return 3 * x1 * (1 - t) ** 2 * t + 3 * x2 * (1 - t) * t ** 2 + t ** 3;
};
```

Run here on 5,000 points of the curve in use, it is within 0.000002 of the duration. Its numbers are those of the CSS curve: change both, or derive one from the other.

**In the other direction the fault was there too**, and nobody had reported it: on "previous" the list grows, the buttons go down, and the cards arriving crossed them by up to 26 px, for 4 to 8 frames. There, waiting makes it worse: the buttons must stay ahead, which gives the longest time they may take.

## The scroll and the height, on one clock

A click at the bottom also brings the page back to its top. What the reader sees is the place of the buttons on the screen: choose that place, and deduce the height of the list from it and from the scroll that is left, in the same frame.

- `scrollTo` with `behavior: 'instant'`: a smooth scroll of the browser's runs on its own clock.
- A `min-height` on the page meanwhile, or the browser scrolls a page that gets shorter.
- The reader's wheel or finger comes first: from then on, leave the scroll alone.

## Giving the controls back

The code waited for the end of the transition, whose last pixels nobody sees: the buttons came back 1.35 s after the click, then took a quarter of a second to look active. Unlocked 170 ms before the end, they answer after 1.14 s. A click may then find cards still moving: start from where they are (`getComputedStyle(card).transform`).

Lock the whole block with `inert`: with the two arrows alone disabled, the keyboard still reached the "Go to" field. Disable the controls as well, so that they look it, and lock again if the pagination draws itself anew. Then put the focus back with `preventScroll`.

## A component that is not yours

There the list belonged to the theme, and its code was left alone. The click is caught in the capture phase, then sent again a frame later, for a button ignores a `click()` made during its own. Everything is undone in a `finally`: a slide that fails must not leave the page locked. In our own components, none of this is needed: change the component.
