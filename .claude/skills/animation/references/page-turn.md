# The page turn

Notes given by the maintainer on 24 December 2026, from a page turn built on another documentation site (TypeScript, no animation library). One page turns, or several in a row when the reader jumps from page 1 to page 8. Each statement says where it stands.

- **Built and seen**: the flat fold. In production there, and its reader still finds that it flickers.
- **Calculated, never built**: the curved page. Its formulas were run again here; nobody has watched it move.

## The flat fold

A straight line cuts the page. Before it, the page stays flat; past it, it is mirrored across the line and shows its back. A slightly tilted line lifts a corner first.

- **Good for one page**: little code, and the next page's text on the back.
- **Not for several**: each has its own line, all parallel, so nothing suggests a binding. Their edges were 119 to 151 px apart (measured, medians), and every spacing was judged wrong.
- **It repaints**: two `clip-path`, two shadows and gradients driven by variables, at each frame.

## The curved page

All sheets start from one fixed line, the spine, where they touch, and spread only at the free edge. That is what a clamped stack of paper does: at the clamp the sheet is fixed and starts flat, at the free end it straightens ([Buchak, Eloy and Reis, 2010](https://www.epfl.ch/labs/flexlab/wp-content/uploads/2017/12/25_2010_Buchak_PRL_Wind-DrivenOscillationsStackElasticSheets.pdf), read by the notes' author, not opened here).

`s` runs from 0 at the spine to 1 at the free edge, `p` from 0 (flat) to 1 (turned). The angle of the paper at `s`, in degrees:

```ts
const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));

  return x * x * (3 - 2 * x);
};

const free = 170 * smooth(p / 0.75); // the free edge leads
const base = 100 * smooth((p - 0.22) / 0.78); // the part near the spine follows
const angle = base + (free - base) * (1 - (1 - s) ** 2);
```

Walk from the spine and add up short steps in that direction: the sheet bends and never stretches. `base` ends past 90°, so the page leaves beyond the spine and nothing has to vanish.

**In HTML**, cut the page into 6 to 12 vertical strips, each a shifted copy in a box that hides the rest, each starting where the last one ends. A strip from `(x0, z0)` to `(x1, z1)`, `w` px wide, seen from `(ex, ey)` at distance `d`, with `transform-origin: 0 0`:

```ts
const dx = (x1 - x0) / w;
const dz = (z1 - z0) / w;

const matrix = [
  [dx - (ex * dz) / d, (-ey * dz) / d, 0, -dz / d],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [x0 - (ex * z0) / d, (-ey * z0) / d, 0, 1 - z0 / d],
];

const transform = `matrix3d(${matrix.flat().join(', ')})`;
```

Compared here with a direct projection on 20,000 random strips: less than 1e-12 px apart.

**Spacing.** For a page of 910 px, our calculation puts the free edges 28, 47 and 72 px apart (medians) for a gap of 0.012, 0.020 and 0.030 of a turn. The notes say 36, 57 and 82: they do not say how they counted, perspective included or not. Both agree on what matters: sheets touch at the spine and can be counted at the edge. Show the three, and let the reader choose.

**To know before building it**

- From bottom to top: the flat page, the fronts from the last to the first, then the backs from the first to the last.
- A strip whose projected ends have swapped shows its back.
- Cut on whole pixels, or the text shifts when the flat page gives way to its strips; 1 px of overlap hides the seams.
- Shade with a fixed gradient on each strip whose `opacity` changes, and one soft shadow that stays along the spine.
- Eight pages of six strips on two sides are 96 copies: build them as they are needed.
- With these values the back is hardly seen. If its text matters, let the free edge lead more.

## Several pages

The logic holds whatever the drawing:

- Sheet `n` has page `n` on its front and page `n + 1` on its back; the base shows the last one.
- A sheet never overtakes the one before it. A new destination adds sheets under the stack or sends some back; one on the other side closes the stack first.
- The more pages, the faster each goes, and the longer the whole: seven in under two seconds were too fast.
- Opened one page too far, then brought back, the book feels held by a hand. Past either end, show a cover, not a blank page.

## Flicker: what caused it

| What was seen | Cause | Remedy |
| --- | --- | --- |
| The destination shimmers | its text is visible twice, flat and on the page passing over it | show another page underneath until the end |
| Light and dark bands in a long turn | bright text and shading of pages that only pass by | text at 30 % and shading at 40 % on those |
| A page goes pale after a click | that softening, on a page being read | soften only what is not visible yet |
| A page stays blank after quick clicks | its text was loading when the destination changed | ask for it again |
| The page blinks as it lands | it was drawn again on arrival | move the nodes already there |
| The page vanishes at the end | removed before it had left | remove it once its shadow is out of sight too |

**Still open there**: a flicker seen in Brave on macOS, with no dropped frame found. Two suspects, neither proven: the repainting of the flat fold, and edges that pass the same spot in quick succession.
