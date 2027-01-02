/**
 * The Gitflow dashboard (`gitflow/index.html`): what each train and each batch carried, how it was reviewed, and what
 * is on its way to `dev` and `main`, drawn from the data of `../gitflow-report.ts`.
 *
 *     gitflow.json ──> flowSteps ──┬──> flowLayout ──> the flow: a lane per branch, a group per train
 *                                  ├──> carriedBy  ──> what a selection highlights, and lists beside it
 *                                  ├──> pipelineAt ──> the overview: what waits at each step, at any date
 *                                  ├──> trainLayout, parcelLayout ──> trains on a track, batches on a belt
 *                                  └──> flowDetails ─> what a click opens under each drawing
 *
 * Key design decisions:
 *     - From left to right goes the order of the merges, not the calendar: twenty merges of one afternoon would be one
 *       dot. A train is a group: what it carries is spread evenly on both sides of it, and joins one stem under it, so
 *       that no line crosses a neighbor's.
 *     - An SVG of our own rather than Graphs' Mermaid: its lanes are fixed, and a drawing that never moves an item lets
 *       the reader compare two selections.
 *     - One pull request is reached by Tab, the others by the arrows: hundreds of stops would trap a keyboard. The same
 *       content is a table under the drawing.
 *     - Trains and batches are drawn as what they are called, on one line that scrolls inside its tab: a car is a pull
 *       request, as long as it is big, and a parcel grows with what it holds. Rejected: a card for each, a page of
 *       twenty screens.
 *     - What moves is scenery, slow and in loops: the sleepers, hills and clouds pass, the cars tremble by a pixel,
 *       each on its own beat, and the parcels never leave their place on the belt. Styles do it, by `transform` and
 *       `opacity` alone, for the marks in view only; the script offsets the train scenery when a reader
 *       scrolls. The dashes of what is on its way climb to the arrow's head: the few that are open, drawn again as
 *       they go. One button stops all of it (`../report-motion.ts`).
 *     - The overview is a pipeline, one mark per pull request, and a slider that takes it back to any merge: how work
 *       piles up and leaves is seen, where a figure gives one moment. It moves only when asked, and `Pause` stops it.
 *     - A review is a dot per finding, pass by pass. Rejected: a bar of its passes, two for nearly every train.
 *     - What was closed without a merge is a list apart, under the drawing: part of the story, not of the flow, and no
 *       figure counts it.
 *     - The table of a review gives no severity: the page says how many findings there were, and never guesses more.
 *     - Titles and branch names are written by others: always set as text, never as markup.
 *
 * Invariants, checked by `../__tests__/gitflow-report.test.ts`:
 *     - Each pull request is drawn once, on the lane of what it is, and each arrow leaves or reaches one drawn.
 *     - A train stands above the middle of all it carries, and no two groups overlap.
 *     - The pipeline of the present is what the report says waits, and a train's changes reach `dev` with it.
 *     - A selection highlights what it carries and what carried it, and can be let go in each drawing.
 *     - Nothing moves when the browser asks for less movement, and a loop ends where it began.
 *     - A station gives the commit its train left on `dev`, or says that the train has not arrived.
 */
import { initReportMotion, motionStyle } from '../report-motion.ts';
import { arr, f, num, renderDashboardPage, type DashboardRun, type DashRuntime } from './kit.ts';

/** A pull request as the drawing needs it. */
export interface FlowStep {
  readonly number: number;
  readonly title: string;
  readonly head: string;
  readonly base: string;
  readonly kind: string;
  readonly type: string;
  readonly isOpen: boolean;
  readonly openedAt: string;
  readonly mergedAt: string;
  /** The commit that merged it into its base, empty while it is open. */
  readonly commit: string;
  readonly files: number;
  readonly additions: number;
  readonly deletions: number;
  readonly packages: readonly string[] | null;
  readonly issues: readonly number[];
  readonly review: string;
  readonly passes: readonly {
    readonly pass: string;
    readonly head: string;
    readonly findings: number | null;
    readonly fixedBy: string;
    readonly lesson: string;
  }[];
  readonly reviewsOnGitHub: number;
  readonly train: number | null;
  readonly aboard: string;
  readonly batch: number | null;
  readonly isWaiting: boolean;
  readonly runs: { readonly total: number; readonly failed: number } | null;
  readonly lacks: readonly string[];
}

/** A tile of scenery, drawn in lines and repeated along the drawing; its color comes from the page's own. */
function tile(width: number, height: number, d: string, fill: 'none' | '#000' = 'none'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}"><path fill="${fill}" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0/${String(width)}px ${String(height)}px repeat-x`;
}

/** Clouds, far hills and their trees, near trees: the nearer, the faster they pass. */
const CLOUDS = tile(
  520,
  34,
  'M40 24a7 7 0 0 1 2-14a11 11 0 0 1 21-3a9 9 0 0 1 14 7a5 5 0 0 1-1 10ZM300 32a5 5 0 0 1 1-10a8 8 0 0 1 15-2a6 6 0 0 1 10 5a4 4 0 0 1-1 7Z',
);

// Layered valley ridges receding behind one another; each distant ridge ends on the nearer slope that hides it.
const HILLS = tile(
  1760,
  40,
  [
    'M0 33Q140 20 310 28Q460 36 620 24Q740 14 910 31Q1080 37 1230 23Q1370 12 1540 29Q1660 38 1760 33',
    'M226.9 25.3Q410 12 540.6 28.8',
    'M828.1 24.2Q1040 11 1153.8 28.8',
    'M1540 29Q1655 16 1760 22M0 22Q38 24.5 71.9 27.8',
    'M147.5 25.3Q240 10 315.2 20.5',
    'M472 22.3Q555 8 620 24',
    'M927.9 19.5Q1080 4 1230 23',
    'M396.9 19.5V15.5M393.4 15.5l3.5-6l3.5 6Z',
    'M752.5 20.8V16.8M749 16.8l3.5-6l3.5 6Z',
    'M1377.5 19V15M1374 15l3.5-6l3.5 6Z',
    'M1652.5 20.8V16.8M1649 16.8l3.5-6l3.5 6Z',
  ].join(''),
);

// Closed crowns and separate trunks share one path for the outline and its opaque backing.
const TREES = [
  'M40 45V31M40 31q-11 0-9-9q-3-10 9-12q12 2 9 12q2 9-9 9Z',
  'M178 45V37M168 37l7-10h-4l7-11l7 11h-4l7 10Z',
  'M306 45V39M299 39l7-10l7 10Z',
  'M322 45V33M322 33q-8 0-7-7q-2-8 7-9q9 1 7 9q1 7-7 7Z',
].join('');

/** Four steps of a roller's quarter turn, one under the other: its cross then looks the same, and it starts again. */
const ROLLERS = tile(
  26,
  80,
  [0, 1, 2, 3]
    .map((step) => {
      const [x, y] = [Math.cos((step * Math.PI) / 8) * 4, Math.sin((step * Math.PI) / 8) * 4].map((one) =>
        Number(one.toFixed(2)),
      );

      const middle = 10 + step * 20;

      return `M8 ${String(middle)}a5 5 0 1 0 10 0a5 5 0 1 0-10 0M${String(13 - (x ?? 0))} ${String(middle - (y ?? 0))}l${String(2 * (x ?? 0))} ${String(2 * (y ?? 0))}M${String(13 + (y ?? 0))} ${String(middle - (x ?? 0))}l${String(-2 * (y ?? 0))} ${String(2 * (x ?? 0))}`;
    })
    .join(''),
);

// Draw the whole wall once in the report. Every door meets the floor just above the conveyor.
const WORKSHOP = tile(
  1440,
  94,
  [
    ...[45, 505, 665, 985, 1305].map((x) => `M${String(x)} 56V16h70v40ZM${String(x + 35)} 16V56M${String(x)} 36h70`),
    // A tiny door beside the double loading doors.
    'M213 91V69h14v22ZM222 80h1',
    'M242 91V5h138v86ZM311 5V91M250 13h53v20h-53ZM319 13h53v20h-53ZM303 49v10M319 49v10',
    // A round top and a porthole.
    'M798 91V52a22 22 0 0 1 44 0V91ZM813 52a7 7 0 1 0 14 0a7 7 0 1 0-14 0M832 70h4',
    // A rolling shutter.
    'M1130 91V23h82v68ZM1130 34h82M1130 45h82M1130 56h82M1130 67h82M1130 78h82M1163 84h16',
  ].join(''),
);

const HOOKS = tile(260, 30, 'M0 3H260');

/** All that loops on this page, which its button pauses. */
const LOOPS = [
  '.flow-scene i',
  '.flow-ground i',
  '.flow-belt',
  '.flow-ride',
  '.flow-rim',
  '.flow-puff',
  '.flow-arrow.open',
];

