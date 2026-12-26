# The page turn

Notes given by the maintainer, in their last version of 24 December 2026 and with the fixes that followed it, to the ends of the book then to its speed, from a page turn built on another documentation site (TypeScript, no animation library). One page turns, or several in a row when the reader jumps from page 1 to page 8.

A figure is _measured_ (there, one run each), _calculated_ (by the notes, and again here unless said otherwise) or _read_ (in a source).

## The way there

| Model | What its reader said | What it taught |
| --- | --- | --- |
| **A flat fold**, in HTML | never right, over four tunings | the shape was wrong: no spacing repairs pages that nothing binds |
| **A page bent from the spine**, in HTML | the text of a list beside it vanished during a turn | the shape was right and the tool was not: up to 144 layers for one curve |
| **The same page, drawn with WebGL** | approved, in Brave: no flicker, nothing left to change in the movement | one canvas, one mesh, no side effect |
| The same, turning the other way | pointed out that every page went backwards | the order had been read from the menu, never asked |

Two things made it converge. Only one thing changed at a time: the shape, then the tool, with the formulas and the logic of the stack kept from one to the next. And the reader looked at each version, when the measures had already called it good: the fault of the second was never reproduced, on 788 filmed frames nor with the graphics memory limited to 32 MB, and it was believed all the same.

**Starting today, start with WebGL.** The third was tried in Brave on macOS alone: not in Safari, Firefox, on a phone or a tablet.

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

**Spacing.** At the spine, sheets start 0 px apart (measured). An eighth of the page further out, a gap of 0.012, 0.02 and 0.03 of a turn puts them 0.4, 0.7 and about 1 px apart (calculated, medians). At the free edge the notes calculate 35, 58 and 88 px for a page of 910 px, and our own run 27, 45 and 68: they do not say over which moments they counted. Both agree on what matters: sheets touch at the spine and can be counted at the edge. There, 0.02 is in use. Show the three, and let the reader choose.

## The same shape in HTML, dropped

The page is cut into 8 or 12 upright strips, each side of each one an element with its copy of the article, placed by its own `matrix3d`. It works, and costs what it hides:

- A gradient stretched by `scale()` stopped partway down the page, or went missing; a 64 × 1 px picture gave flat bands. Only a picture with the proportions of what it covers held.
- The browser puts off drawing what it believes hidden, and pages arrived late, whence tricks nobody measured: `opacity: 0.001` for `0`, a paper at 99.9 %.
- Up to 144 layers weigh on the whole page. That they made the list vanish is the best guess, not a proven cause.

## The same shape in WebGL

One canvas over the article, about 360 lines, no library. Each page is a picture laid on a mesh of 64 pieces that follows the curve.

**An article becomes a picture** through an SVG that holds it in a `foreignObject`, loaded in an `<img>` from a `data:` URL, drawn on a 2D canvas, then sent to the card. It differed from the real page by 0.05 % of the pixels at most (measured, two pages), once this was settled:

| What was wrong | Cause | Remedy |
| --- | --- | --- |
| No font, no picture | such an image may load nothing | put them in as `data:` URLs, only the fonts whose characters are used |
| Wrong text color and font | they come from the parents | rebuild the chain of parents, empty, with `display: contents` |
| Wrong accent color | an attribute of `<html>` sets it | copy these attributes onto the `<svg>`, which is `:root` there |
| Buttons that should be hidden | an image has no mouse: `(hover: none)` applies | settle the media queries before, with `matchMedia` |
| A name in Cyrillic 2 px too narrow | the browser waits for the main font alone | wait 60 ms more |

The first picture takes 40 to 80 ms, the next ones 10 to 20 (measured, without that wait). They are prepared when the mouse enters the menu; a click that comes before gets a plain HTML copy, until the canvas has something to show.

**Drawing.**

- From bottom to top: the flat page, then from the last page to the first its shadow and its front, then the backs from the first to the last.
- Front and back are one mesh drawn twice, `cullFace` keeping the side that faces the reader. The picture of the back is flipped, or it reads mirrored.
- Mipmaps and anisotropic filtering keep the text calm at an angle. Layers of HTML offer nothing like it. A page's picture is not a power of two wide: it takes a WebGL2 context, where WebGL1 would draw it black.
- The shade is computed for each pixel, with a noise too weak to be seen, against bands.
- The card does the perspective: `gl_Position.w = 1 - z / eye`.
- Whole pixels, or the picture is slightly blurred beside the real text.

**What goes wrong.**

