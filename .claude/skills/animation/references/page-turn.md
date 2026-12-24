# The page turn

Notes given by the maintainer, last updated on 24 December 2026, from a page turn built on another documentation site (TypeScript, no animation library). One page turns, or several in a row when the reader jumps from page 1 to page 8. Two models were built.

- **The flat fold**: in production for a while, tuned four times, never right for its reader, then dropped.
- **The bent page**: the one in use there. Tried in Chrome and Brave on macOS; not in Safari, Firefox, on a phone or a tablet. **Its reader has not judged it yet.**

A figure is _measured_ (there, one run each), _calculated_ (by the notes, and again here unless said otherwise) or _read_ (in a source).

## The flat fold, and why it failed

A straight line cuts the page. Before it, the page stays flat; past it, it is mirrored and shows its back.

- **Acceptable for one page**, and little code.
- **Wrong for several**: each has its own line, all parallel, so nothing suggests a binding. Their edges were 119 to 151 px apart (measured, medians), and every spacing was judged wrong, from "too tight" to "too wide".
- **It repaints** at each frame: two `clip-path`, two shadows, gradients driven by variables.

## The bent page

All sheets start from one fixed line, the spine, where they touch, and spread only at the free edge. That is what a clamped stack of paper does: at the clamp the sheet is fixed and starts flat, at the free end it straightens ([Buchak, Eloy and Reis, 2010](https://www.epfl.ch/labs/flexlab/wp-content/uploads/2017/12/25_2010_Buchak_PRL_Wind-DrivenOscillationsStackElasticSheets.pdf), read by the notes' author, not opened here).

`s` runs from 0 at the spine to 1 at the free edge, `progress` from 0 (flat) to 1 (turned). The angle of the paper at `s`, in degrees:

```ts
const smooth = (value: number): number => {
  const t = Math.min(1, Math.max(0, value));

  return t * t * (3 - 2 * t);
};

const turned = progress + (0.5 * Math.sin(2 * Math.PI * progress)) / (2 * Math.PI); // slower halfway, where it bends most
const free = 172 * smooth(turned / 0.7); // the free edge leads
const base = 96 * smooth((turned - 0.4) / 0.6); // the part near the spine follows
const from = 0.5 * (1 - smooth(turned / 0.8)); // the bend runs down to the spine
const angle = base + (free - base) * smooth((s - from) / 0.55);
```

Walk from the spine and add up short steps in that direction: the sheet bends and never stretches. `base` ends past 90°, so the page leaves beyond the spine and nothing has to vanish.

**In HTML**, cut the page into upright strips (12 for one or two pages, 8 beyond), each a shifted copy in a box that hides the rest, each starting where the last one ends. A strip from `(x0, z0)` to `(x1, z1)`, `w` px wide, seen from `(ex, ey)` at distance `d` (2.6 times the width of the page), with `transform-origin: 0 0`:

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

- From bottom to top: the flat page, the fronts from the last to the first, then the backs from the first to the last.
- A strip whose projected ends have swapped shows its back.
- Cut on whole pixels, and make each strip 1 px wider than its share, which hides the seams.
- Turning back is the same drawing mirrored, the spine on the other side.

**Spacing.** At the spine, sheets start 0 px apart (measured). An eighth of the page further out, a gap of 0.012, 0.02 and 0.03 of a turn puts them 0.4, 0.7 and about 1 px apart (calculated, medians). At the free edge the notes calculate 35, 58 and 88 px for a page of 910 px, and our own run 27, 45 and 68: they do not say over which moments they counted. Both agree on what matters: sheets touch at the spine and can be counted at the edge. There, 0.02 is in use. Show the three, and let the reader choose.

## The shade

Black on light paper, white on dark paper: a dark page shows its bend by what shines on it. Its strength follows the angle, `1 - |cos(angle)|`, on two layers per strip, one growing towards each end, so that it runs on from a strip to the next.

- A small gradient enlarged by `scale()` stopped partway down the page, or went missing. A 64 × 1 px picture stretched to any size gave flat bands.
- **What held**: a picture with the proportions of what it covers, at a quarter of its size, drawn once in a canvas. Only its `opacity` changes.
- One light, straight above. Under the page, a wide shadow that pales as it rises and a tight one near the ground. In a stack, the first page alone casts a full one, the others 30 % of it, or everything goes black.
- One soft fixed shadow along the spine while the book is open: little work, and much of the effect.

## Several pages

The logic held from one model to the other:

- Sheet `n` has page `n` on its front and page `n + 1` on its back; the base shows the last one.
- Each has a position and a speed, updated at each frame. It never overtakes the one before it. A new destination adds sheets under the stack or sends some back; one on the other side closes the stack first.
- One page takes about 1.8 s, the whole book 5.3 s (measured). Seven pages in under two seconds were too fast.
- The book opens one page too far, slows, hangs, and that page comes back with the destination on it.
- Past either end come a blank endpaper, the cover, then what the book lies on. The cover rises higher and stays a moment. **These sheets are not pages**: taken for one, the endpaper sent the pages the wrong way after a click.

## Flicker: what caused it

| What was seen | Cause | Remedy |
| --- | --- | --- |
| The destination shimmers | its text is visible twice, flat and on the page passing over it | show another page underneath until the end |
| Light and dark bands in a long turn | bright text and edges of pages that only pass by | text at 16 % on those, fainter edges |
| A page goes pale after a click | that softening, on a page being read | soften only what is not visible yet |
| A page stays blank after quick clicks | its text was loading when the destination changed | ask for it again |
| Pictures pop in | lazy loading, in the copies | `loading="eager"`, `decoding="sync"` |
| The page blinks as it lands | the page under it is not drawn yet | keep the landed one 120 ms more |
| The page vanishes at the end | removed before it had left | let it leave past the spine |

From the first page to the last, in Brave (measured, one run each, the second on a larger window):

| | Flat fold | Bent page |
| --- | --- | --- |
| Graphics work per frame | 4.8 ms | 0.5 ms |
| Longest graphics task | 228 ms, once | 2 ms |
| Spots whose brightness reverses four times or more, dark and light theme | 63 % and 63 % | 24 % and 27 % |

**Precautions never measured there**: prepare one page per frame before it is needed, hide a side with `opacity: 0.001` rather than `0`, and give the paper 99.9 % so that the browser does not skip what lies under it.

**The cost**: up to 144 sides of strips for the longest turn, each with its copy of an article, and one frame of about 60 ms at the very start, when nothing moves yet (measured). If the bent page still flickers for its reader, the next model is WebGL.