const GITFLOW_STYLE = `
@media(max-width:639px){
  .controls:has(>[data-report-motion]){flex-wrap:nowrap}
  .controls:has(>[data-report-motion]) select{min-height:44px}
  [data-report-motion]{flex:none;width:44px;height:44px;padding:0;gap:0;font-size:0}
  [data-report-motion]::before{content:"";width:14px;height:16px;border-inline:5px solid currentColor}
  :root[data-still] [data-report-motion]::before{width:0;height:18px;border-left:15px solid currentColor;border-right:0;clip-path:polygon(0 0,100% 50%,0 100%)}
}
.flow-frame{display:flex;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg);overflow:hidden}
.flow-lanes{flex:none;border-right:1px solid var(--border-soft);background:var(--surface)}
.flow-lanes text{font:600 12px var(--mono);fill:var(--fg-soft)}
.flow-box{position:relative;flex:1 1 auto;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch}
.flow-box svg{display:block;position:relative}
.flow-frame.scenic{position:relative}
.flow-scene{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.flow-scene i,.flow-ground i{position:absolute;left:0;right:calc(-1*var(--tile));background:var(--ink,var(--border-soft));mask:var(--drawn)}
#panel-trains .flow-scene,.flow-scene .windows{opacity:var(--report-motion,1)}
.flow-puff{filter:opacity(var(--report-motion,1))}
.flow-ground{position:absolute;left:0;min-width:100%;overflow:hidden;pointer-events:none}
/* One extra tile for the loop, one for the scroll offset, even when traveling backward. */
.flow-scene :is(.clouds,.hills,.trees){right:calc(-2*var(--tile));translate:calc(-1*mod(var(--travel,0px)*var(--share),var(--tile)))}
.flow-scene .clouds{--share:.1;--tile:520px;--drawn:${CLOUDS};--time:260s;top:4px;height:34px}
.flow-scene .hills{--share:.2;--tile:1760px;--drawn:${HILLS};--time:440s;top:44px;height:40px}
.flow-scene .trees{--share:.5;--tile:380px;--drawn:${tile(380, 46, TREES)};--solid:${tile(380, 46, TREES, '#000')};--time:38s;top:40px;height:46px;mask:none;background:none}
.flow-scene .trees::before,.flow-scene .trees::after{content:"";position:absolute;inset:0}
.flow-scene .trees::before{background:var(--bg);mask:var(--solid)}
.flow-scene .trees::after{background:var(--border);mask:var(--drawn)}
.flow-scene .windows{--tile:1440px;--drawn:${WORKSHOP};top:28px;height:94px;translate:calc(-1*mod(var(--offset,0px),var(--tile)))}
.flow-scene .hooks{animation-direction:reverse!important;--tile:260px;--drawn:${HOOKS};--time:65s;top:2px;height:30px;mask:none;background:none}
.flow-scene .hooks::before{content:"";position:absolute;inset:0;background:var(--ink,var(--border-soft));mask:var(--drawn)}
.flow-scene .hook{position:absolute;top:2px;width:14px;transform-origin:7px 1px;will-change:transform;fill:none;stroke:var(--ink,var(--border-soft));stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
:root[data-still] .flow-scene .hook{transform:none!important}
@media(prefers-reduced-motion:reduce){.flow-scene .hook{transform:none!important}}
.flow-ground .ties{--tile:16px;--drawn:none;--time:.8s;--ink:repeating-linear-gradient(90deg,var(--border) 0 4px,transparent 4px 16px);top:0;height:5px}
.flow-ground .rollers{--tile:0px;--drawn:${ROLLERS};--ink:var(--fg-soft);top:1px;height:80px}
.flow-chain{position:absolute;inset:0 16px;overflow:hidden}
.flow-puff{fill:var(--fg-soft);opacity:0;pointer-events:none;transform-box:fill-box;transform-origin:bottom right}
.flow-rim{fill:none;stroke:var(--fg-soft);stroke-width:1.25;transform-box:view-box}
.flow-node.picked .flow-rim{stroke:var(--accent-fg)}
.flow-branch{stroke:var(--fg-soft);stroke-width:3}
.flow-lane{stroke:var(--border-soft);stroke-width:1}
.flow-arrow{fill:none;stroke:var(--border);stroke-width:1.5}
.flow-arrow.on{stroke:var(--accent);stroke-width:2.5}
.flow-arrow.open{stroke-dasharray:4 4;stroke-dashoffset:var(--dash)}
.flow-node{cursor:pointer;outline:none}
.flow-node .shape{fill:var(--surface);stroke:var(--fg-soft);stroke-width:1.5}
.flow-node.open .shape{stroke-dasharray:4 3}
.flow-node text{font:500 11px var(--mono);fill:var(--fg)}
.flow-node:hover .shape{stroke:var(--accent)}
.flow-node:focus-visible .shape{stroke:var(--accent);stroke-width:3}
.flow-node.on .shape{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2}
#panel-trains .flow-node.on:not(.picked) .shape{fill:color-mix(in srgb,var(--accent) 12%,var(--surface))}
.flow-node text.kind{font-size:10px;fill:var(--muted)}
.flow-node.picked text.kind{fill:var(--accent-fg)}
.flow-caption{font:500 11px var(--mono);fill:var(--muted)}
.flow-rail{stroke:var(--fg-soft);stroke-width:2}
.flow-coupling{stroke:var(--fg-soft);stroke-width:2}
.flow-belt{fill:none;stroke:var(--fg-soft);stroke-width:2}
.flow-tape{fill:none;stroke:var(--border);stroke-width:1.5}
.flow-reinforcement{fill:var(--fg-soft)}
.flow-node.picked .flow-reinforcement{fill:var(--accent-fg)}
.flow-flap{fill:none;stroke:var(--fg-soft);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.flow-node.picked .flow-flap{stroke:var(--accent);stroke-width:2}
.flow-node.picked .inner{fill:var(--bg)}
.flow-node.picked .flow-tape{stroke:var(--accent-fg);opacity:.5}
.flow-badge{pointer-events:none}
.flow-badge rect{fill:var(--ok-soft,var(--surface));stroke:var(--ok);stroke-width:1.5}
.flow-badge circle,.flow-badge path{fill:none;stroke:var(--ok);stroke-width:1.75;stroke-linecap:round}
.flow-badge text{font:600 13px var(--mono);fill:var(--fg)}
.flow-node.picked .shape{fill:var(--accent);stroke:var(--accent)}
.flow-node .shape.flow-wall{fill:var(--surface)}
.flow-node.picked text.in{fill:var(--accent-fg)}
.flow-svg.picking .flow-node:not(.on):not(.picked){opacity:.45}
.flow-inspector{margin-top:var(--gutter)}
#panel-overview .card>.card-note,#panel-reviews .card>.card-note{margin-bottom:var(--gutter)}
.flow-card{overflow-wrap:anywhere;padding:16px 18px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.flow-card+.flow-card{margin-top:var(--gutter)}
.flow-card h3{margin:0;font:600 15.5px/1.4 var(--sans)}
.flow-facts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.flow-card h4{margin:20px 0 10px;font:600 13px var(--sans);color:var(--muted)}
.flow-list{display:grid;grid-template-columns:max-content minmax(0,1fr);column-gap:8px;margin:0;padding:0;list-style:none}
.flow-list li{display:grid;grid-column:1/-1;grid-template-columns:subgrid;align-items:baseline;overflow-wrap:anywhere;padding:7px 0;border-bottom:1px solid var(--border-soft);font-size:14px;line-height:1.45}
.flow-list li:last-child{border-bottom:0}
.flow-list a{font:500 13px var(--mono);justify-self:start}
.flow-card a,.flow-list a{text-decoration:underline;text-underline-offset:3px}
.flow-list .muted{grid-column:2;font-size:13px}
.flow-card summary,.flow-more summary{min-height:40px;display:flex;align-items:center;gap:8px;cursor:pointer;font:500 14px var(--sans)}
.flow-card summary::before,.flow-more summary::before{content:'▸';color:var(--muted)}
.flow-card [open]>summary::before,.flow-more[open]>summary::before{content:'▾'}
.flow-more{margin-top:var(--gutter);min-width:0}
@media(forced-colors:active){.flow-node.picked .shape{fill:Highlight}.flow-node .shape.flow-wall{fill:Canvas}.flow-node.picked text.in,.flow-node.picked .flow-reinforcement{fill:HighlightText}.flow-node.on .shape{stroke:Highlight;stroke-width:3}}
.pipe{display:grid;gap:var(--gutter);align-content:start}
.pipe-stage{min-width:0;padding:16px 18px;border:1px solid var(--border-soft);border-radius:var(--r-md);background:var(--bg)}
.pipe-stage h3{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0;font:600 14px/1.4 var(--sans)}
.pipe-count{font:600 22px/1 var(--mono);font-variant-numeric:tabular-nums}
.pipe-group{margin-top:12px;min-width:0}
.pipe-group summary{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px;min-height:44px;cursor:pointer;list-style:none}
.pipe-group summary::-webkit-details-marker{display:none}
.pipe-label{flex:1 0 100%;font:500 13px var(--sans);color:var(--fg-soft)}
.pipe-label::before{content:'▸';margin-right:6px;color:var(--muted)}
.pipe-group[open] .pipe-label::before{content:'▾'}
.pipe-marks{display:flex;flex-wrap:wrap;align-items:flex-end;gap:5px;min-width:0}
.pipe-parcel{display:flex;justify-content:center;flex:none;width:11px;height:11px;border:1px solid var(--fg-soft);border-radius:2px;background:var(--surface)}
.pipe-parcel::before{content:'';height:5px;border-left:3px solid var(--fg-soft)}
.pipe-car{position:relative;width:24px;height:14px;margin-bottom:5px;border:1.5px solid var(--fg-soft);border-radius:3px;background:var(--surface)}
.pipe-car::after{content:'';position:absolute;left:2px;bottom:-6px;width:5px;height:5px;border-radius:50%;background:var(--fg-soft);box-shadow:12px 0 0 var(--fg-soft)}
.pipe-drawing{width:100%;min-width:0}
.pipe-track{display:block}
.pipe-gauge{display:block;height:0}
.pipe-row{display:flex;align-items:flex-end;gap:5px;position:relative;width:fit-content}
.pipe-track.detour .pipe-row{height:25px;margin-inline:16px;border-bottom:1px solid var(--fg-soft)}
.pipe-track.detour .pipe-row:not(:last-child){width:auto;margin-bottom:11px}
.pipe-row:nth-child(even){flex-direction:row-reverse}
.pipe-track.detour .pipe-row:nth-child(even):last-child{margin-left:auto}
.pipe-row:nth-child(even) .pipe-engine{transform:scaleX(-1)}
.pipe-row:not(:last-child)::after{content:'';position:absolute;top:100%;right:-16px;width:16px;height:37px;border:1px solid var(--fg-soft);border-left:0;border-radius:0 16px 16px 0}
.pipe-row:nth-child(even)::after{right:auto;left:-16px;transform:scaleX(-1)}
.pipe-engine{flex:none;fill:var(--surface);stroke:var(--fg-soft);stroke-width:4}
.pipe-time{margin-bottom:20px}
.pipe-area{display:block;width:calc(100% - 20px);height:52px;margin:8px 10px 0}
.pipe-area path{fill:var(--accent-soft);stroke:var(--accent);stroke-width:1.5;vector-effect:non-scaling-stroke}
.pipe-range{display:block;width:100%;height:44px;margin:-22px 0 0;appearance:none;background:none;cursor:pointer}
.pipe-range::-webkit-slider-runnable-track{height:2px;background:var(--fg-soft)}
.pipe-range::-moz-range-track{height:2px;background:var(--fg-soft)}
.pipe-range::-webkit-slider-thumb{appearance:none;width:20px;height:20px;margin-top:-9px;border:2px solid var(--bg);border-radius:50%;background:var(--accent)}
.pipe-range::-moz-range-thumb{box-sizing:border-box;width:20px;height:20px;border:2px solid var(--bg);border-radius:50%;background:var(--accent)}
.pipe-controls{gap:6px}
.pipe-controls .ctl-btn{padding-inline:8px;min-width:60px}
.pipe-date{overflow-wrap:anywhere;font:500 13px var(--mono);font-variant-numeric:tabular-nums;color:var(--muted)}
.pass-list{display:grid;gap:4px;margin-top:16px}
.pass-row{display:grid;grid-template-columns:minmax(0,1fr);gap:8px 16px;padding:12px 0;border-bottom:1px solid var(--border-soft)}
.pass-dots{display:grid;gap:6px}
.pass{display:grid;grid-template-columns:9ch minmax(0,1fr);align-items:center;gap:8px;font:500 13px var(--mono);color:var(--fg-soft)}
.pass-marks{display:grid;grid-template-columns:repeat(24,minmax(0,9px));gap:3px}
.pass i{aspect-ratio:1;border-radius:50%;background:var(--g-core)}
.pass:nth-child(even) i{background:var(--g-kit)}
.pass:first-child i{background:var(--accent)}
.pass-row .mono{font-size:13px;overflow-wrap:anywhere}
.pass-text{font:500 13px var(--mono);font-variant-numeric:tabular-nums}
@media(min-width:760px){.pipe{grid-template-columns:repeat(2,minmax(0,1fr))}.pass-row{grid-template-columns:170px minmax(0,1fr)}.pass-text{grid-column:2}}
@media(min-width:1024px){.pipe{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.7fr) minmax(0,1.15fr)}}
@media(prefers-reduced-motion:no-preference){
:root[data-still]{--report-motion:0}
.flow-scene i:not(.windows),.flow-ground i{animation:flow-pass var(--time) linear infinite}
.flow-belt{animation:flow-tread 1.2s linear infinite}
@keyframes flow-tread{to{stroke-dashoffset:calc(-1 * var(--pitch))}}
.flow-ground .rollers{animation:flow-roll 1.2s steps(4) infinite}
.rides .flow-ride{animation:flow-ride var(--beat,1.2s) ease-in-out var(--from,0s) infinite}
.rides .flow-rim{animation:flow-turn var(--turn,1.6s) linear infinite}
.rides .flow-puff{animation:flow-puff 3.6s linear var(--from,0s) infinite}
.flow-arrow.open{animation:flow-climb .9s linear infinite}
@keyframes flow-climb{to{stroke-dashoffset:calc(var(--dash) - 8px)}}
@keyframes flow-pass{to{transform:translateX(calc(-1*var(--tile)))}}
@keyframes flow-roll{to{transform:translateY(-80px)}}
@keyframes flow-ride{0%,46%,100%{transform:none}18%{transform:translateY(-1px)}30%{transform:translateY(.4px)}64%{transform:translateY(-.6px)}}
@keyframes flow-turn{to{transform:rotate(1turn)}}
@keyframes flow-puff{0%{opacity:0;transform:translate(0,0) scale(.25)}10%{opacity:.65;transform:translate(-3.2px,-1.5px) scale(.45)}40%{opacity:.5;transform:translate(-12.8px,-5px) scale(.85)}75%{opacity:.22;transform:translate(-24px,-8.5px) scale(1.15)}100%{opacity:0;transform:translate(-32px,-10px) scale(1.35)}}
}
@media(prefers-reduced-motion:no-preference){.new{animation:pipe-in .4s ease-out}@keyframes pipe-in{from{opacity:0;transform:translateY(-6px)}}}
@media(forced-colors:active){.pass-list .pass i{background:CanvasText}.pipe-area path{fill:none}}
.flow-printed{display:none}
@media print{.flow-svg.picking .flow-node{opacity:1}.flow-frame:has(+.flow-printed){display:none}.flow-printed{display:block}}
`;