- No WebGL, a drawing that fails, no real graphics card (`failIfMajorPerformanceCaveat: true`): the page simply changes.
- `webglcontextlost` can come at any time: drop the turn, and make a new context at the next one.
- A page takes about 16 MB on a sharp screen (calculated). Those that only pass by are drawn at half the resolution, and all is freed at the end.
- Text fades in only where the reader sees it come: a first page that started from blank dimmed at each click.

### Check coverage throughout the motion

Decide which parts of the frame should stay covered and which should reveal the next layer. Give the surface underneath a conspicuous temporary color. Mark a detail on the moving layer and the point it should stay attached to.

1. **Find the first exposed edge.** Play the longest move in both directions. Inspect all four edges during the widest view, a direction change and the return to live content. Resize or change zoom during the move and again near the end. Include tall and wide crops. A sidebar can leave a narrow drawing area on a wide screen.
2. **Measure in the layer’s coordinates.** Take the visible rectangle after clipping and layout. For a flat image, map its corners back through the current transform. For a planar backdrop in 3D, intersect the corner rays from the final camera pose with the extended plane. Size the backdrop to contain those intersections. If a ray never reaches the plane, changing its size cannot help. Check the viewing angle.
3. **Check the anchor separately.** If the temporary color shows, compare the required area with the drawn bounds and any mask. If the area stays covered but the marked detail slides or stretches, check the transform origin and texture mapping. For example, extend a scrolling landscape with more tiles at the same scale and keep the horizon fixed.
4. **Prove the check can fail.** Replay the failing pose on the old version or deliberately shorten the layer. Sample along the edges, including corners, wherever coverage is required. Repeat after the fix, then remove the markers and watch for seams or jumps at normal speed. Record the actual drawing area, pixel ratio and how zoom was changed.

#### A desk under a turning book

In Ocarina, jumping from the first page to the last at 25% browser zoom exposed the lower edge as the camera pulled back to show the cover. An adjacent turn skipped that pose. Reflow preserved the original sheet proportions while changing the visible area. The fixed 5 × 5 desk ended inside the shot.

For this centered desk parallel to the image plane, each required dimension is the visible span at desk depth plus twice the absolute camera offset along that axis. Measure after pan and landing zoom. The scene keeps the original minimum, adds 1% overscan to the required span and scales the existing plane. Centered texture coordinates and mirrored repeats proportional to that scale keep the wood grain anchored.

The original developer’s Chromium trial simulated 25% zoom at 880 × 4256, 1000 × 800 and 5000 × 690 CSS pixels. Across five camera positions in each direction, exposed corners fell from 28 of 120 to zero. Pixel ratio was unreported. Corner samples leave the rest of each edge unchecked. Native zoom at 25%, 50%, 100% and 200%, including changes during retreat and landing, remains a separate playback check.

## The shade

Black on light paper, white on dark paper: a dark page shows its bend by what shines on it.

- One light, straight above. Under the page, a wide shadow that pales as it rises and a tight one near the ground. In a stack, the first page alone casts a full one, the others 30 % of it, or everything goes black.
- One soft fixed shadow along the spine while the book is open: little work, and much of the effect.

## Several pages

The logic held through the three models:

- Sheet `n` has page `n` on its front and page `n + 1` on its back; the base shows the last one. A page that turns alone is apart ([what the model cannot do](#what-the-model-cannot-do)), as are [the ends of the book](#the-ends-of-the-book).
- Each has a position and a speed, updated at each frame. It never overtakes the one before it. A new destination adds sheets under the stack or sends some back; one on the other side closes the stack first.
- The time depends on how many pages turn: [how long it lasts](#how-long-it-lasts). Seven pages in under two seconds were too fast.
- From four pages on (from two at first), the book opens one page too far, slows, hangs, and that page comes back with the destination on it. A shorter jump goes nowhere past its target.
- Past the last article come a blank page, the cover in a long jump, then what the book lies on; before the first, the same the other way round. The cover rises higher and stays a moment. **These sheets are not pages**: taken for one, the blank page sent the pages the wrong way after a click.
- Meanwhile the menu is `inert` and fades to 45 %, in 300 ms. Back and Forward still work, so a turn must accept a new destination.

### The ends of the book

Reworked once the movement had been approved, over four versions, until its reader found it perfect. The same holds for the first page and for the last.

**The cover came out for a single page.** Going to the last article from its neighbor lifted the whole end of the book. The code asked whether the target was an end, never how many pages were turning. On the way to the first or the last article:

| Pages turned | What plays |
| --- | --- |
| 1 | an ordinary turn, the back of the page blank |
| 2 | the blank page, without the cover |
| 3 to 7 | the cover lifts, the book settles on the blank page, the article lies down over it |

The limit was first 4, a choice of the notes' author, since "many pages" had no figure; the last decision is 3. Give it a name, and ask the reader.

**The last article showed twice**: on the back of the sheet before it, and on its own sheet just behind. Three fixes were needed.

| Fix | What its reader saw |
| --- | --- |
| The back of the sheet before is blank | the blank page came _before_ the article, as if the article ended the book; and the double stayed when one page turned |
| The blank page comes last, on a sheet that turns into the article while hidden | what settled last was still the last sheet of the book, so the article still felt like its end |
| The first and the last page of the book **are blank and stay blank**; the article has a sheet of its own, which lies down over them | an empty moment at first, then approved |

The sheet of the article leaves with the others, blank on both sides, or the article would be seen twice. It is printed once its front is out of sight, past 0.55 of its turn. When the book has settled, it lies down.

**The empty moment.** That sheet first went away to 0.9 of its turn, and nothing was left standing at the spine: the book looked empty, and no longer held together. It now stops at 0.62, out of sight and still standing, and is in place 0.2 to 0.3 s after the cover is down (measured), for about 1.5 s before (estimated from pictures). A pause with nothing at the spine breaks the book, however short the turn.

**The test that passed on the wrong fix** looked for the double on long jumps alone, and never at the order of what is seen. It now asks, on what is sent to the graphics card, whether the text of the target can be seen in two places in one frame: never, over 11 turns at both ends, and in 82 frames of 284 on an unfinished version, which shows that it can fail. With it, 27 cases of clicks and interruptions. In Brave without a window, the last version in English only: not in Safari nor Firefox, not in the light theme, not on the site online.

### The thickness of the cover

**A thickness is a face, not a painted band.** The cover is one sheet, and its thickness was first a band of color painted on it, along the free edge. Its reader found it lost at 3 px (dark gray on black), "not perfect, but enough" at 42, then not constant: it seemed to shrink as the cover turned.

A painted band narrows with the face that carries it, as `|cos(angle)|`. The side of a real board is square to that face, and goes as `|sin(angle)|`: the exact reverse. The band of 42 px on the screen, for a page of 700 px (calculated by the notes):

| Progress of the turn | 0 % | 20 % | 30 % | 50 % | 80 % |
| --- | --- | --- | --- | --- | --- |
| Painted band | 42 px | 30 px | about 3 px | 47 px | 53 px |

Wide with the cover near flat on either side, where no side should show (the perspective enlarges it past 42 px on the way back down), and nearly gone with the free edge upright, near 30 %, where it should show most. A wider band only made the fault easier to see.

Now a small four-sided face stands at the free edge. With `t` the thickness and `a` the angle of the paper there:

- It goes from the edge `(x, z)` to `(x + t·sin a, z − t·cos a)`. The perspective gives its width: no formula for it.
- It is drawn only when it faces the eye: `cos a·(eyeX − x) + sin a·(eyeZ − z) > 0`.
- It uses the shader of the page, with two points in place of the whole curve, painted entirely as edge.
- The painted band is gone: a cover that lies flat shows no edge.

Neither the time nor the order of the pages moved. The notes had not looked at it in a browser; the maintainer then found it perfect. Nobody has reported on the light theme, Safari, Firefox, a phone or a tablet.

### What the model cannot do

A real book shows two pages at once, the site one article. For a page that turns alone, no back is fully faithful:

| On the back | Result |
| --- | --- |
| the destination | it shows twice |
| a third article | nothing twice, but the wrong order |
| the rest of the article being left | the right order, but it did not work for one page |
| **blank, the destination fading in from 0 to 100 % with the turn** | the choice made |

In a jump, the back carries on with its own article.

### Turning back, and closing the book

Turning back is the forward turn played backwards: the spine never moves. On the way back to the start, the book shuts, its whole cover shows for one second, then it opens again on the page. Three faults came with it:

- **It never shut**: the sheet was drawn backwards and still stopped where the forward turn stops. Rewinding a drawing does not rewind what it means: think its stopping points again.
- **The first fix did nothing**: it removed the sheet that tells the animation to go as far as the cover, and lint, types and build passed. A capture showed it, a log of each sheet's position said why.
- **It opened again as a white page**: the mark of the cover was taken off when the return began. The captures showed the book shut and the arrival, never the reopening, and it had been reported as working.

The cover also lost its shine, which was tied to the back of the sheet.

The page does not scroll while sheets turn: wheel, touch and keys are held for that time alone, and the scrollbar can still be dragged. Not checked: the keys, a trackpad, the feel of the home page. Very long jumps may show nearly bare sheets (not measured), and the movement was seen in still captures only.

### How long it lasts

The animation knew "one" and "several", never "how many": two pages took more than twice as long as one, then almost nothing changed up to seven. From the click to the real page, in Brave (measured):

| Pages turned | Before | After |
| --- | --- | --- |
| 1 | 2.0 s | 1.3 to 1.4 s |
| 2 | 4.8 s | 2.4 s |
| 3 | 4.8 s | 3.0 s |
| 4 | 5.4 s | 3.5 s |
| 7 | 5.6 s | 4.7 s |

Seven pages took 4.9 s until the ends were reworked. Towards an end of the book, three take 3.0 to 3.2 s and four 3.4 s.

Each page adds time, and less than the one before:

```ts
const share = (pages - 1) / (7 - 1); // 0 for one page, 1 for the whole book
const duration = 1200 + (4700 - 1200) * share ** 0.65; // in ms
```

At a power of 1, every page adds as much. Close to 0, two pages last as long as seven, which was the fault.

**Look at the steps, not only at the durations.** With the pages already loaded, one to seven take 1.1, 2.2, 2.9, 3.3, 3.8, 4.2 and 4.6 s (measured): 1.1 s more, then 0.7, then about 0.4 each.

**The clock changes, not the movement.** Spacing, braking, pause and return depend on one another, and had taken several versions to be approved. So each frame gives the same movement a little more time than has passed:

```ts
const tempo = usualDuration / wantedDuration; // 1.2 for seven pages, 1.6 for one
advance(turn, elapsed * tempo);
```

- The usual duration is measured: 1.95 s for one page, 4.8 s for several. Towards an end of the book it was set from the measured result, 5.7 s with the cover and 4.9 s without.
- What is not the movement stays on real time: a page that loads, a text that fades in.
- A click halfway changes the number of pages, so the tempo slides to its new value in about 250 ms. At once, every page in the air would jerk. If nothing has lifted yet, it changes at once.
- **The settings of the time have names of their own**: one page, the longest jump, the growth between them, the slide after a click. Those of the movement are left alone, since the usual duration is measured from them.

Checked in Brave without a window: 21 timed jumps, 11 turns at the ends of the book, and 27 cases of clicks and interruptions, which end on the right page. Not checked: Safari, Firefox, the site online, how smooth the change of tempo looks. Its reader then judged it by eye and found it perfect, and that is what decides.

**Which page is page one** is asked before the first line. The menu listed the articles newest first; the book, like its printed edition, goes by date. Both now read the date of each article, and the menu only says which ones exist.

## Flicker: what caused it

| What was seen | Cause | Remedy |
| --- | --- | --- |
| The destination shimmers | its text is visible twice, flat and on the page passing over it | show another page underneath until the end |
| The destination shows, pale, just before it arrives | it is also on the back of the sheet before it | give it a sheet of its own, printed once out of sight ([the ends of the book](#the-ends-of-the-book)) |
| Text shimmers at an angle | too few pixels for its detail | mipmaps |
| Light and dark bands in a long turn | bright text and edges of pages that only pass by | text at 16 % on those, fainter edges |
| A page goes pale after a click | that softening, on a page being read | soften only what is not visible yet |
| A page stays blank after quick clicks | its text was loading when the destination changed | ask for it again |
| The page vanishes at the end | removed before it had left | let it leave past the spine |

From the first page to the last, in Brave (measured, one run each, the dark film in WebGL in a slightly lower window):

| | Flat fold, HTML | Bent page, HTML | Bent page, WebGL |
| --- | --- | --- | --- |
| Layers for the pages | not counted | up to 144 | 1 |
| Spots whose brightness reverses four times or more, dark and light theme | 63 % and 63 % | 24 % and 27 % | 18 % and 25 % |
| Duration | 4 s | 5.3 s | 5.6 s |

These durations are from before the speed followed the number of pages.

In WebGL the only slow frames, up to 0.12 s, come in the first 0.4 s, while the pages are sent to the card. **The measure compares two versions, it is no verdict**: it adds up over time, so compare turns that last as long, or divide by the duration; and some that scored better were still seen to flicker.