/** The steps in the page's data, each field read for what it is. */
export function flowSteps(rt: Pick<DashRuntime, 'arr' | 'b' | 'f' | 'n' | 's'>, raw: unknown): readonly FlowStep[] {
  const orNull = (value: unknown): number | null => (typeof value === 'number' ? value : null);
  const texts = (value: unknown): readonly string[] => rt.arr(value).map((item) => rt.s(item));

  return rt.arr(rt.f(raw, 'steps')).map((step) => {
    const review = rt.f(step, 'review');
    const runs = rt.f(step, 'runs');
    const packages = rt.f(step, 'packages');

    return {
      number: rt.n(rt.f(step, 'number')),
      title: rt.s(rt.f(step, 'title')),
      head: rt.s(rt.f(step, 'head')),
      base: rt.s(rt.f(step, 'base')),
      kind: rt.s(rt.f(step, 'kind')),
      type: rt.s(rt.f(step, 'type')),
      isOpen: rt.s(rt.f(step, 'state')) === 'open',
      openedAt: rt.s(rt.f(step, 'openedAt')),
      mergedAt: rt.s(rt.f(step, 'mergedAt')),
      commit: rt.s(rt.f(step, 'commit')),
      files: rt.n(rt.f(step, 'files')),
      additions: rt.n(rt.f(step, 'additions')),
      deletions: rt.n(rt.f(step, 'deletions')),
      packages: Array.isArray(packages) ? texts(packages) : null,
      issues: rt.arr(rt.f(step, 'issues')).map((issue) => rt.n(issue)),
      review: rt.s(rt.f(review, 'state')),
      passes: rt.arr(rt.f(review, 'passes')).map((pass) => ({
        pass: rt.s(rt.f(pass, 'pass')),
        head: rt.s(rt.f(pass, 'head')),
        findings: orNull(rt.f(pass, 'findings')),
        fixedBy: rt.s(rt.f(pass, 'fixedBy')),
        lesson: rt.s(rt.f(pass, 'lesson')),
      })),
      reviewsOnGitHub: rt.n(rt.f(step, 'reviewsOnGitHub')),
      train: orNull(rt.f(step, 'train')),
      aboard: rt.s(rt.f(step, 'aboard')),
      batch: orNull(rt.f(step, 'batch')),
      isWaiting: rt.b(rt.f(step, 'isWaiting')),
      runs:
        typeof runs === 'object' && runs !== null
          ? { total: rt.n(rt.f(runs, 'total')), failed: rt.n(rt.f(runs, 'failed')) }
          : null,
      lacks: texts(rt.f(step, 'lacks')),
    };
  });
}

/** What a selection highlights: the pull requests it carries, and those that carried it. */
export function carriedBy(steps: readonly Pick<FlowStep, 'number' | 'train' | 'batch'>[], picked: number) {
  const step = steps.find(({ number }) => number === picked);
  const carried = steps.filter(({ train, batch }) => train === picked || batch === picked).map(({ number }) => number);
  const train = steps.find(({ number }) => number === step?.train);

  const carriers = [step?.train, step?.batch, train?.batch].filter((number) => typeof number === 'number');

  return { carried, carriers: [...new Set(carriers)] };
}

/**
 * What waited at each stage at a given moment: for a train, on a train still open, on dev for a batch. `when` is a date
 * in ISO 8601; without one, the present.
 */
export function pipelineAt<
  Step extends Pick<
    FlowStep,
    'number' | 'kind' | 'base' | 'openedAt' | 'mergedAt' | 'train' | 'batch' | 'isWaiting' | 'aboard'
  >,
>(steps: readonly Step[], when = '9') {
  const mergedAt = new Map(steps.map((step) => [step.number, step.mergedAt]));
  const isPast = (date: string | undefined): boolean => date !== undefined && date !== '' && date <= when;
  const isMerged = (number: number | null): boolean => number !== null && isPast(mergedAt.get(number));
  const isOpen = (step: Step): boolean => isPast(step.openedAt) && !isPast(step.mergedAt);
  const changes = steps.filter(({ kind }) => ['change', 'update', 'wagon'].includes(kind));

  return {
    // A back-merge of main waits for no train, and yet for the same thing: to reach dev.
    toBoard: steps.filter((step) => step.kind !== 'train' && step.base !== 'main' && isOpen(step)),
    trains: steps
      .filter((step) => step.kind === 'train' && isOpen(step))
      .map((train) => ({
        train,
        cars: changes.filter((step) => step.train === train.number && isPast(step.mergedAt)),
      })),
    // Aboard a train that has no pull request yet, or had none at that moment, by its branch.
    aboard: changes.flatMap((step) => {
      const openedAt = steps.find(({ number }) => number === step.train)?.openedAt;

      if (openedAt !== undefined)
        return isPast(step.mergedAt) && !isPast(openedAt) ? [{ ...step, aboard: step.base }] : [];

      return step.aboard !== '' && isPast(step.mergedAt) ? [step] : [];
    }),
    // One that reached main outside a batch, before there were any, never waited there.
    onDev: changes.filter(
      (step) =>
        (step.batch !== null || step.isWaiting) &&
        (step.train === null ? isPast(step.mergedAt) : isMerged(step.train)) &&
        !isMerged(step.batch),
    ),
    toMain: steps.filter((step) => step.base === 'main' && isOpen(step)),
    batches: steps.filter((step) => step.kind === 'batch' && isPast(step.mergedAt)),
    // By a batch, a release or a hotfix: each brings changes to main.
    delivered: steps.filter(({ kind, batch }) => !['train', 'back-merge'].includes(kind) && isMerged(batch)),
  };
}

/**
 * The train each pull request belongs to. One still open has not joined yet: its base says which train it is for. A
 * train is never carried by another, or what it carries itself would have no place.
 */
function flowTrains(steps: readonly Pick<FlowStep, 'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train'>[]) {
  const trains = steps.filter(({ kind }) => kind === 'train');

  return new Map(
    steps.flatMap(({ number, kind, train, isOpen, base }) => {
      const its = trains.find((one) => one.number === train || (isOpen && one.head === base));

      return kind === 'train' || its === undefined ? [] : [[number, its.number] as const];
    }),
  );
}

/**
 * Where each pull request and each arrow goes, on five lanes: a train stands above the middle of what it carries, and
 * a space parts it from its neighbors.
 */
export function flowLayout(
  steps: readonly Pick<FlowStep, 'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train'>[],
  last: number,
) {
  const lanes = { main: 40, batch: 118, dev: 196, train: 274, change: 384 };
  const column = 58;
  const gap = 38;
  const trainOf = flowTrains(steps);

  const latest = new Set((last > 0 ? steps.slice(-last) : steps).map(({ number }) => number));
  // A train is shown with all it carries, or it would seem to have carried less.
  const shown = steps.filter((step) => latest.has(step.number) || latest.has(trainOf.get(step.number) ?? 0));
  const at = new Map<number, number>();
  let right = 12;

  for (const step of shown) {
    const train = trainOf.get(step.number);

    // Placed with its train.
    if (train !== undefined && shown.some(({ number }) => number === train)) continue;

    const carried = step.kind === 'train' ? shown.filter((one) => trainOf.get(one.number) === step.number) : [];
    const width = Math.max(1, carried.length) * column;

    at.set(step.number, right + width / 2);

    for (const [index, { number }] of carried.entries()) at.set(number, right + (index + 0.5) * column);

    right += width + gap;
  }

  const nodes = shown
    .map(({ number, kind, base, isOpen }) => ({
      number,
      isOpen,
      isWide: ['train', 'batch', 'release', 'hotfix', 'back-merge'].includes(kind),
      base,
      kind,
      x: at.get(number) ?? 0,
      y:
        kind === 'train'
          ? lanes.train
          : kind === 'back-merge'
            ? lanes.dev
            : ['batch', 'release', 'hotfix'].includes(kind)
              ? lanes.batch
              : lanes.change,
    }))
    // From left to right, as the arrow keys go; a train after the change right under it.
    .sort((one, other) => one.x - other.x || other.y - one.y);

  const arrows = shown.flatMap((step) => {
    const x = at.get(step.number) ?? 0;
    const y = nodes.find(({ number }) => number === step.number)?.y ?? 0;
    const down = (to: number) => `M${String(x)} ${String(y - 14)}V${String(to + 8)}`;
    const arrow = (path: string) => ({ from: step.number, path, isOpen: step.isOpen });
    const trainX = at.get(trainOf.get(step.number) ?? 0);

    if (trainX !== undefined) {
      const tip = lanes.train + 20;

      if (trainX === x) return [arrow(down(lanes.train + 12))];

      // Up, a rounded turn towards the train, then up again on the stem all share: its head is right on its axis.
      const turn = (y - 14 + tip) / 2 + 4;
      const side = trainX > x ? 1 : -1;
      const round = 12;

      return [
        arrow(
          [
            `M${String(x)} ${String(y - 14)}V${String(turn + round)}`,
            `Q${String(x)} ${String(turn)} ${String(x + side * round)} ${String(turn)}`,
            `H${String(trainX - side * round)}`,
            `Q${String(trainX)} ${String(turn)} ${String(trainX)} ${String(turn - round)}V${String(tip)}`,
          ].join(''),
        ),
      ];
    }

    if (step.kind === 'back-merge') return [arrow(`M${String(x)} ${String(lanes.main + 4)}V${String(y - 20)}`)];

    // From dev up to the batch, then from the batch to main.
    if (step.kind === 'batch')
      return [arrow(`M${String(x)} ${String(lanes.dev - 4)}V${String(y + 20)}`), arrow(down(lanes.main))];

    return step.base === 'dev' ? [arrow(down(lanes.dev))] : step.base === 'main' ? [arrow(down(lanes.main))] : [];
  });

  return { lanes, nodes, arrows, width: Math.max(300, right - gap + 12), height: 432 };
}

/** The time between two dates, in its largest unit; empty when one is missing. */
export function flowDuration(from: string, to: string): string {
  const minutes = Math.round((Date.parse(to) - Date.parse(from)) / 60_000);

  if (Number.isNaN(minutes)) return '';

  return minutes < 60
    ? `${String(minutes)} min`
    : minutes < 48 * 60
      ? `${String(Math.round(minutes / 60))} h`
      : `${String(Math.round(minutes / 1440))} days`;
}

/** A pull request's number, leading to it on GitHub. */
function flowLink(rt: Pick<DashRuntime, 'el'>, number: number): HTMLAnchorElement {
  const link = rt.el('a', undefined, `#${String(number)}`);

  link.href = `https://github.com/mojo-molotov/figatellultimate/pull/${String(number)}`;

  return link;
}

/** A commit's short name, leading to it on GitHub. */
function flowCommit(rt: Pick<DashRuntime, 'el'>, commit: string): HTMLAnchorElement {
  const link = rt.el('a', 'mono', commit.slice(0, 7));

  link.href = `https://github.com/mojo-molotov/figatellultimate/commit/${commit}`;

  return link;
}

/** Pull requests in a list, each with its number, its title and what `note` says of it. */
function flowList<T extends Pick<FlowStep, 'number' | 'title'>>(
  rt: Pick<DashRuntime, 'el'>,
  steps: readonly T[],
  note: (step: T) => string,
): HTMLUListElement {
  const list = rt.el('ul', 'flow-list');

  for (const step of steps) {
    const item = rt.el('li');
    const said = note(step);

    item.append(flowLink(rt, step.number), rt.el('span', 'flow-title', step.title));

    if (said !== '') item.append(rt.el('span', 'muted', said));

    list.append(item);
  }

  return list;
}

/** The passes of a review, or why there are none to show. */
function flowReview(rt: Pick<DashRuntime, 'el'>, step: FlowStep): HTMLElement {
  if (step.review !== 'read' || step.passes.length === 0) {
    const text = rt.el(
      'p',
      'card-note',
      step.review === 'unreadable'
        ? 'Review not in the expected format. Read it on GitHub: '
        : step.reviewsOnGitHub > 0
          ? `Reviewed on GitHub (${String(step.reviewsOnGitHub)}): `
          : step.review === 'read'
            ? 'Not reviewed yet: '
            : 'No review in the description: ',
    );

    text.append(flowLink(rt, step.number));

    return text;
  }

  const wrap = rt.el('div', 'table-wrap');
  const table = rt.el('table');
  const head = rt.el('tr');
  const body = rt.el('tbody');
  const thead = rt.el('thead');

  wrap.tabIndex = 0;
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', `Review of #${String(step.number)}`);

  for (const label of ['Pass', 'Commit', 'Findings', 'Fixed in', 'Skills updated'])
    head.append(rt.el('th', label === 'Findings' ? 'num' : undefined, label));

  for (const { pass, head: read, findings, fixedBy, lesson } of step.passes) {
    const row = rt.el('tr');

    row.append(
      rt.el('td', undefined, pass),
      rt.el('td', 'mono', read.slice(0, 12)),
      rt.el('td', 'num', findings === null ? 'n/a' : String(findings)),
      rt.el('td', undefined, fixedBy === '' ? 'n/a' : fixedBy),
      rt.el('td', undefined, lesson === '' ? 'n/a' : lesson),
    );
    body.append(row);
  }

  thead.append(head);
  table.append(thead, body);
  wrap.append(table);

  return wrap;
}

/** Everything known of one pull request: its figures, what it carries, its review. */
function flowDetails(rt: DashRuntime, steps: readonly FlowStep[], step: FlowStep): HTMLElement {
  const card = rt.el('article', 'flow-card');
  const title = rt.el('h3');
  const facts = rt.el('div', 'flow-facts');
  const carried = steps.filter(({ train, batch }) => train === step.number || batch === step.number);
  const took = flowDuration(step.openedAt, step.mergedAt);

  title.append(flowLink(rt, step.number), ` ${step.title}`);

  for (const [text, tone] of [
    [step.isOpen ? 'open' : `merged ${step.mergedAt.slice(0, 10)}`, step.isOpen ? 'accent' : 'ok'],
    [`${step.kind} to ${step.base}`, 'neutral'],
    [
      `${String(step.files)} ${step.files === 1 ? 'file' : 'files'}, +${String(step.additions)} -${String(step.deletions)}`,
      'neutral',
    ],
    [took === '' ? '' : `merged in ${took}`, 'neutral'],
    [
      step.runs === null
        ? ''
        : `${String(step.runs.total - step.runs.failed)} of ${String(step.runs.total)} CI runs passed`,
      step.runs !== null && step.runs.failed > 0 ? 'warn' : 'neutral',
    ],
    [step.train === null ? '' : `on train #${String(step.train)}`, 'neutral'],
    [step.aboard === '' ? '' : `on ${step.aboard}`, 'accent'],
    [step.batch === null ? '' : `in batch #${String(step.batch)}`, 'neutral'],
    [step.isWaiting ? 'not on main yet' : '', 'accent'],
  ] as const)
    if (text !== '') facts.append(rt.el('span', `chip chip-${tone}`, text));

  card.append(title, facts);

  if (step.isOpen) {
    const needs = step.lacks.length > 0 ? ` It still needs ${step.lacks.join(', ')}.` : '';

    card.append(rt.el('p', 'card-note', `Not merged into ${step.base} yet.${needs}`));
  } else if (step.commit !== '') {
    const merge = rt.el('p', 'card-note', `Commit on ${step.base}: `);

    merge.append(flowCommit(rt, step.commit));
    card.append(merge);
  }

  if (step.packages !== null && step.packages.length > 0)
    card.append(rt.el('p', 'card-note', `Packages: ${step.packages.join(', ')}.`));

  const issues = [...new Set([step, ...carried].flatMap((one) => one.issues))];

  if (issues.length > 0)
    card.append(rt.el('p', 'card-note', `Issues closed: ${issues.map((issue) => `#${String(issue)}`).join(', ')}.`));

  if (['train', 'batch', 'hotfix'].includes(step.kind) || step.review !== 'none' || step.reviewsOnGitHub > 0)
    card.append(rt.el('h4', undefined, 'Review'), flowReview(rt, step));

  if (carried.length > 0) {
    card.append(
      rt.el('h4', undefined, `${String(carried.length)} pull ${carried.length === 1 ? 'request' : 'requests'}`),
    );

    for (const [type, label] of [
      ['feature', 'Features'],
      ['fix', 'Fixes'],
      ['docs', 'Documentation'],
      ['tooling', 'Tooling'],
      ['other', 'Other'],
    ] as const) {
      const ofType = carried.filter((one) => one.type === type);

      if (ofType.length === 0) continue;

      const group = rt.el('details');

      group.open = carried.length <= 8;
      group.append(
        rt.el('summary', undefined, `${label}: ${String(ofType.length)}`),
        flowList(rt, ofType, (one) => (one.kind === 'change' ? '' : one.kind)),
      );
      card.append(group);
    }
  }

  return card;
}

/** What a station says: the commit its train left on `dev`, or that the train has not arrived. */
function flowStation(rt: Pick<DashRuntime, 'el'>, steps: readonly FlowStep[], train: FlowStep): HTMLElement {
  const card = rt.el('article', 'flow-card');
  const text = rt.el('p', 'card-note');
  const cars = steps.filter((step) => step.train === train.number).length;

  if (train.isOpen) {
    const needs = train.lacks.length > 0 ? ` It still needs ${train.lacks.join(', ')}.` : '';

    card.append(rt.el('h3', undefined, 'The train has not arrived yet'));
    text.append('Expected on dev: ', flowLink(rt, train.number), ` ${train.title}.${needs}`);
  } else {
    const title = rt.el('h3', undefined, 'dev at ');

    title.append(train.commit === '' ? 'an unknown commit' : flowCommit(rt, train.commit));
    card.append(title);
    text.append(
      'Train ',
      flowLink(rt, train.number),
      ` arrived on ${train.mergedAt.slice(0, 10)} with ${String(cars)} pull ${cars === 1 ? 'request' : 'requests'}.`,
    );
  }

  card.append(text);

  return card;
}

/** The outline of a locomotive, 94 wide and 53 high, its chimney in front. */
function locomotive(): string {
  return 'M0 100V50Q0 47 3 47H31Q34 47 34 50V66H54V56H50V51H67V56H63V66H72Q84 66 84 78V86L94 100Z';
}

function mountFlowOverview(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-overview');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const moments = steps.filter(({ mergedAt }) => mergedAt !== '').sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));
  const last = moments.length - 1;

  // GitHub timestamps can tie. Keep later merges in the same second open until their own turn.
  const snapshot = (at: number) => {
    const when = moments[at]?.mergedAt;

    if (when === undefined || moments[at + 1]?.mergedAt !== when) return pipelineAt(steps, when);

    const later = new Set(moments.slice(at + 1).filter((step) => step.mergedAt === when));

    return pipelineAt(
      steps.map((step) => (later.has(step) ? { ...step, mergedAt: '' } : step)),
      when,
    );
  };

  const waited = moments.map((_, at) => snapshot(at).onDev.length);
  const most = Math.max(1, ...waited);
  let seen = new Set<string>();
  let visible = new Set<string>();
  const opened = new Set<string>();

  const needs = ({ lacks }: FlowStep): string =>
    lacks.length === 0 ? 'Ready to merge.' : `Still needs ${lacks.join(', ')}.`;

  /** One mark per pull request, those that just came in coming into view. */
  const marks = (of: readonly FlowStep[], stageName: 'queue' | 'train' | 'dev' | 'main'): HTMLElement => {
    const row = rt.el('span', 'pipe-marks');

    row.setAttribute('aria-hidden', 'true');

    for (const { number, title } of of) {
      const key = `${stageName}:${String(number)}`;
      const shape = stageName === 'queue' || stageName === 'train' ? 'pipe-car' : 'pipe-parcel';

      visible.add(key);
      const mark = rt.el('span', seen.has(key) ? shape : `${shape} new`);

      mark.addEventListener('mousemove', (event) => {
        rt.tip(event, `#${String(number)} ${title}`);
      });
      mark.addEventListener('mouseleave', rt.hideTip);
      row.append(mark);
    }

    return row;
  };

  /** A group that opens on its list, and stays open as the date changes. */
  const group = (
    key: string,
    label: string,
    drawing: readonly (Element | string)[],
    content: readonly HTMLElement[],
  ): HTMLElement => {
    const box = rt.el('details', 'pipe-group');
    const summary = rt.el('summary');

    summary.append(rt.el('span', 'pipe-label', label), ...drawing);
    box.open = opened.has(key);
    box.addEventListener('toggle', () => {
      if (box.open) opened.add(key);
      else opened.delete(key);
    });
    box.append(summary, ...content);

    return box;
  };

  const stage = (name: string, count: number, empty: string, content: readonly HTMLElement[]): HTMLElement => {
    const box = rt.el('section', 'pipe-stage');
    const title = rt.el('h3', undefined, name);

    title.append(rt.el('span', 'pipe-count', String(count)));
    box.append(title, ...(content.length === 0 ? [rt.el('p', 'card-note', empty)] : content));

    return box;
  };

  const engine = (): SVGElement => {
    const svg = rt.svg('svg', { class: 'pipe-engine', viewBox: '-2 45 98 58', width: '40', height: '24' });

    svg.setAttribute('aria-hidden', 'true');
    svg.append(rt.svg('path', { d: locomotive() }));

    return svg;
  };

  // Observe a zero-height gauge so adding rows cannot resize the observed element.
  const tracks = new ResizeObserver((entries) => {
    // Changing the grid's height during delivery would notify its ancestor observer too late.
    requestAnimationFrame(() => {
      for (const { target, contentRect } of entries) {
        if (!target.isConnected) continue;

        const track = target.nextElementSibling;

        if (!track || !contentRect.width) continue;

        const cars = [...track.querySelectorAll('.pipe-car')];
        const locomotive = track.querySelector('.pipe-engine');

        if (!locomotive) continue;

        // Each 24px car takes a 5px gap. Leave 16px on either side for turns.
        const detour = cars.length * 29 + 40 > contentRect.width;
        const space = contentRect.width - (detour ? 32 : 0);
        const capacity = Math.max(1, Math.floor((space + 5) / 29));
        const last = Math.max(1, Math.floor((space - 40) / 29));

        track.classList.toggle('detour', detour);
        track.replaceChildren();

        while (cars.length > last) {
          const row = rt.el('span', 'pipe-row');

          row.append(...cars.splice(0, Math.min(capacity, cars.length - 1)));
          track.append(row);
        }

        const end = rt.el('span', 'pipe-row');

        end.append(...cars, locomotive);
        track.append(end);
      }
    });
  });

  const trainTrack = (cars: readonly FlowStep[]): HTMLElement => {
    const track = marks(cars, 'train');

    track.className = 'pipe-track';
    const gauge = rt.el('span', 'pipe-gauge');

    const drawing = rt.el('span', 'pipe-drawing');

    drawing.append(gauge, track);
    track.append(engine());
    tracks.observe(gauge);

    return drawing;
  };

  const stages = rt.el('div', 'pipe');
  const range = rt.el('input', 'pipe-range');
  const date = rt.el('p', 'pipe-date');

  date.setAttribute('aria-live', 'polite');
  const previous = rt.el('button', 'ctl-btn', 'Previous');
  const next = rt.el('button', 'ctl-btn', 'Next');
  const play = rt.el('button', 'ctl-btn', 'Replay');
  let timer = 0;

  const draw = (at: number): void => {
    const isNow = at >= moments.length - 1;

    const { toBoard, trains, aboard, onDev, toMain, batches, delivered } = isNow ? pipelineAt(steps) : snapshot(at);

    const lastBatch = batches.at(-1);
    const carried = trains.reduce((sum, { cars }) => sum + cars.length, aboard.length);

    visible = new Set<string>();
    tracks.disconnect();
    stages.textContent = '';
    stages.append(
      stage(
        'Waiting to reach dev',
        toBoard.length,
        'No pull requests waiting',
        toBoard.length === 0
          ? []
          : [
              group(
                'board',
                'Pull requests',
                [marks(toBoard, 'queue')],
                [flowList(rt, toBoard, isNow ? needs : () => '')],
              ),
            ],
      ),
      stage('On a train', carried, 'No open trains', [
        ...trains.map(({ train, cars }) =>
          group(
            `train ${String(train.number)}`,
            `Train #${String(train.number)}`,
            [trainTrack(cars)],
            [flowList(rt, [train, ...cars], (step) => (isNow && step.isOpen ? needs(step) : ''))],
          ),
        ),
        ...[...new Set(aboard.map((step) => step.aboard))].map((name) => {
          const cars = aboard.filter((step) => step.aboard === name);

          return group(name, name, [trainTrack(cars)], [flowList(rt, cars, () => '')]);
        }),
      ]),
      stage(
        'Waiting for a batch',
        onDev.length,
        'main is up to date with dev.',
        [
          ['feature', 'Features'],
          ['fix', 'Fixes'],
          ['docs', 'Documentation'],
          ['tooling', 'Tooling'],
          ['other', 'Other'],
        ].flatMap(([type = '', label = '']) => {
          const ofType = onDev.filter((step) => step.type === type);

          return ofType.length === 0
            ? []
            : [
                group(
                  type,
                  `${label} ${String(ofType.length)}`,
                  [marks(ofType, 'dev')],
                  [flowList(rt, ofType, () => '')],
                ),
              ];
        }),
      ),
      stage('Merged into main', delivered.length, 'No batches yet', [
        ...(toMain.length === 0 ? [] : [flowList(rt, toMain, isNow ? needs : () => 'Open')]),
        ...(lastBatch === undefined
          ? []
          : [
              group(
                'main',
                `Batches ${String(batches.length)}`,
                [marks(batches, 'main')],
                [flowList(rt, [...batches].reverse(), ({ mergedAt }) => mergedAt.slice(0, 10))],
              ),
              rt.el('p', 'card-note', `Latest: ${lastBatch.mergedAt.slice(0, 10)}`),
            ]),
      ]),
    );

    seen = visible;

    range.value = String(at);
    const merge = moments[at];
    const move = merge === undefined ? '' : `#${String(merge.number)} merged into ${merge.base}`;
    const stamp = merge?.mergedAt.slice(0, 19).replace('T', ' ') ?? '';

    date.textContent = merge === undefined ? 'Now' : `${isNow ? 'Now, last merge' : stamp + ' UTC'}, ${move}`;
    range.setAttribute('aria-valuetext', `${date.textContent}, ${String(onDev.length)} waiting for a batch`);
    previous.setAttribute('aria-disabled', String(at <= 0));
    next.setAttribute('aria-disabled', String(at >= last));

    if (timer === 0) play.textContent = at >= last ? 'Replay' : 'Play';
  };

  const stop = (): void => {
    window.clearInterval(timer);
    timer = 0;
    play.textContent = Number(range.value) >= last ? 'Replay' : 'Play';
  };

  for (const button of [previous, play, next]) button.type = 'button';

  const step = (by: number): void => {
    const at = Number(range.value) + by;

    if (at < 0 || at > last) return;

    stop();
    date.setAttribute('aria-live', 'polite');
    draw(at);
  };

  previous.addEventListener('click', () => {
    step(-1);
  });
  next.addEventListener('click', () => {
    step(1);
  });
  play.addEventListener('click', () => {
    if (timer !== 0) {
      stop();

      return;
    }

    date.setAttribute('aria-live', 'off');
    let at = Number(range.value);

    if (at >= last) {
      at = 0;
      draw(at);
    }

    play.textContent = 'Pause';
    timer = window.setInterval(() => {
      at += 1;
      draw(at);

      if (at === last) stop();
    }, 1500);
  });

  range.type = 'range';
  range.min = '0';
  range.max = String(Math.max(0, moments.length - 1));
  range.setAttribute('aria-label', 'Merge');
  range.addEventListener('input', () => {
    date.setAttribute('aria-live', 'off');
    stop();
    draw(Number(range.value));
  });

  // How many changes waited for a batch at each merge, under the slider that goes through them.
  const width = Math.max(1, moments.length - 1);
  const area = rt.svg('svg', { class: 'pipe-area', viewBox: `0 0 ${String(width)} 100`, preserveAspectRatio: 'none' });

  area.setAttribute('aria-hidden', 'true');
  area.append(
    rt.svg('path', {
      d: `M0 100${waited.map((count, index) => `L${String(index)} ${String(100 - (count / most) * 96)}`).join('')}L${String(width)} 100Z`,
    }),
  );

  const card = rt.el('section', 'card');

  card.id = 'gitflow-pipeline';
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const ctls = rt.el('div', 'controls');
  const time = rt.el('div', 'pipe-time');

  text.append(
    rt.el('h2', undefined, 'Pipeline'),
    rt.el('p', 'card-note', 'Pull requests at each step. Move the slider to see an earlier date.'),
  );
  ctls.classList.add('pipe-controls');
  ctls.append(previous, play, next);
  head.append(text);

  if (last > 0) head.append(ctls);

  time.append(rt.el('p', 'card-note', `Changes waiting for a batch: ${String(most)} at most`), area, range);
  // Measure the natural grid and animate its parent so the animation never feeds back into the measurement.
  const frame = rt.el('div', 'pipe-frame');

  frame.append(stages);
  card.append(head, date, ...(last > 0 ? [time] : []), frame);

  {
    let height = 0;
    let transition: Animation | undefined;

    new ResizeObserver(() => {
      const nextHeight = stages.offsetHeight;

      if (nextHeight === height) return;

      const from = transition?.playState === 'running' ? frame.offsetHeight : height;

      transition?.cancel();
      height = nextHeight;

      if (
        !from ||
        !height ||
        document.documentElement.hasAttribute('data-still') ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;

      transition = frame.animate(
        [
          { height: `${String(from)}px`, overflow: 'clip' },
          { height: `${String(height)}px`, overflow: 'clip' },
        ],
        { duration: 400, easing: 'ease-out' },
      );
    }).observe(stages);
  }

  draw(moments.length - 1);

  const exceptions = rt.el('section', 'card');

  exceptions.id = 'gitflow-exceptions';
  const list = rt.el('ul', 'flow-list');

  for (const oddity of rt.arr(rt.f(raw, 'oddities'))) {
    const number = rt.n(rt.f(oddity, 'number'));
    const item = rt.el('li');

    item.append(
      flowLink(rt, number),
      rt.el('span', 'flow-title', rt.s(rt.f(oddity, 'what'))),
      rt.el('span', 'muted', steps.find((step) => step.number === number)?.title ?? ''),
    );
    list.append(item);
  }

  exceptions.append(
    rt.el('h2', undefined, 'Exceptions'),
    rt.el('p', 'card-note', 'Unusual merges, and trains whose CI failed, latest first.'),
    list.childElementCount === 0 ? rt.el('p', 'empty', 'No exceptions') : list,
  );
  panel.append(card, exceptions);
}

/** The button that stops what moves in a drawing, the same beside each: `initReportMotion` gives it its words. */
function flowMotion(rt: DashRuntime): HTMLButtonElement {
  const button = rt.el('button', 'ctl-btn');

  button.type = 'button';
  button.dataset['reportMotion'] = '';

  return button;
}

/**
 * What each mark of a drawing answers to: a click, the pointer, and the keys. One is reached by Tab, the others by
 * arrows. What is selected is let go by a second click, by Escape, or by a click where nothing is drawn.
 */
function flowKeys(
  rt: Pick<DashRuntime, 'tip' | 'hideTip'>,
  box: HTMLElement,
  tipOf: (number: number) => string,
  drawn: readonly {
    readonly number: number;
    readonly x: number;
    readonly radius?: number;
    readonly group: SVGElement;
  }[],
  on: {
    readonly pick: (number: number) => void;
    readonly reach: (number: number) => void;
    readonly clear: () => void;
  },
): void {
  // Set, not added: the Flow tab draws again in the same box.
  box.onclick = (event) => {
    const { target } = event;

    if (target instanceof Node && !drawn.some(({ group }) => group.contains(target))) on.clear();
  };

  drawn.forEach(({ number, x, radius = 60, group }, index) => {
    group.addEventListener('click', () => {
      on.pick(number);
    });
    group.addEventListener('mousemove', (event) => {
      if (event instanceof MouseEvent) rt.tip(event, tipOf(number));
    });
    group.addEventListener('mouseleave', rt.hideTip);
    group.addEventListener('focus', () => {
      // Inside its box alone: the page stays where the reader put it.
      if (x - radius < box.scrollLeft) box.scrollLeft = x - radius;
      else if (x + radius > box.scrollLeft + box.clientWidth) box.scrollLeft = x + radius - box.clientWidth;
    });
    group.addEventListener('keydown', (event) => {
      if (!(event instanceof KeyboardEvent)) return;

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        on.pick(number);

        return;
      }

      if (event.key === 'Escape') {
        on.clear();

        return;
      }

      const to = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: drawn.length - 1 }[event.key];
      const next = to === undefined ? undefined : drawn[to];

      if (next === undefined || to === -1) return;

      event.preventDefault();
      on.reach(next.number);
      next.group.focus({ preventScroll: true });
    });
  });
}

function mountFlow(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-flow');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const byNumber = new Map(steps.map((step) => [step.number, step]));
  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const ctls = rt.el('div', 'controls');
  const amount = rt.el('select', 'select-input');
  const frame = rt.el('div', 'flow-frame');
  const box = rt.el('div', 'flow-box');
  const inspector = rt.el('div', 'flow-inspector');
  const more = rt.el('details', 'flow-more');
  const table = rt.el('div', 'table-wrap');
  let picked = 0;
  let reached = 0;
  let isPlaced = false;

  for (const [value, label] of [
    ['40', 'The last 40'],
    ['120', 'The last 120'],
    ['0', 'All'],
  ] as const) {
    const option = rt.el('option', undefined, label);

    option.value = value;
    amount.append(option);
  }

  box.tabIndex = -1;
  inspector.setAttribute('aria-live', 'polite');
  table.tabIndex = 0;
  table.setAttribute('role', 'group');
  table.setAttribute('aria-label', 'Pull request list');

  const inspect = (): void => {
    const step = byNumber.get(picked);

    inspector.textContent = '';
    inspector.append(
      step === undefined
        ? rt.el('p', 'card-note', 'Select a pull request to see its details.')
        : flowDetails(rt, steps, step),
    );
  };

  const draw = (): void => {
    const layout = flowLayout(steps, Number(amount.value));
    const { lanes, nodes, arrows, width, height } = layout;
    const size = { height: String(height) };

    const names = rt.svg('svg', { ...size, class: 'flow-lanes', width: '64', viewBox: `0 0 64 ${String(height)}` });

    const svg = rt.svg('svg', {
      ...size,
      class: 'flow-svg',
      width: String(width),
      viewBox: `0 0 ${String(width)} ${String(height)}`,
    });

    names.setAttribute('aria-hidden', 'true');
    svg.setAttribute('role', 'group');
    svg.setAttribute(
      'aria-label',
      'Pull requests, oldest to latest. Use the arrow keys to move, Enter to see the details.',
    );

    for (const [name, y] of Object.entries(lanes)) {
      const label = rt.svg('text', { x: '10', y: String(y + 4) });

      label.textContent = name;
      names.append(label);
      svg.append(
        rt.svg('line', {
          x1: '0',
          x2: String(width),
          y1: String(y),
          y2: String(y),
          class: name === 'main' || name === 'dev' ? 'flow-branch' : 'flow-lane',
        }),
      );
    }

    const wires = rt.svg('g', {});

    rt.arrowDefs(svg, 'flow');
    svg.append(wires);

    const lines = arrows.map(({ from, path, isOpen }) => {
      const line = rt.svg('path', {
        d: path,
        class: isOpen ? 'flow-arrow open' : 'flow-arrow',
        'marker-end': 'url(#flow-muted)',
      });

      wires.append(line);

      // Dashes counted back from the arrow's head: on a stem that several share, theirs fall in the same places.
      if (isOpen && line instanceof SVGPathElement)
        line.style.setProperty('--dash', `${String(-(line.getTotalLength() % 8))}px`);

      return { from, line };
    });

    if (!nodes.some(({ number }) => number === reached)) reached = nodes.at(-1)?.number ?? 0;

    // Selected and no longer drawn, it would dim everything that is.
    if (!nodes.some(({ number }) => number === picked)) picked = 0;

    const drawn = nodes.map(({ number, x, y, isWide, isOpen }) => {
      const step = byNumber.get(number);

      const group = rt.svg('g', {
        class: isOpen ? 'flow-node open' : 'flow-node',
        role: 'button',
        tabindex: number === reached ? '0' : '-1',
      });

      const passes = (step?.passes ?? []).filter(({ pass }) => /^\d+$/.test(pass)).length;
      const read = passes === 0 ? '' : `, ${String(passes)} ${passes === 1 ? 'pass' : 'passes'} of review`;

      group.setAttribute('aria-label', `#${String(number)}, ${step?.kind ?? ''}: ${step?.title ?? ''}${read}`);
      // A finger's worth of room around a small mark.
      group.append(
        rt.svg('rect', { x: String(x - 24), y: String(y - 22), width: '48', height: '44', fill: 'transparent' }),
      );
      group.append(
        isWide
          ? rt.svg('rect', { class: 'shape', x: String(x - 21), y: String(y - 12), width: '42', height: '24', rx: '5' })
          : rt.svg('circle', { class: 'shape', cx: String(x), cy: String(y), r: '8' }),
      );

      const text = rt.svg('text', { x: String(x), y: String(isWide ? y + 4 : y + 24), 'text-anchor': 'middle' });

      if (isWide) text.setAttribute('class', 'in');

      text.textContent = `#${String(number)}`;
      group.append(text);

      svg.append(group);

      // How many times it was read, beside it: a magnifier and a figure as large as the names. None is not zero, the
      // inspector says why. Next to the button rather than in it: its name says the passes in words.
      if (passes > 0) {
        const left = x + (isWide ? 27 : 13);
        const badge = rt.svg('g', { class: 'flow-badge', 'aria-hidden': 'true' });
        const count = rt.svg('text', { x: String(left + 26), y: String(y + 4.5), 'text-anchor': 'middle' });

        count.textContent = String(passes);
        badge.append(
          rt.svg('rect', { x: String(left), y: String(y - 11), width: '36', height: '22', rx: '11' }),
          rt.svg('circle', { cx: String(left + 12), cy: String(y - 1), r: '3.75' }),
          rt.svg('path', { d: `M${String(left + 15)} ${String(y + 2)}l3.5 3.5` }),
          count,
        );
        svg.append(badge);
      }

      return { number, x, group };
    });

    const mark = (): void => {
      const { carried, carriers } = carriedBy(steps, picked);
      const on = new Set([...carried, ...carriers]);

      svg.setAttribute('class', picked === 0 ? 'flow-svg' : 'flow-svg picking');

      for (const { number, group } of drawn) {
        group.classList.toggle('on', on.has(number));
        group.classList.toggle('picked', number === picked);
        group.setAttribute('aria-pressed', String(number === picked));
        group.setAttribute('tabindex', number === reached ? '0' : '-1');
      }

      for (const { from, line } of lines) {
        const isOn = from === picked || on.has(from);

        line.classList.toggle('on', isOn);

        // Above the others, on the stem they share.
        if (isOn) wires.append(line);

        line.setAttribute('marker-end', `url(#flow-${isOn ? 'path' : 'muted'})`);
      }
    };

    const pick = (number: number): void => {
      picked = picked === number ? 0 : number;
      reached = number;
      mark();
      inspect();
    };

    flowKeys(rt, box, (number) => `#${String(number)} ${byNumber.get(number)?.title ?? ''}`, drawn, {
      pick,
      reach: (number) => {
        reached = number;
        mark();
      },
      clear: () => {
        picked = 0;
        mark();
        inspect();
      },
    });

    frame.textContent = '';
    box.textContent = '';
    box.append(svg);
    frame.append(names, box);
    mark();
    box.scrollLeft = width;

    const rows = rt.el('table');
    const thead = rt.el('thead');
    const header = rt.el('tr');
    const body = rt.el('tbody');

    for (const label of ['Pull request', 'Type', 'Title', 'Merged into', 'Merged on'])
      header.append(rt.el('th', undefined, label));

    for (const step of steps.filter((one) => nodes.some(({ number }) => number === one.number)).reverse()) {
      const { number } = step;
      const row = rt.el('tr');
      const cell = rt.el('td', 'mono');

      cell.append(flowLink(rt, number));
      row.append(
        cell,
        rt.el('td', undefined, step.kind),
        rt.el('td', undefined, step.title),
        rt.el(
          'td',
          undefined,
          [
            step.train === null ? step.base : `train #${String(step.train)}`,
            step.batch === null ? '' : `batch #${String(step.batch)}`,
          ]
            .filter((text) => text !== '')
            .join(', '),
        ),
        rt.el('td', 'mono', step.isOpen ? 'open' : step.mergedAt.slice(0, 10)),
      );
      body.append(row);
    }

    thead.append(header);
    rows.append(thead, body);
    table.textContent = '';
    table.append(rows);
  };

  amount.addEventListener('change', () => {
    draw();
    inspect();
  });

  // A hidden box has no width, nor one the page has not laid out yet: the latest merges come into view as soon as it
  // has one. After that, the drawing stays where the reader left it.
  const toLatest = (): void => {
    if (isPlaced || box.clientWidth === 0) return;

    isPlaced = true;
    box.scrollLeft = box.scrollWidth;
  };

  window.addEventListener('dash:tab', toLatest);
  requestAnimationFrame(toLatest);
  ctls.append(rt.labeled(amount, 'Pull requests shown'), flowMotion(rt));
  head.append(rt.el('h2', undefined, 'Flow'), ctls);
  more.append(rt.el('summary', undefined, 'Pull request list'), table);
  draw();
  inspect();
  card.append(
    head,
    frame,
    rt.legend([
      { color: 'var(--fg-soft)', label: 'main and dev', shape: 'line' },
      { color: 'var(--fg-soft)', label: 'Pull request', shape: 'dot' },
      { color: 'var(--fg-soft)', label: 'Train, batch, release, hotfix' },
      { color: 'var(--fg-soft)', label: 'Open', shape: 'dash' },
      { color: 'var(--ok)', label: 'Review passes', shape: 'dot' },
      { color: 'var(--accent)', label: 'Selected', shape: 'dot' },
    ]),
    inspector,
    more,
  );

  const refused = rt.arr(rt.f(raw, 'refused')).map((one) => ({
    number: rt.n(rt.f(one, 'number')),
    title: rt.s(rt.f(one, 'title')),
    closedAt: rt.s(rt.f(one, 'closedAt')),
  }));

  if (refused.length > 0) {
    const left = rt.el('details', 'flow-more flow-refused');

    left.append(
      rt.el('summary', undefined, `Closed without a merge (${String(refused.length)})`),
      rt.el('p', 'card-note', 'Refused, replaced or given up. No figure of this page counts them.'),
      flowList(rt, refused, ({ closedAt }) => `closed ${closedAt.slice(0, 10)}`),
    );
    card.append(left);
  }

  panel.append(card);
}

/**
 * The car that carries a pull request: the more lines it changes, the longer, within limits, and never shorter than its
 * number needs. The bigger ones ride on another model: a reinforced car, then a well car, its load set low.
 */
export function carOf({ additions, deletions }: Pick<FlowStep, 'additions' | 'deletions'>) {
  const lines = additions + deletions;

  return {
    size: Math.round(70 + Math.min(90, Math.max(0, 2.2 * (Math.sqrt(lines) - 7)))),
    model: lines < 300 ? 'box' : lines < 900 ? 'reinforced' : 'well',
  } as const;
}

/**
 * The trains on one track, the latest last: a car for each pull request, the locomotive in front, on the right, and
 * after it the station where the train arrives.
 */
export function trainLayout(
  steps: readonly Pick<
    FlowStep,
    'number' | 'kind' | 'head' | 'base' | 'isOpen' | 'train' | 'additions' | 'deletions'
  >[],
) {
  const trainOf = flowTrains(steps);
  const coupling = 8;
  let right = 24;

  const trains = steps
    .filter(({ kind }) => kind === 'train')
    .map(({ number }) => {
      const left = right;

      const cars = steps
        .filter((step) => trainOf.get(step.number) === number)
        .map((step) => {
          const car = { number: step.number, x: right, ...carOf(step) };

          right += car.size + coupling;

          return car;
        });

      const x = right;
      // Leave room for “expected” even without cars. Grow by a pixel per eight of train, in even steps.
      const width = Math.min(176, 112 + 2 * Math.round((x - left) / 16));
      const start = x + 94 + 26;
      const station = { x: start, width, center: start + width / 2 };

      right = start + width + 44;

      return { number, left, x, cars, station };
    });

  return { trains, width: Math.max(300, right - 20) };
}

/**
 * The batches on their belt, the latest last: the more changes a parcel holds, the larger it is, within limits. One
 * still open has no count: what it takes is known once it is merged.
 */
export function parcelLayout(steps: readonly Pick<FlowStep, 'number' | 'kind' | 'batch' | 'isOpen'>[]) {
  let right = 32;

  const parcels = steps
    .filter(({ kind }) => ['batch', 'release', 'hotfix'].includes(kind))
    .map(({ number, kind, isOpen }) => {
      const held = steps.filter((step) => step.batch === number && !['train', 'back-merge'].includes(step.kind)).length;

      const size = Math.round(Math.min(118, 72 + 5 * Math.sqrt(held)));
      const x = right;

      right += size + 40;

      return { number, kind, count: isOpen ? null : held, size, x };
    });

  return { parcels, width: Math.max(300, right - 8) };
}

/**
 * A drawing that scrolls sideways inside its tab, each of its marks a button that opens the details under it. `leads`
 * are the marks its list goes to, the latest one open first.
 */
function flowStrip(
  rt: DashRuntime,
  steps: readonly FlowStep[],
  strip: {
    readonly heading: string;
    readonly note: string;
    readonly label: string;
    readonly width: number;
    /** Where the drawing starts, above it nothing is drawn. */
    readonly top: number;
    readonly height: number;
    readonly ground: readonly SVGElement[];
    /** What passes behind, by the name of its style, and what runs under the marks as they scroll. */
    readonly scene: readonly string[];
    readonly under: HTMLElement;
    readonly leads: readonly number[];
    /** `lead` is the one of `leads` the mark goes with. */
    readonly marks: readonly {
      readonly number: number;
      readonly lead: number;
      readonly x: number;
      readonly radius?: number;
      readonly parts: readonly SVGElement[];
      /** What a mark that is no pull request is called, and what it opens. */
      readonly own?: { readonly name: string; readonly isOpen: boolean; readonly details: () => HTMLElement };
    }[];
  },
): HTMLElement {
  const card = rt.el('section', 'card');
  const head = rt.el('div', 'card-head');
  const text = rt.el('div');
  const ctls = rt.el('div', 'controls');
  const choice = rt.el('select', 'select-input');
  const frame = rt.el('div', 'flow-frame');
  const scene = rt.el('div', 'flow-scene');
  const box = rt.el('div', 'flow-box');
  const inspector = rt.el('div', 'flow-inspector');
  const byNumber = new Map(steps.map((step) => [step.number, step]));
  let picked = strip.leads.at(-1) ?? 0;
  let reached = picked;
  let isCentered = false;

  const svg = rt.svg('svg', {
    class: 'flow-svg',
    width: String(strip.width),
    height: String(strip.height),
    viewBox: `0 ${String(strip.top)} ${String(strip.width)} ${String(strip.height)}`,
    role: 'group',
    'aria-label': strip.label,
  });

  svg.append(...strip.ground);

  const drawn = strip.marks.map(({ number, x, radius = 60, parts, own }) => {
    const step = byNumber.get(number);

    const group = rt.svg('g', {
      class: (own ?? step)?.isOpen === true ? 'flow-node open' : 'flow-node',
      role: 'button',
      'aria-label': own?.name ?? `#${String(number)}, ${step?.kind ?? ''}: ${step?.title ?? ''}`,
    });

    group.append(...parts);
    svg.append(group);

    return { number, x, radius, group };
  });

  const show = (): void => {
    const step = byNumber.get(picked);
    const { carried } = carriedBy(steps, picked);
    const mark = strip.marks.find(({ number }) => number === picked);

    for (const { number, group } of drawn) {
      group.classList.toggle('picked', number === picked);
      group.classList.toggle('on', carried.includes(number) || (mark?.own !== undefined && number === mark.lead));
      group.setAttribute('aria-pressed', String(number === picked));
    }

    choice.value = String(mark?.lead ?? 0);
    inspector.textContent = '';

    inspector.append(
      mark?.own?.details() ??
        (step === undefined
          ? rt.el('p', 'card-note', 'Select a mark to see its details.')
          : flowDetails(rt, steps, step)),
    );
  };

  // Only what is in view moves: the rest would be drawn again for nobody.
  const wake = (): void => {
    const from = box.scrollLeft - 200;

    for (const { x, group } of drawn) group.classList.toggle('rides', x > from && x < from + box.clientWidth + 400);
  };

  let last = 0;
  let travel = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Always advance the baseline so resuming never replays a scroll made while still.
  const scroll = (): void => {
    const left = box.scrollLeft;
    const moved = left - last;

    last = left;
    wake();

    if (
      moved === 0 ||
      !strip.scene.includes('clouds') ||
      reduced.matches ||
      document.documentElement.hasAttribute('data-still')
    )
      return;

    travel += moved;
    scene.style.setProperty('--travel', `${String(travel)}px`);
  };

  box.addEventListener('scroll', scroll, { passive: true });

  // Moving opens nothing: a screen reader would read a whole card at each arrow.
  const reach = (number: number): void => {
    reached = number;

    for (const one of drawn) one.group.setAttribute('tabindex', one.number === reached ? '0' : '-1');
  };

  const pick = (number: number): void => {
    picked = picked === number ? 0 : number;
    reach(number);
    show();
  };

  const clear = (): void => {
    picked = 0;
    show();
  };

  const center = (): void => {
    // A hidden box has no width.
    if (box.clientWidth === 0) return;

    isCentered = true;

    const x = drawn.find(({ number }) => number === picked)?.x ?? strip.width;

    box.scrollLeft = x - box.clientWidth / 2;
    scroll();
  };

  const none = rt.el('option', undefined, 'Go to…');

  none.value = '0';
  none.hidden = true;
  choice.append(none);

  for (const number of [...strip.leads].reverse()) {
    const step = byNumber.get(number);

    const option = rt.el(
      'option',
      undefined,
      `#${String(number)}, ${step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10)}`,
    );

    option.value = String(number);
    choice.append(option);
  }

  const tipOf = (number: number): string =>
    strip.marks.find((mark) => mark.number === number)?.own?.name ??
    `#${String(number)} ${byNumber.get(number)?.title ?? ''}`;

  flowKeys(rt, box, tipOf, drawn, { pick, reach, clear });
  choice.addEventListener('change', () => {
    picked = Number(choice.value);
    reach(picked);
    show();
    center();
  });
  // The latest comes into view the first time its tab opens; after that, the drawing stays where the reader left it.
  window.addEventListener('dash:tab', () => {
    if (!isCentered) center();
  });
  box.tabIndex = -1;
  inspector.setAttribute('aria-live', 'polite');
  text.append(rt.el('h2', undefined, strip.heading), rt.el('p', 'card-note', strip.note));
  ctls.append(rt.labeled(choice, strip.heading === 'Trains' ? 'Go to train' : 'Go to batch'), flowMotion(rt));
  head.append(text, ctls);

  scene.setAttribute('aria-hidden', 'true');
  scene.append(...strip.scene.map((name) => rt.el('i', name)));

  const wall = scene.querySelector<HTMLElement>('.windows');

  if (wall !== null) {
    let previous = 0;
    let offset = 0;

    // Keep the baseline current even when still. The spare tile covers a full turn in either direction.
    box.addEventListener(
      'scroll',
      () => {
        const travel = box.scrollLeft - previous;

        previous = box.scrollLeft;

        if (
          document.documentElement.hasAttribute('data-still') ||
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
          return;

        offset += travel / 2;
        wall.style.setProperty('--offset', `${String(offset)}px`);
      },
      { passive: true },
    );
  }

  const hooks = scene.querySelector<HTMLElement>('.hooks');

  if (hooks !== null) {
    const tileWidth = 260;
    let built = 0;

    const pendulums: {
      readonly el: SVGElement;
      readonly delay: number;
      readonly omega: number;
      angle: number;
      vel: number;
    }[] = [];

    const addHook = (left: number, viewBox: string, height: string, d: string): void => {
      const hook = rt.svg('svg', {
        class: 'hook',
        viewBox,
        width: '14',
        height,
        style: `left:${String(left)}px`,
      });

      hook.append(rt.svg('path', { d }));
      hooks.append(hook);
      pendulums.push({
        el: hook,
        delay: (pendulums.length % 5) * 45,
        omega: 9.5 + (pendulums.length % 3) * 0.6,
        angle: 0,
        vel: 0,
      });
    };

    const fillHooks = (): void => {
      const needed = Math.max(8, Math.ceil(((scene.clientWidth || 1600) + tileWidth * 2) / tileWidth));

      for (; built < needed; built += 1) {
        const base = built * tileWidth;

        addHook(base + 63, '63 2 14 24', '24', 'M70 3V13a5 5 0 1 1-5 5');
        addHook(base + 193, '193 2 14 20', '20', 'M200 3V9a5 5 0 1 1-5 5');
      }
    };

    fillHooks();
    requestAnimationFrame(fillHooks);
    window.addEventListener('resize', fillHooks, { passive: true });
    document.addEventListener('dash:tab', fillHooks);

    const zeta = 0.24;
    const maxAngle = 28;
    const maxImpulse = 260;
    const maxDelay = 180;
    const impulses: { readonly time: number; readonly value: number; readonly applied: Set<number> }[] = [];
    let previous = 0;
    let raf = 0;
    let last = 0;

    const isStill = (): boolean =>
      document.documentElement.hasAttribute('data-still') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const reset = (): void => {
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }

      impulses.length = 0;
      last = 0;

      for (const one of pendulums) {
        one.angle = 0;
        one.vel = 0;
        one.el.style.transform = '';
      }
    };

    const tick = (now: number): void => {
      if (isStill()) {
        reset();

        return;
      }

      const dt = last === 0 ? 1 / 60 : Math.min(Math.max((now - last) / 1000, 0), 0.05);

      last = now;
      let active = false;

      for (let i = 0; i < pendulums.length; i += 1) {
        const one = pendulums[i];

        if (!one) continue;

        for (const event of impulses) {
          if (!event.applied.has(i) && now >= event.time + one.delay) {
            event.applied.add(i);
            one.vel += event.value;
          }
        }

        const accel = -one.omega * one.omega * one.angle - 2 * zeta * one.omega * one.vel;

        one.vel += accel * dt;
        one.angle += one.vel * dt;

        if (one.angle > maxAngle) {
          one.angle = maxAngle;
          one.vel = Math.min(0, one.vel);
        } else if (one.angle < -maxAngle) {
          one.angle = -maxAngle;
          one.vel = Math.max(0, one.vel);
        }

        if (Math.abs(one.angle) < 0.05 && Math.abs(one.vel) < 0.05) {
          one.angle = 0;
          one.vel = 0;
          one.el.style.transform = '';
        } else {
          one.el.style.transform = `rotate(${one.angle.toFixed(2)}deg)`;
          active = true;
        }
      }

      for (let j = impulses.length - 1; j >= 0; j -= 1) {
        const event = impulses[j];

        if (event && event.applied.size >= pendulums.length && now > event.time + maxDelay) impulses.splice(j, 1);
      }

      if (active || impulses.length > 0) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };

    box.addEventListener(
      'scroll',
      () => {
        const moved = box.scrollLeft - previous;

        previous = box.scrollLeft;

        if (isStill()) {
          reset();

          return;
        }

        if (Math.abs(moved) < 2) return;

        const impulse = Math.max(-maxImpulse, Math.min(maxImpulse, -moved * 2.2));

        impulses.push({ time: performance.now(), value: impulse, applied: new Set<number>() });

        if (raf === 0) raf = requestAnimationFrame(tick);
      },
      { passive: true },
    );
  }

  strip.under.setAttribute('aria-hidden', 'true');
  strip.under.style.width = `${String(strip.width)}px`;
  box.append(strip.under, svg);
  frame.classList.add('scenic');
  frame.append(scene, box);

  // On paper nothing scrolls: a list takes the drawing's place.
  const printed = flowList(
    rt,
    strip.leads.flatMap((number) => byNumber.get(number) ?? []).reverse(),
    (step) => `${step.isOpen ? 'open' : step.mergedAt.slice(0, 10)}, ${step.kind} to ${step.base}`,
  );

  printed.classList.add('flow-printed');
  card.append(head, frame, printed, inspector);
  reach(picked);
  show();
  requestAnimationFrame(center);

  return card;
}

/**
 * What runs along a whole drawing, in lengths side by side that move together: Safari leaves holes in one that moves
 * and is twenty thousand pixels wide. A length holds whole tiles of 16 and 26 pixels.
 */
function flowLengths(rt: Pick<DashRuntime, 'el'>, name: string, width: number): readonly HTMLElement[] {
  const length = 1248;

  return Array.from({ length: Math.ceil(width / length) }, (_, index) => {
    const part = rt.el('i', name);
    const left = index * length;

    part.style.cssText = `left:${String(left)}px;right:auto;width:${String(Math.min(length, width - left))}px`;

    return part;
  });
}

function mountFlowTrains(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-trains');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const { trains, width } = trainLayout(steps);

  if (trains.length === 0) {
    const empty = rt.el('p', 'empty', 'No trains yet');

    empty.id = 'gitflow-trains';
    panel.append(empty);

    return;
  }

  const label = (x: number, y: number, text: string, name: string): SVGElement => {
    const node = rt.svg('text', { x: String(x), y: String(y), 'text-anchor': 'middle', class: name });

    node.textContent = text;

    return node;
  };

  // It turns at the speed the sleepers pass: twenty pixels a second.
  const wheel = (x: number, r: number): SVGElement => {
    const y = 110 - r;

    const rim = rt.svg('circle', {
      class: 'flow-rim',
      cx: String(x),
      cy: String(y),
      r: String(r - 2),
      pathLength: '8',
      'stroke-dasharray': '1 1',
      style: `transform-origin:${String(x)}px ${String(y)}px;--turn:${((2 * Math.PI * r) / 20).toFixed(2)}s`,
    });

    const both = rt.svg('g', {});

    both.append(rt.svg('circle', { class: 'shape inner', cx: String(x), cy: String(y), r: String(r) }), rim);

    return both;
  };

  // The narrow tail starts at the chimney lip. Each curl widens as it drifts back over the cab.
  const smoke = (x: number): SVGElement => {
    const plume = rt.svg('g', { transform: `translate(${String(x)} 53)` });

    for (const delay of [0, 1.2, 2.4]) {
      plume.append(
        rt.svg('path', {
          class: 'flow-puff',
          d: 'M0 0Q-1-4-7-4C-11-3-15-5-14-8Q-18-9-19-12Q-16-10-13-11C-10-15-5-13-5-10Q1-10 2 0Z',
          style: `--from:-${String(delay)}s`,
        }),
      );
    }

    return plume;
  };

  // Each on its own beat, once or so a second, and none starting with its neighbor: together they would look like one.
  const ride = (order: number, parts: readonly SVGElement[]): SVGElement => {
    const part = (order * 0.618) % 1;

    const group = rt.svg('g', {
      class: 'flow-ride',
      style: `--beat:${(1 + part * 0.7).toFixed(2)}s;--from:-${(part * 5).toFixed(2)}s`,
    });

    group.append(...parts);

    return group;
  };

  const box = (x: number, y: number, size: number, height: number): SVGElement =>
    rt.svg('rect', {
      class: 'shape',
      x: String(x),
      y: String(y),
      width: String(size),
      height: String(height),
      rx: '5',
    });

  const lines = (d: string): SVGElement => rt.svg('path', { class: 'flow-tape', d });

  // What rides on the track, by model: a plain car, one with ribs and a second roof, one whose load is set low.
  const body = (x: number, size: number, model: string): readonly SVGElement[] => {
    if (model === 'well') return [box(x, 88, size, 10), box(x + 20, 52, size - 40, 54)];

    const plain = box(x, 62, size, 40);

    if (model === 'box') return [plain];

    const end = x + size;

    return [box(x + 8, 57, size - 16, 10), plain, lines(`M${String(x + 7)} 63V101M${String(end - 7)} 63V101`)];
  };

  const area = (x: number, size: number): SVGElement =>
    rt.svg('rect', { x: String(x), y: '44', width: String(size), height: '68', fill: 'transparent' });

  const ground = [
    rt.svg('line', { class: 'flow-rail', x1: '0', x2: String(width), y1: '111', y2: '111' }),
    ...trains.flatMap(({ number, left, x, cars, station }) => {
      const step = steps.find((one) => one.number === number);
      const day = step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10);

      return [
        // Between two cars only: a selected one lets what is behind it show.
        ...cars.map((one) =>
          rt.svg('line', {
            class: 'flow-coupling',
            x1: String(one.x + one.size),
            x2: String(one.x + one.size + 8),
            y1: '94',
            y2: '94',
          }),
        ),
        label((left + x + 94) / 2, 140, day, 'flow-caption'),
        label(station.center, 140, 'dev', 'flow-caption'),
      ];
    }),
  ];

  const marks = trains.flatMap(({ number, x, cars, station }) => [
    ...cars.map((one) => ({
      number: one.number,
      lead: number,
      x: one.x + one.size / 2,
      parts: [
        area(one.x, one.size),
        ride(one.number, [
          ...body(one.x, one.size, one.model),
          label(one.x + one.size / 2, 79, `#${String(one.number)}`, 'in'),
          label(one.x + one.size / 2, 93, steps.find((step) => step.number === one.number)?.type ?? '', 'in kind'),
        ]),
        wheel(one.x + (one.model === 'well' ? 9 : 16), 5),
        wheel(one.x + one.size - (one.model === 'well' ? 9 : 16), 5),
      ],
    })),
    {
      number,
      lead: number,
      x: x + 47,
      parts: [
        area(x, 94),
        smoke(x + 59),
        ride(number, [
          rt.svg('path', { class: 'shape', transform: `translate(${String(x)} 2)`, d: locomotive() }),
          rt.svg('rect', { class: 'shape inner', x: String(x + 8), y: '57', width: '18', height: '13', rx: '2' }),
          label(x + 45, 88, `#${String(number)}`, 'in'),
        ]),
        wheel(x + 16, 7),
        wheel(x + 44, 7),
        wheel(x + 70, 7),
      ],
    },
    ...steps
      .filter((step) => step.number === number)
      .map((train) => ({
        // A pull request's number is positive: its station takes the opposite.
        number: -number,
        lead: number,
        x: station.center,
        radius: station.width / 2 + 4,
        parts: [
          area(station.x, station.width),
          rt.svg('rect', {
            class: 'shape flow-wall',
            x: String(station.x + 10),
            y: '61',
            width: String(station.width - 20),
            height: '41',
          }),
          rt.svg('path', {
            class: 'shape',
            d: `M${String(station.x + 4)} 61l9-10h${String(station.width - 26)}l9 10Z`,
          }),
          box(station.center - 39, 68, 78, 20),
          rt.svg('rect', { class: 'shape', x: String(station.x), y: '102', width: String(station.width), height: '7' }),
          label(station.center, 82, train.isOpen ? 'expected' : train.commit.slice(0, 7), 'in'),
        ],
        own: {
          name: train.isOpen
            ? `Station, train #${String(number)} has not arrived yet`
            : `Station, dev at ${train.commit.slice(0, 7)}, where train #${String(number)} arrived`,
          isOpen: train.isOpen,
          details: () => flowStation(rt, steps, train),
        },
      })),
  ]);

  const sleepers = rt.el('div', 'flow-ground');

  sleepers.style.cssText = 'top:89px;height:5px';
  // One more tile, for what the last length uncovers.
  sleepers.append(...flowLengths(rt, 'ties', Math.max(width, 2600) + 16));

  const strip = flowStrip(rt, steps, {
    heading: 'Trains',
    note: 'Pull requests reviewed and merged into dev together. The longer a car, the more lines it changes.',
    label: 'Trains, oldest to latest. Use the arrow keys to move, Enter to see the details.',
    width,
    top: 24,
    height: 132,
    ground,
    scene: ['clouds', 'hills', 'trees'],
    under: sleepers,
    leads: trains.map(({ number }) => number),
    marks,
  });

  strip.id = 'gitflow-trains';
  panel.append(strip);
}

function mountFlowBatches(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-batches');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const { parcels, width } = parcelLayout(steps);

  if (parcels.length === 0) {
    const empty = rt.el('p', 'empty', 'No batches yet');

    empty.id = 'gitflow-batches';
    panel.append(empty);

    return;
  }

  const belt = 134;
  // At this point the box has stopped growing. A full strip distinguishes triple-digit batches.
  const reinforceAt = 100;

  const label = (x: number, y: number, text: string, name: string): SVGElement => {
    const node = rt.svg('text', { x: String(x), y: String(y), 'text-anchor': 'middle', class: name });

    node.textContent = text;

    return node;
  };

  // Fit whole treads to two straight runs and two semicircles. Safari overestimates pathLength on wide belts,
  // so set the dash and gap directly, keeping their 3:1 ratio and a pitch close to 12 pixels.
  const perimeter = 2 * (width - 32) + 20 * Math.PI;
  const pitch = perimeter / Math.round(perimeter / 12);

  const ground = [
    rt.svg('path', {
      class: 'flow-belt',
      d: `M16 ${String(belt)}H${String(width - 16)}a10 10 0 0 1 0 20H16a10 10 0 0 1 0 -20Z`,
      'stroke-dasharray': `${String(pitch * 0.75)} ${String(pitch * 0.25)}`,
      style: `--pitch:${String(pitch)}px`,
    }),
    ...parcels.map(({ number, x, size }) => {
      const step = steps.find((one) => one.number === number);

      return label(
        x + size / 2,
        belt + 40,
        step?.isOpen === true ? 'open' : (step?.mergedAt ?? '').slice(0, 10),
        'flow-caption',
      );
    }),
  ];

  const marks = parcels.map(({ number, kind, count, size, x }) => {
    const height = Math.round(size * 0.8);
    const top = belt - height - 1;
    const middle = x + size / 2;

    return {
      number,
      lead: number,
      x: middle,
      parts: [
        rt.svg('rect', {
          class: 'shape',
          x: String(x),
          y: String(top),
          width: String(size),
          height: String(height),
          rx: '4',
        }),
        count !== null && count >= reinforceAt
          ? rt.svg('rect', {
              class: 'flow-reinforcement',
              x: String(x),
              y: String(top + 10),
              width: String(size),
              height: '8',
            })
          : rt.svg('path', {
              class: count === null ? 'flow-flap' : 'flow-tape',
              // Closed and taped once merged; until then its flaps stand open.
              d:
                count === null
                  ? `M${String(x)} ${String(top + 3)}l-9 -13h${String(size / 2 - 6)}l7 13M${String(x + size)} ${String(top + 3)}l9 -13h${String(6 - size / 2)}l-7 13`
                  : `M${String(x)} ${String(top + 14)}H${String(x + size)}M${String(middle - 7)} ${String(top)}v22h14v-22`,
            }),
        label(middle, top + height / 2 + 9, `#${String(number)}`, 'in'),
        label(
          middle,
          top + height / 2 + 23,
          count === null
            ? 'not merged'
            : kind === 'batch'
              ? `${String(count)} ${count === 1 ? 'change' : 'changes'}`
              : kind,
          'in kind',
        ),
      ],
    };
  });

  // The treads run around rollers that turn; the parcels stay where they are.
  const track = rt.el('div', 'flow-ground');
  const chain = rt.el('div', 'flow-chain');

  track.style.cssText = `top:${String(belt - 12 - 1)}px;height:22px;min-width:0`;
  // Whole rollers only: the belt ends where its last parcel does.
  chain.append(...flowLengths(rt, 'rollers', Math.floor((width - 32) / 26) * 26));
  track.append(chain);

  const strip = flowStrip(rt, steps, {
    heading: 'Batches',
    note: 'A batch takes what is ready on dev to main. Releases and hotfixes are shown too.',
    label: 'Batches, oldest to latest. Use the arrow keys to move, Enter to see the details.',
    width,
    top: 12,
    height: 178,
    ground,
    scene: ['windows', 'hooks'],
    under: track,
    leads: parcels.map(({ number }) => number),
    marks,
  });

  strip.id = 'gitflow-batches';
  panel.append(strip);
}

function mountFlowReviews(rt: DashRuntime, raw: unknown): void {
  const panel = document.getElementById('panel-reviews');

  if (panel === null) return;

  const steps = flowSteps(rt, raw);
  const passesOf = ({ passes }: FlowStep) => passes.filter(({ pass }) => /^\d+$/.test(pass));
  const trains = steps.filter((step) => step.kind === 'train' && step.review === 'read').reverse();
  const card = rt.el('section', 'card');
  const bars = rt.el('div', 'pass-list');

  for (const step of trains) {
    const passes = passesOf(step);

    const row = rt.el('div', 'pass-row');
    const dots = rt.el('span', 'pass-dots');

    dots.setAttribute('aria-hidden', 'true');

    for (const { pass, findings } of passes) {
      const line = rt.el('span', 'pass');

      line.append(rt.el('span', undefined, `Review ${pass}`));

      if (findings === null) line.append('n/a');
      else if (findings === 0) line.append('No findings');
      else {
        const marks = rt.el('span', 'pass-marks');

        for (let index = 0; index < findings; index += 1) marks.append(rt.el('i'));

        line.append(marks);
      }

      dots.append(line);
    }

    const summary = rt.el('span', 'pass-text');

    if (passes.length === 0) summary.append('Not reviewed yet');
    else {
      // The visible labels are part of the hidden drawing. Numbered passes can skip a number.
      const names = passes.map(({ pass }) => `Review ${pass}`).join(', ');
      const counts = passes.map(({ findings }) => (findings === null ? 'n/a' : String(findings))).join(', then ');
      const unit = passes.length === 1 && passes[0]?.findings === 1 ? 'finding' : 'findings';

      summary.append(rt.el('span', 'spoken', `${names}. `), `${counts} ${unit}`);
    }

    row.append(rt.el('span', 'mono', `#${String(step.number)} ${step.head.replace('train/', '')}`), dots, summary);
    bars.append(row);
  }

  card.append(
    rt.el('h2', undefined, 'Findings per review pass'),
    rt.el(
      'p',
      'card-note',
      'One dot per finding. The target is two passes; one train in five, picked at random, gets a third.',
    ),
    trains.length === 0 ? rt.el('p', 'empty', 'No trains with a review in the expected format') : bars,
  );

  const others = steps
    .filter((step) => step.review !== 'none' || step.kind === 'train' || step.reviewsOnGitHub > 0)
    .reverse();

  const list = rt.el('section', 'card');

  list.append(
    rt.el('h2', undefined, 'All reviews'),
    rt.el('p', 'card-note', 'Latest first, from the pull request descriptions. Severity is not recorded.'),
  );

  for (const step of others) {
    const box = rt.el('article', 'flow-card');
    const title = rt.el('h3');

    box.style.marginTop = 'var(--gutter)';
    title.append(flowLink(rt, step.number), ` ${step.title}`);
    box.append(title, flowReview(rt, step));
    list.append(box);
  }

  panel.append(card, list);
}

/**
 * Renders the Gitflow dashboard.
 *
 * @param data - `gitflow.json`, as `gitflow-report.ts` writes it.
 * @param options - Its run, and its place among the published ones.
 * @returns The page, or `undefined` without a pull request to show.
 *
 * @example
 * renderGitflowDashboard(JSON.parse(readFileSync('files/gitflow.json', 'utf8')), { run: '12' });
 */
export function renderGitflowDashboard(data: unknown, options: DashboardRun = {}): string | undefined {
  const steps = arr(f(data, 'steps'));

  if (steps.length === 0) return undefined;

  const count = (test: (step: unknown) => boolean): number => steps.filter(test).length;
  const isMerged = (step: unknown): boolean => f(step, 'state') === 'merged';
  const trains = count((step) => f(step, 'kind') === 'train' && isMerged(step));
  const batches = count((step) => f(step, 'kind') === 'batch' && isMerged(step));

  const waiting = count((step) => f(step, 'isWaiting') === true);

  const open = count((step) => !isMerged(step));
  const oddities = arr(f(data, 'oddities')).length;

  return renderDashboardPage({
    family: 'gitflow',
    title: 'Gitflow',
    subtitle: `${String(waiting)} ${waiting === 1 ? 'change' : 'changes'} waiting for the next batch, ${String(open)} open pull ${open === 1 ? 'request' : 'requests'}.`,
    ...options,
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'flow', label: 'Flow' },
      { id: 'trains', label: 'Trains', badge: String(count((step) => f(step, 'kind') === 'train')) },
      { id: 'batches', label: 'Batches' },
      { id: 'reviews', label: 'Reviews' },
    ],
    kpis: [
      {
        label: 'Waiting for a batch',
        tab: 'overview',
        target: 'gitflow-pipeline',
        targetLabel: 'Pipeline',
        value: String(waiting),
      },
      { label: 'Trains merged', tab: 'trains', target: 'gitflow-trains', targetLabel: 'Trains', value: String(trains) },
      {
        label: 'Batches merged',
        tab: 'batches',
        target: 'gitflow-batches',
        targetLabel: 'Batches',
        value: String(batches),
      },
      {
        label: 'Merges avoided',
        tab: 'trains',
        target: 'gitflow-trains',
        targetLabel: 'Trains',
        value: String(num(f(data, 'spared'))),
        sub: 'thanks to trains',
      },
      {
        label: 'Exceptions',
        tab: 'overview',
        target: 'gitflow-exceptions',
        targetLabel: 'Exceptions',
        value: String(oddities),
      },
    ],
    data,
    extraStyle: `${GITFLOW_STYLE}${motionStyle(LOOPS)}`,
    clientHelpers: [
      flowSteps,
      carriedBy,
      pipelineAt,
      locomotive,
      flowTrains,
      flowLayout,
      flowDuration,
      flowLink,
      flowList,
      flowReview,
      flowCommit,
      flowStation,
      flowDetails,
      flowKeys,
      flowMotion,
      flowStrip,
      flowLengths,
      carOf,
      trainLayout,
      parcelLayout,
    ],
    clientFns: [mountFlowOverview, mountFlow, mountFlowTrains, mountFlowBatches, mountFlowReviews, initReportMotion],
  });
}
