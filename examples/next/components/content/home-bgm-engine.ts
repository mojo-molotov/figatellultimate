/**
 * Web Audio player of the desktop home page background music (`home-bgm.tsx`), kept apart from React.
 *
 *     leaving deck   ════════════════╪═ no bass ──> gone
 *     arriving deck     no bass ═════╪══════════════════   ──> bus ──> scroll filter and phaser ──> master
 *                                  drop
 *
 * Key design decisions:
 *     - It mixes as a live club DJ does. Both tracks play at the same tempo, beat on beat, riding equal-power channel
 *       line faders over 16 to 40 beats (up to ~14.1 s) before and/or after the bass swap. Only one deck carries the
 *       bass at a time, switched cleanly on a low-shelf filter.
 *     - Exits, entries, turn lengths (23 to 39 s), overlap lengths, six transition families (including pure EQ fader
 *       blends and two-stage DJ combos), 19 variants and five overlap layers are planned together by `planMix`, keeping
 *       recent choices from repeating back-to-back and matching every gesture to its deck's real fader level.
 *     - Each session starts briskly on a random track and entry cue inside its loop (never a soft intro), and every cue
 *       sits on an 8-beat boundary so the logo's 8-beat dance stays locked to the kicks through every transition.
 *     - Everything is set on the audio clock. The only timer prepares a mix a second early, so a late timer is not
 *       heard; a track that has not loaded in time comes in on a later phrase.
 *     - Pausing suspends the audio clock itself: the music goes on from where it was, and never starts a track again.
 */
import {
  BEAT_SEC,
  COMBO_BEATS,
  ctaWetForProximity,
  cutoffForProximity,
  defaultMixPlan,
  handBeatsOf,
  HOME_BGM_TRACKS,
  miniRollAt,
  needleAt,
  nextDropAt,
  PHRASE_BEATS,
  pickOther,
  planMix,
  playbackRateOf,
  positionIn,
  TURN_BEATS,
  type ComboVariant,
  type HandMove,
  type HomeBgmTrack,
  type MixHistoryEntry,
  type MixPlan,
  type Needle,
  type PhaserVariant,
  type Transition,
  type TransitionVariant,
} from './home-bgm-state';

const TARGET_GAIN = 0.42;
const FIRST_FADE_IN_SEC = 0.85;
const FIRST_LEAD_BEATS = 8;
const PAUSE_FADE_SEC = 0.25;
const PREPARE_AHEAD_SEC = 1;
const PHASER_FREQUENCIES = [620, 1280, 2400] as const;
const OPEN_HZ = 18_000;
const FULL_HZ = 10;
/** The bass, below this, is turned down by a shelf: a high-pass swept through it in no time would thump. */
const BASS_HZ = 240;
const NO_BASS_DB = -40;
/** Vocal midrange center and scoop depth (dB) applied during vocal-over-vocal overlaps so two voices never clash. */
const VOCAL_MID_HZ = 1150;
const VOCAL_SCOOP_DB = -11;
/** Where a track that rises starts from: airy highs, then opening down to full range. */
const FAR_HZ = 1600;
const NEAR_HZ = 1100;
const THIN_HZ = 4600;
/** Echo tone filter bounds so delayed tails shimmer above the incoming bass without muddying or clipping it. */
const ECHO_LOW_HZ = 320;
const ECHO_HIGH_HZ = 4400;
/** Where a pure DJ fader blend's leaving deck high-passes out so highs thin gently without harsh phaser swoosh. */
const FADER_THIN_HZ = 2600;
/** The bass and crossfader cuts change within a sixteenth of a beat: instant to the ear, without a click. */
const SWAP_SEC = BEAT_SEC / 16;
/** Recent mixes remembered by the planner so consecutive mixes stay distinct. */
const HISTORY_LIMIT = 4;

/** A track being played, and what a mix acts on. */
export interface Deck {
  readonly buffer: AudioBuffer;
  readonly track: HomeBgmTrack;
  readonly source: AudioBufferSourceNode;
  readonly bass: BiquadFilterNode;
  readonly mid: BiquadFilterNode;
  readonly highpass: BiquadFilterNode;
  /** What goes past the phaser, when there is one. */
  readonly dry: GainNode;
  readonly level: GainNode;
  /** When its landing cue falls, on the audio clock. */
  readonly dropAt: number;
  /** Cue beat inside the track's loop corresponding to `dropAt`. */
  readonly entryBeat: number;
}

/** The home page's music, as the toggle drives it. */
export interface HomeBgmPlayer {
  /**
   * Starts the music, or goes on from where it was paused. When `probe` is `true` (e.g. triggered from scroll), returns
   * `false` without fetching audio if the browser keeps the `AudioContext` suspended.
   */
  readonly play: (probe?: boolean) => Promise<boolean>;
  readonly pause: () => void;
  /** Muffles the music far from a call to action (`1`), and clears it near one (`0`). */
  readonly setProximity: (proximity: number) => void;
  /** Beats heard since the first drop, negative before it; `null` while nothing plays. */
  readonly beat: () => number | null;
  readonly close: () => void;
}

/**
 * Starts a track, looping between its two drops.
 *
 * @param ctx - The audio context, live or offline.
 * @param output - The node every deck plays into.
 * @param buffer - The decoded track.
 * @param track - Its tempo and its drops.
 * @param startsAt - When it starts, on the audio clock.
 * @param position - Where it starts from, in seconds of the track.
 * @param dropAt - When its landing cue falls, on the audio clock.
 * @param entryBeat - Cue beat inside the loop corresponding to `dropAt` (defaults to `0`).
 * @returns The deck.
 */
export function startDeck(
  ctx: BaseAudioContext,
  output: AudioNode,
  buffer: AudioBuffer,
  track: HomeBgmTrack,
  startsAt: number,
  position: number,
  dropAt: number,
  entryBeat = 0,
): Deck {
  const source = ctx.createBufferSource();
  const bass = ctx.createBiquadFilter();
  const mid = ctx.createBiquadFilter();
  const highpass = ctx.createBiquadFilter();
  const dry = ctx.createGain();
  const level = ctx.createGain();

  source.buffer = buffer;
  source.playbackRate.value = playbackRateOf(track);
  source.loop = true;
  source.loopStart = track.dropSec;
  source.loopEnd = track.loopEndSec;
  bass.type = 'lowshelf';
  bass.frequency.value = BASS_HZ;
  mid.type = 'peaking';
  mid.frequency.value = VOCAL_MID_HZ;
  mid.Q.value = 0.85;
  mid.gain.value = 0;
  highpass.type = 'highpass';
  highpass.frequency.value = FULL_HZ;
  source.connect(bass).connect(mid).connect(highpass).connect(dry).connect(level).connect(output);
  source.start(startsAt, position);

  source.onended = () => {
    source.disconnect();
    bass.disconnect();
    mid.disconnect();
    highpass.disconnect();
    dry.disconnect();
    level.disconnect();
  };

  return { buffer, track, source, bass, mid, highpass, dry, level, dropAt, entryBeat };
}

/** Renders an arbitrary needle curve over `beats` from `cueSec` into a playable `AudioBuffer`. */
function renderCurve(
  ctx: BaseAudioContext,
  { buffer, track }: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  cueSec: number,
  beats: number,
  curve: (beat: number) => Needle,
): AudioBuffer {
  const { numberOfChannels, sampleRate } = buffer;
  const length = Math.ceil(beats * BEAT_SEC * sampleRate);
  const rendered = ctx.createBuffer(numberOfChannels, length, sampleRate);
  const samplesPerBeat = (60 / track.bpm) * sampleRate;

  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const from = buffer.getChannelData(channel);
    const to = rendered.getChannelData(channel);

    for (let frame = 0; frame < length; frame += 1) {
      const { position, gain } = curve(frame / sampleRate / BEAT_SEC);
      const at = cueSec * sampleRate + position * samplesPerBeat;
      const before = Math.floor(at);
      const first = from[before] ?? 0;

      to[frame] = (first + ((from[before + 1] ?? 0) - first) * (at - before)) * gain;
    }
  }

  return rendered;
}

/** Sends a deck through a 6-stage all-pass phaser whose sweep rate, resonance and depth follow `variant`. */
function addPhaser(
  ctx: BaseAudioContext,
  deck: Deck,
  startsAt: number,
  deepAt: number,
  endsAt: number,
  variant: PhaserVariant = 'sweep',
): void {
  const wet = ctx.createGain();
  const q = variant === 'jet' ? 3.4 : variant === 'pulse' ? 2.2 : 1.6;
  const lowBase = variant === 'jet' ? 160 : 240;
  const highBase = variant === 'jet' ? 3400 : 2600;
  const wetMax = variant === 'jet' ? 0.78 : 0.72;
  const dryMin = variant === 'jet' ? 0.54 : 0.56;

  const stages = [1, 1.35, 1.8, 2.4, 3.2, 4.3].map((ratio) => {
    const stage = ctx.createBiquadFilter();

    stage.type = 'allpass';
    stage.Q.value = q;
    stage.frequency.setValueAtTime(lowBase * ratio, startsAt);

    // Jet accelerates its sweep from 4 beats -> 2 beats -> 1 beat for dramatic club energy; pulse pumps every beat.
    let at = startsAt;
    let up = true;

    while (at < endsAt + BEAT_SEC) {
      const step =
        variant === 'pulse'
          ? BEAT_SEC
          : variant === 'jet'
            ? at < deepAt - BEAT_SEC * 4
              ? BEAT_SEC * 4
              : at < deepAt
                ? BEAT_SEC * 2
                : BEAT_SEC * 1.5
            : BEAT_SEC * 2;

      at += step;
      stage.frequency.exponentialRampToValueAtTime((up ? highBase : lowBase) * ratio, at);
      up = !up;
    }

    return stage;
  });

  wet.gain.value = 0;
  wet.gain.setValueAtTime(0, startsAt);
  wet.gain.linearRampToValueAtTime(wetMax, deepAt);
  deck.dry.gain.setValueAtTime(1, startsAt);
  deck.dry.gain.linearRampToValueAtTime(dryMin, deepAt);

  let chain: AudioNode = deck.highpass;

  for (const stage of stages) chain = chain.connect(stage);

  chain.connect(wet).connect(deck.level);

  deck.source.addEventListener('ended', () => {
    for (const node of [...stages, wet]) node.disconnect();
  });
}

/** Sends a deck into a tempo-synced, band-limited dub echo wash that blooms into `peakAt` and fades cleanly by `endsAt`. */
function addEchoWash(
  ctx: BaseAudioContext,
  from: Deck,
  output: AudioNode,
  startsAt: number,
  peakAt: number,
  endsAt: number,
  depth = 0.42,
): void {
  const send = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const highpass = ctx.createBiquadFilter();
  const lowpass = ctx.createBiquadFilter();
  const wet = ctx.createGain();

  delay.delayTime.value = BEAT_SEC * 0.75;
  feedback.gain.value = 0.5;
  highpass.type = 'highpass';
  highpass.frequency.value = ECHO_LOW_HZ;
  lowpass.type = 'lowpass';
  lowpass.frequency.value = ECHO_HIGH_HZ;

  send.gain.value = 0;
  send.gain.setValueAtTime(0, startsAt);
  send.gain.linearRampToValueAtTime(1, peakAt - SWAP_SEC);
  send.gain.linearRampToValueAtTime(0, peakAt);

  wet.gain.value = 0;
  wet.gain.setValueAtTime(0, startsAt);
  wet.gain.linearRampToValueAtTime(depth, peakAt);
  wet.gain.linearRampToValueAtTime(0, endsAt);

  from.level.connect(send).connect(highpass).connect(lowpass).connect(delay).connect(wet).connect(output);
  delay.connect(feedback).connect(highpass);

  const last = ctx.createConstantSource();

  last.offset.value = 0;
  last.connect(wet);
  last.start(startsAt);
  last.stop(endsAt + SWAP_SEC);

  last.onended = () => {
    for (const node of [send, delay, feedback, highpass, lowpass, wet, last]) node.disconnect();
  };
}

/**
 * Schedules a club-style resonant filter riser on `from` without low-end thump: trims the bass shelf first, then sweeps
 * a resonant high-pass strictly above the bass band into `endAt`.
 */
function addRiser(ctx: BaseAudioContext, from: Deck, startsAt: number, endAt: number): void {
  const mid = startsAt + (endAt - startsAt) * 0.45;

  from.bass.gain.setValueAtTime(0, startsAt);
  from.bass.gain.linearRampToValueAtTime(-26, mid);
  from.highpass.Q.setValueAtTime(0.7, startsAt);
  from.highpass.Q.linearRampToValueAtTime(2.6, endAt - SWAP_SEC);
  from.highpass.frequency.setValueAtTime(FULL_HZ, startsAt);
  from.highpass.frequency.exponentialRampToValueAtTime(320, mid);
  from.highpass.frequency.exponentialRampToValueAtTime(2400, endAt - SWAP_SEC);
}

/** Three distinct volume-fader shapes: rising one track over another, deep crossfade, or groove handoff. */
type FadeStyle = 'overlay-swell' | 'deep-crossfade' | 'groove-handoff';

/**
 * Glides both channel line faders across `[startsAt, crossEnd]` using an unmistakable, non-timid volume curve:
 * - `overlay-swell`: the leaving track anchors steadily (`1.0 -> 0.72`) while the arriving track climbs boldly up
 *   over it (`0.0 -> 0.96`) before the leaving track melts away.
 * - `deep-crossfade`: the leaving track audibly fades deep into the background (`1.0 -> 0.28`, `-11 dB`) while the
 *   arriving track rises smoothly to full command (`0.0 -> 0.96`).
 * - `groove-handoff`: balanced deep fade (`1.0 -> 0.42`) opening space for a scratch, juggle, or combo.
 */
function scheduleFaderBlend(
  from: Deck,
  next: Deck,
  startsAt: number,
  crossEnd: number,
  fromEndLevel: number,
  nextEndLevel: number,
  style: FadeStyle,
): void {
  const span = Math.max(SWAP_SEC * 4, crossEnd - startsAt);
  const t1 = startsAt + span * 0.25;
  const t2 = startsAt + span * 0.5;
  const t3 = startsAt + span * 0.75;

  // `overlay-swell` holds `from` warm longer while `next` climbs cleanly over it; `deep-crossfade` starts lowering
  // `from` right away so the volume fade is unmistakably heard throughout the full 8-14 s overlap.
  const fromAt = (t: number): number => {
    if (style === 'overlay-swell') return 1 - (1 - fromEndLevel) * t * t;

    if (style === 'deep-crossfade') return 1 - (1 - fromEndLevel) * Math.pow(t, 0.85);

    return 1 - (1 - fromEndLevel) * (0.5 - 0.5 * Math.cos(Math.PI * t));
  };

  const nextAt = (t: number): number =>
    style === 'overlay-swell'
      ? nextEndLevel * (0.5 - 0.5 * Math.cos(Math.PI * t))
      : nextEndLevel * Math.sin((Math.PI / 2) * t);

  from.level.gain.setValueAtTime(1, startsAt);
  from.level.gain.linearRampToValueAtTime(fromAt(0.25), t1);
  from.level.gain.linearRampToValueAtTime(fromAt(0.5), t2);
  from.level.gain.linearRampToValueAtTime(fromAt(0.75), t3);
  from.level.gain.linearRampToValueAtTime(fromEndLevel, crossEnd);

  next.level.gain.value = 0;
  next.level.gain.setValueAtTime(0, startsAt);
  next.level.gain.linearRampToValueAtTime(nextAt(0.25), t1);
  next.level.gain.linearRampToValueAtTime(nextAt(0.5), t2);
  next.level.gain.linearRampToValueAtTime(nextAt(0.75), t3);
  next.level.gain.linearRampToValueAtTime(nextEndLevel, crossEnd);
}

/**
 * Schedules an accelerating crossfader beat-juggle (`2b -> 2b -> 1b -> 1b -> 0.5b x4`, or `1b -> 1b -> 0.5b x4` on
 * short leads) right before `endAt`, trading bars and bass cleanly on the kick with `SWAP_SEC` ramps.
 */
function addJuggle(
  from: Deck,
  next: Deck,
  juggleStart: number,
  endAt: number,
  totalBeats: number,
  swapBass: boolean,
  fromStartLevel: number,
  nextStartLevel: number,
): void {
  // Alternating turns ending on `from` so a hand move or drop hits seamlessly at `endAt`.
  const slices: readonly [beats: number, nextLeads: boolean, swap: boolean][] =
    totalBeats >= 8
      ? [
          [2, true, swapBass],
          [2, false, swapBass],
          [1, true, swapBass],
          [1, false, swapBass],
          [0.5, true, false],
          [0.5, false, false],
          [0.5, true, false],
          [0.5, false, false],
        ]
      : [
          [1, true, swapBass],
          [1, false, swapBass],
          [0.5, true, false],
          [0.5, false, false],
          [0.5, true, false],
          [0.5, false, false],
        ];

  let at = juggleStart;
  let fromHasBass = true;

  next.level.gain.setValueAtTime(nextStartLevel, juggleStart);
  from.level.gain.setValueAtTime(fromStartLevel, juggleStart);

  for (const [beats, nextLeads, shouldSwap] of slices) {
    const sliceEnd = Math.min(endAt - SWAP_SEC, at + beats * BEAT_SEC);
    const nextVal = nextLeads ? 0.86 : 0.26;
    const fromVal = nextLeads ? 0.26 : 0.86;

    next.level.gain.linearRampToValueAtTime(nextVal, at + SWAP_SEC);
    next.level.gain.setValueAtTime(nextVal, Math.max(at + SWAP_SEC, sliceEnd - SWAP_SEC));
    from.level.gain.linearRampToValueAtTime(fromVal, at + SWAP_SEC);
    from.level.gain.setValueAtTime(fromVal, Math.max(at + SWAP_SEC, sliceEnd - SWAP_SEC));

    if (shouldSwap) {
      const wantFromBass = !nextLeads;

      if (wantFromBass !== fromHasBass) {
        from.bass.gain.setValueAtTime(fromHasBass ? 0 : NO_BASS_DB, at);
        from.bass.gain.linearRampToValueAtTime(wantFromBass ? 0 : NO_BASS_DB, at + SWAP_SEC);
        next.bass.gain.setValueAtTime(fromHasBass ? NO_BASS_DB : 0, at);
        next.bass.gain.linearRampToValueAtTime(wantFromBass ? NO_BASS_DB : 0, at + SWAP_SEC);
        fromHasBass = wantFromBass;
      }
    }

    at += beats * BEAT_SEC;
  }

  // Ensure bass returns cleanly to `from` before `endAt` so the final bass drop at `dropAt` hits hard.
  if (!fromHasBass) {
    const backAt = Math.max(juggleStart, endAt - BEAT_SEC * 2);

    from.bass.gain.setValueAtTime(NO_BASS_DB, backAt);
    from.bass.gain.linearRampToValueAtTime(0, backAt + SWAP_SEC);
    next.bass.gain.setValueAtTime(0, backAt);
    next.bass.gain.linearRampToValueAtTime(NO_BASS_DB, backAt + SWAP_SEC);
  }
}

/** The gesture itself at the deck's real channel-fader level, plus post-fader filtered echoes. */
function playHand(
  ctx: BaseAudioContext,
  output: AudioNode,
  record: AudioBuffer,
  move: HandMove,
  variant: TransitionVariant,
  startsAt: number,
  durationBeats: number,
  startGain: number,
  endGain: number,
): void {
  const source = ctx.createBufferSource();
  const highpass = ctx.createBiquadFilter();
  const level = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const echoHigh = ctx.createBiquadFilter();
  const echoLow = ctx.createBiquadFilter();
  const echoes = ctx.createGain();
  const dropAt = startsAt + durationBeats * BEAT_SEC;

  const isSnappy = variant === 'short' || variant === 'whip' || variant === 'quick' || variant === 'triplet';
  const isDramatic = variant === 'stutter' || variant === 'double' || variant === 'gap';
  const delayBeats = isSnappy ? 0.5 : 0.75;
  const decayBeats = isSnappy ? 6 : isDramatic ? 9 : 8;

  source.buffer = record;
  highpass.type = 'highpass';
  // The brake keeps its bass, whose fall is what is heard. A scratch trims sub-bass to sit inside the groove;
  // a roll climbs in brightness into the drop.
  highpass.frequency.setValueAtTime(move === 'scratch' ? 180 : 30, startsAt);

  if (move === 'roll') {
    highpass.Q.value = 1.4;
    highpass.frequency.exponentialRampToValueAtTime(820, dropAt);
  }

  level.gain.value = 0;
  level.gain.setValueAtTime(startGain, startsAt);
  level.gain.linearRampToValueAtTime(endGain, dropAt);

  delay.delayTime.value = BEAT_SEC * delayBeats;
  feedback.gain.value = isDramatic ? 0.5 : 0.42;
  echoHigh.type = 'highpass';
  echoHigh.frequency.value = ECHO_LOW_HZ;
  echoLow.type = 'lowpass';
  echoLow.frequency.value = ECHO_HIGH_HZ;

  const echoDepth = variant === 'gap' ? 0.36 : 0.24;

  echoes.gain.value = 0;
  echoes.gain.setValueAtTime(echoDepth, startsAt);
  echoes.gain.setValueAtTime(echoDepth, dropAt);
  echoes.gain.linearRampToValueAtTime(0, dropAt + decayBeats * BEAT_SEC);

  source.connect(highpass).connect(level).connect(output);
  level.connect(echoHigh).connect(echoLow).connect(delay).connect(echoes).connect(output);
  delay.connect(feedback).connect(echoHigh);
  source.start(startsAt);

  // A silent source ends with the echoes: only then may the nodes go.
  const last = ctx.createConstantSource();

  last.offset.value = 0;
  last.connect(level);
  last.start(startsAt);
  last.stop(dropAt + decayBeats * BEAT_SEC + SWAP_SEC);

  last.onended = () => {
    for (const node of [source, highpass, level, delay, feedback, echoHigh, echoLow, echoes, last]) node.disconnect();
  };
}

/** Schedules a two-stage 4-beat DJ combo (`spin-scratch`, `roll-brake`, or `brake-scratch`) matched to fader levels. */
function playCombo(
  ctx: BaseAudioContext,
  output: AudioNode,
  from: Deck,
  to: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  entryBeat: number,
  handAt: number,
  variant: ComboVariant,
  fromStartLevel: number,
): void {
  const midAt = handAt + 2 * BEAT_SEC;
  const fromCue = positionIn(from.track, from.entryBeat + (handAt - from.dropAt) / BEAT_SEC);
  const toCue = positionIn(to.track, entryBeat);

  if (variant === 'spin-scratch') {
    const spin = renderCurve(ctx, from, fromCue, 1.5, (beat) => needleAt('spinback', beat, 'whip'));
    const scratch = renderCurve(ctx, to, toCue, 2, (beat) => needleAt('scratch', beat, 'quick'));

    playHand(ctx, output, spin, 'spinback', 'whip', handAt, 1.5, fromStartLevel, 0.16);
    playHand(ctx, output, scratch, 'scratch', 'quick', midAt, 2, 0.62, 0.8);

    return;
  }

  if (variant === 'brake-scratch') {
    const brake = renderCurve(ctx, from, fromCue, 1.5, (beat) => needleAt('brake', beat, 'short'));
    const scratch = renderCurve(ctx, to, toCue, 2, (beat) => needleAt('scratch', beat, 'quick'));

    playHand(ctx, output, brake, 'brake', 'short', handAt, 1.5, fromStartLevel, 0.16);
    playHand(ctx, output, scratch, 'scratch', 'quick', midAt, 2, 0.62, 0.8);

    return;
  }

  // `roll-brake`: 2 beats of rapid buzz-roll on `from`, then 1.5 beats of steep vinyl brake fading out on `from`.
  const roll = renderCurve(ctx, from, fromCue, 2, miniRollAt);
  const brake = renderCurve(ctx, from, fromCue, 1.5, (beat) => needleAt('brake', beat, 'short'));

  playHand(ctx, output, roll, 'roll', 'triplet', handAt, 2, fromStartLevel, 0.42);
  playHand(ctx, output, brake, 'brake', 'short', midAt, 1.5, 0.42, 0.14);
}

/**
 * Sets a whole mix on the audio clock: both decks ride equal-power channel faders across the overlap, gestures stay
 * matched to their deck's real fader level, and the arriving deck takes the bass cleanly on the drop.
 *
 * @param ctx - The audio context, live or offline.
 * @param output - The node every deck plays into.
 * @param from - The deck that leaves.
 * @param to - The next track, decoded.
 * @param dropAt - When the bass changes hands, on the audio clock.
 * @param planOrTransition - Either a full `MixPlan` or a bare transition family name.
 * @returns The next track's deck.
 */
export function mixDecks(
  ctx: BaseAudioContext,
  output: AudioNode,
  from: Deck,
  to: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  dropAt: number,
  planOrTransition: Transition | MixPlan,
): Deck {
  const mix =
    typeof planOrTransition === 'string' ? defaultMixPlan(from.track, to.track, planOrTransition) : planOrTransition;

  const { transition, variant, layer, entryBeat, leadBeats, tailBeats, vocalClash } = mix;
  const lead = leadBeats * BEAT_SEC;
  const startsAt = dropAt - lead;

  const next = startDeck(
    ctx,
    output,
    to.buffer,
    to.track,
    startsAt,
    positionIn(to.track, entryBeat - leadBeats),
    dropAt,
    entryBeat,
  );

  const handBeats =
    transition === 'phaser' ? 0 : transition === 'combo' ? COMBO_BEATS : handBeatsOf(transition, variant);

  const handAt = dropAt - handBeats * BEAT_SEC;
  const juggleBeats = layer === 'juggle' ? (leadBeats - handBeats >= 8 ? 8 : leadBeats - handBeats >= 4 ? 4 : 0) : 0;
  const juggleStart = handAt - juggleBeats * BEAT_SEC;
  const crossEnd = Math.max(startsAt + SWAP_SEC * 4, (juggleBeats > 0 ? juggleStart : handAt) - SWAP_SEC);
  const comboVariant: ComboVariant = variant === 'roll-brake' || variant === 'brake-scratch' ? variant : 'spin-scratch';

  const isScratchEnding = transition === 'scratch' || (transition === 'combo' && comboVariant !== 'roll-brake');

  // Choose one of three bold volume-fader profiles based on the transition's role:
  // 1. `overlay-swell`: incoming track climbs smoothly UP OVER the leaving track (`slow-fader-cross`, `roll` lifts).
  // 2. `deep-crossfade`: leaving track fades boldly down (`1.0 -> 0.28`, `-11 dB`) while arriving rises to full power.
  // 3. `groove-handoff`: deep fade (`1.0 -> 0.42`) into scratch, beat-juggle, or two-stage combo.
  const fadeStyle: FadeStyle =
    mix.recipeId === 'slow-fader-cross' || transition === 'roll'
      ? 'overlay-swell'
      : transition === 'scratch' || transition === 'combo' || juggleBeats > 0
        ? 'groove-handoff'
        : 'deep-crossfade';

  const fromEndLevel =
    juggleBeats > 0
      ? 0.62
      : fadeStyle === 'overlay-swell'
        ? transition === 'phaser'
          ? 0.66
          : 0.48
        : fadeStyle === 'deep-crossfade'
          ? 0.28
          : 0.42;

  const nextEndLevel =
    juggleBeats > 0
      ? 0.8
      : transition === 'scratch'
        ? 0.72
        : transition === 'combo'
          ? comboVariant === 'roll-brake'
            ? 0.92
            : 0.74
          : 0.96;

  // Smoothly cross-sculpt midrange EQ when both sections carry lead vocals so two voices never clash.
  if (vocalClash) {
    next.mid.gain.setValueAtTime(VOCAL_SCOOP_DB, startsAt);

    if (isScratchEnding) {
      next.mid.gain.setValueAtTime(VOCAL_SCOOP_DB, dropAt - SWAP_SEC);
      next.mid.gain.linearRampToValueAtTime(0, dropAt);
    } else {
      const midOpenStart = Math.max(startsAt + SWAP_SEC, dropAt - BEAT_SEC * 4);

      next.mid.gain.setValueAtTime(VOCAL_SCOOP_DB, midOpenStart);
      next.mid.gain.linearRampToValueAtTime(-4, dropAt - SWAP_SEC);
      next.mid.gain.linearRampToValueAtTime(0, dropAt);
    }
  }

  // Incoming track opens early (first 38% of the blend) so its volume swell is immediately felt, then warms its bass.
  const highpassEnd = startsAt + (crossEnd - startsAt) * 0.38;
  const nextPreDropHz = transition === 'scratch' ? 380 : FULL_HZ;
  const gentleBassTrade = layer === 'none' || layer === 'phaser';
  const bassMidAt = startsAt + (crossEnd - startsAt) * 0.42;

  next.highpass.frequency.setValueAtTime(leadBeats >= 24 ? FAR_HZ : NEAR_HZ, startsAt);
  next.highpass.frequency.exponentialRampToValueAtTime(nextPreDropHz, highpassEnd);
  next.bass.gain.setValueAtTime(NO_BASS_DB, startsAt);

  if (gentleBassTrade && !isScratchEnding) {
    next.bass.gain.setValueAtTime(NO_BASS_DB, bassMidAt);
    next.bass.gain.linearRampToValueAtTime(-9, dropAt - BEAT_SEC * 0.5);
    next.bass.gain.linearRampToValueAtTime(0, dropAt);
  } else {
    next.bass.gain.setValueAtTime(NO_BASS_DB, dropAt - SWAP_SEC);
    next.bass.gain.linearRampToValueAtTime(0, dropAt);
  }

  // Channel line faders glide both decks together across the entire blend phase.
  scheduleFaderBlend(from, next, startsAt, crossEnd, fromEndLevel, nextEndLevel, fadeStyle);

  const dipAt = Math.max(startsAt, Math.min(crossEnd - SWAP_SEC * 2, dropAt - lead * 0.55));

  if (juggleBeats > 0) {
    addJuggle(from, next, juggleStart, handAt, juggleBeats, true, fromEndLevel, nextEndLevel);
  }

  if (transition === 'phaser') {
    const tail = tailBeats * BEAT_SEC;

    const phaserVariant: PhaserVariant =
      variant === 'jet' || variant === 'pulse' || variant === 'fader' ? variant : 'sweep';

    if (phaserVariant !== 'fader') {
      addPhaser(ctx, from, dipAt, Math.max(dipAt + SWAP_SEC, dropAt - BEAT_SEC * 2), dropAt + tail, phaserVariant);
    }

    if (phaserVariant === 'pulse') {
      addEchoWash(
        ctx,
        from,
        output,
        Math.max(dipAt, dropAt - BEAT_SEC * 6),
        dropAt + BEAT_SEC * 4,
        dropAt + tail,
        0.34,
      );
    }

    // Smooth bass trade across the blend, then `next` reaches full power while `from` melts smoothly all the way to 0.
    next.level.gain.linearRampToValueAtTime(0.98, dropAt);
    next.level.gain.linearRampToValueAtTime(1, dropAt + Math.min(tail, BEAT_SEC * 4));

    if (vocalClash) {
      from.mid.gain.setValueAtTime(0, Math.max(startsAt, dropAt - BEAT_SEC * 2));
      from.mid.gain.linearRampToValueAtTime(-6, dropAt);
      from.mid.gain.linearRampToValueAtTime(VOCAL_SCOOP_DB, dropAt + Math.min(tail, BEAT_SEC * 2));
    }

    const fromAtDrop = fadeStyle === 'overlay-swell' ? 0.62 : 0.26;

    from.bass.gain.setValueAtTime(0, bassMidAt);
    from.bass.gain.linearRampToValueAtTime(-9, dropAt - BEAT_SEC * 0.5);
    from.bass.gain.linearRampToValueAtTime(NO_BASS_DB, dropAt);
    from.level.gain.linearRampToValueAtTime(fromAtDrop, dropAt);
    from.level.gain.linearRampToValueAtTime(fromAtDrop * 0.52, dropAt + tail * 0.35);
    from.level.gain.linearRampToValueAtTime(fromAtDrop * 0.18, dropAt + tail * 0.72);
    from.level.gain.linearRampToValueAtTime(0, dropAt + tail);
    from.highpass.frequency.setValueAtTime(FULL_HZ, dropAt);
    from.highpass.frequency.exponentialRampToValueAtTime(
      phaserVariant === 'fader' ? FADER_THIN_HZ : THIN_HZ,
      dropAt + tail,
    );
    from.source.stop(dropAt + tail + SWAP_SEC);

    return next;
  }

  // Optional overlap treatment layered onto the leaving deck right before the hand gesture.
  if (layer === 'phaser') {
    addPhaser(ctx, from, dipAt, Math.max(dipAt + SWAP_SEC, handAt - BEAT_SEC), handAt, 'sweep');
  } else if (layer === 'wash') {
    const washStart = Math.max(startsAt, handAt - Math.min(lead * 0.5, 10 * BEAT_SEC));

    addEchoWash(ctx, from, output, washStart, handAt, dropAt + 8 * BEAT_SEC, 0.36);
    from.bass.gain.setValueAtTime(0, washStart);
    from.bass.gain.linearRampToValueAtTime(-14, handAt - SWAP_SEC);
  } else if (layer === 'riser') {
    const riserStart = Math.max(startsAt, handAt - Math.min(lead * 0.55, 12 * BEAT_SEC));

    addRiser(ctx, from, riserStart, handAt);
  } else if (gentleBassTrade && !isScratchEnding) {
    from.bass.gain.setValueAtTime(0, bassMidAt);
    from.bass.gain.linearRampToValueAtTime(-9, crossEnd);
  }

  if (vocalClash && transition !== 'scratch') {
    const trimStart = Math.max(startsAt, crossEnd - BEAT_SEC * 4);

    from.mid.gain.setValueAtTime(0, trimStart);
    from.mid.gain.linearRampToValueAtTime(-5, crossEnd);
  }

  if (transition === 'combo') {
    playCombo(ctx, output, from, to, entryBeat, handAt, comboVariant, fromEndLevel);
    from.level.gain.linearRampToValueAtTime(0, handAt);
    from.source.stop(handAt + SWAP_SEC);

    if (comboVariant === 'roll-brake') {
      // Both combo stages act on `from`; `next` glides continuously up to full power on `dropAt`.
      next.level.gain.linearRampToValueAtTime(0.98, dropAt - SWAP_SEC);
      next.level.gain.linearRampToValueAtTime(1, dropAt);
    } else {
      // Stage 1 clears `from` while `next` stays smoothly blended; Stage 2 mutes forward `next` so the scratch
      // never doubles `next`, then releases `next` cleanly on `dropAt`.
      const midAt = handAt + 2 * BEAT_SEC;

      next.level.gain.linearRampToValueAtTime(0.78, midAt - SWAP_SEC);
      next.level.gain.linearRampToValueAtTime(0, midAt);
      next.level.gain.setValueAtTime(0, dropAt - SWAP_SEC);
      next.level.gain.linearRampToValueAtTime(1, dropAt);
    }

    return next;
  }

  const cueSec =
    transition === 'scratch'
      ? positionIn(to.track, entryBeat)
      : positionIn(from.track, from.entryBeat + (handAt - from.dropAt) / BEAT_SEC);

  const rendered = renderCurve(ctx, transition === 'scratch' ? to : from, cueSec, handBeats, (beat) =>
    needleAt(transition, beat, variant),
  );

  if (transition === 'scratch') {
    // Mute `next`'s forward deck cleanly while its platter is being scratched (zero doubling), open its high-pass
    // silently while muted, and ride `from`'s channel fader smoothly down underneath the scratch.
    playHand(ctx, output, rendered, 'scratch', variant, handAt, handBeats, 0.66, 0.86);

    next.level.gain.linearRampToValueAtTime(0, handAt);
    next.level.gain.setValueAtTime(0, dropAt - SWAP_SEC);
    next.level.gain.linearRampToValueAtTime(1, dropAt);
    next.highpass.frequency.setValueAtTime(nextPreDropHz, handAt + SWAP_SEC);
    next.highpass.frequency.exponentialRampToValueAtTime(FULL_HZ, dropAt - SWAP_SEC);

    if (vocalClash) {
      from.mid.gain.setValueAtTime(0, handAt - SWAP_SEC);
      from.mid.gain.linearRampToValueAtTime(VOCAL_SCOOP_DB, dropAt - BEAT_SEC * 0.5);
    }

    from.bass.gain.setValueAtTime(0, bassMidAt);
    from.bass.gain.linearRampToValueAtTime(-9, handAt - SWAP_SEC);
    from.bass.gain.linearRampToValueAtTime(-22, dropAt - BEAT_SEC * 0.5);
    from.level.gain.setValueAtTime(fromEndLevel, handAt);
    from.level.gain.linearRampToValueAtTime(0.2, handAt + (dropAt - handAt) * 0.5);
    from.level.gain.linearRampToValueAtTime(0.06, dropAt - BEAT_SEC * 0.5);
    from.level.gain.linearRampToValueAtTime(0, dropAt - SWAP_SEC);
    from.source.stop(dropAt);

    return next;
  }

  // Leaving-deck hand gesture (`brake`, `spinback`, `roll`): matched to `from`'s deeply faded level and dissolved
  // cleanly into silence while `next` commands the foreground at `0.96 -> 1.0`.
  const gestureStart = juggleBeats > 0 ? 0.64 : fromEndLevel;
  const gestureEnd = transition === 'roll' ? 0.52 : 0.06;

  playHand(ctx, output, rendered, transition, variant, handAt, handBeats, gestureStart, gestureEnd);
  from.level.gain.linearRampToValueAtTime(0, handAt);
  from.source.stop(handAt + SWAP_SEC);

  if (juggleBeats > 0) {
    // Smoothly sweep `next` back up from the last juggle slice as `from` whips out.
    const riseBy = Math.min(dropAt - SWAP_SEC, handAt + BEAT_SEC * 0.5);

    next.level.gain.linearRampToValueAtTime(0.9, riseBy);
    next.level.gain.linearRampToValueAtTime(0.98, dropAt - SWAP_SEC);
    next.level.gain.linearRampToValueAtTime(1, dropAt);
  } else if (transition === 'roll' && variant === 'gap') {
    const gapAt = dropAt - BEAT_SEC * 0.5;

    next.level.gain.linearRampToValueAtTime(0.84, gapAt - SWAP_SEC);
    next.level.gain.linearRampToValueAtTime(0.08, gapAt);
    next.level.gain.setValueAtTime(0.08, dropAt - SWAP_SEC);
    next.level.gain.linearRampToValueAtTime(1, dropAt);
  } else {
    next.level.gain.linearRampToValueAtTime(0.98, dropAt - SWAP_SEC);
    next.level.gain.linearRampToValueAtTime(1, dropAt);
  }

  return next;
}

interface Mixer {
  readonly bus: GainNode;
  readonly master: GainNode;
  readonly setProximity: (proximity: number) => void;
}

function createMixer(ctx: AudioContext): Mixer {
  const bus = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  const master = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();

  lowpass.type = 'lowpass';
  lowpass.frequency.value = OPEN_HZ;
  lowpass.Q.value = 0.7;
  wet.gain.value = 0;
  master.gain.value = 0;
  lfo.frequency.value = 0.35;
  lfoDepth.gain.value = 380;
  lfo.connect(lfoDepth);

  bus.connect(lowpass).connect(dry).connect(master).connect(ctx.destination);

  let chain: AudioNode = lowpass;

  for (const frequency of PHASER_FREQUENCIES) {
    const stage = ctx.createBiquadFilter();

    stage.type = 'allpass';
    stage.frequency.value = frequency;
    stage.Q.value = 3.2;
    lfoDepth.connect(stage.frequency);
    chain = chain.connect(stage);
  }

  chain.connect(wet).connect(master);
  lfo.start();

  return {
    bus,
    master,
    setProximity: (proximity) => {
      const amount = ctaWetForProximity(proximity);

      lowpass.frequency.setTargetAtTime(cutoffForProximity(proximity), ctx.currentTime, 0.12);
      wet.gain.setTargetAtTime(amount, ctx.currentTime, 0.12);
      dry.gain.setTargetAtTime(1 - amount * 0.45, ctx.currentTime, 0.12);
    },
  };
}

async function loadTrack(
  ctx: AudioContext,
  track: HomeBgmTrack,
  cache: Map<string, AudioBuffer>,
): Promise<AudioBuffer | null> {
  const cached = cache.get(track.src);

  if (cached !== undefined) return cached;

  try {
    const response = await fetch(track.src);

    if (!response.ok) return null;

    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());

    cache.set(track.src, buffer);

    return buffer;
  } catch {
    return null;
  }
}

/**
 * Creates the home page's music player. It loads nothing and makes no sound before `play`.
 *
 * @param onTrack - Called with a track's address when it is put on a deck.
 * @returns The player.
 */
export function createHomeBgmPlayer(onTrack: (src: string) => void): HomeBgmPlayer {
  const ctx = new AudioContext();
  const mixer = createMixer(ctx);
  const cache = new Map<string, AudioBuffer>();
  let wanted = false;
  let closed = false;
  let heard = false;
  let loading: Promise<void> | null = null;
  let timer: number | undefined;
  let firstDropAt: number | null = null;
  let next: { readonly prepareAt: number; readonly launch: () => void } | null = null;

  // Waits for the moment to prepare the next mix. The audio clock stops with the music, so this is set again on play.
  const arm = (): void => {
    window.clearTimeout(timer);

    if (next === null || !wanted || closed) return;

    const { prepareAt, launch } = next;

    timer = window.setTimeout(launch, Math.max(0, prepareAt - ctx.currentTime) * 1000);
  };

  const loadOther = async (current: HomeBgmTrack) => {
    const track = pickOther(HOME_BGM_TRACKS, [current], Math.random);
    const buffer = await loadTrack(ctx, track, cache);

    if (buffer !== null) return { track, buffer };

    const third = pickOther(HOME_BGM_TRACKS, [current, track], Math.random);
    const other = await loadTrack(ctx, third, cache);

    return other === null ? null : { track: third, buffer: other };
  };

  const plan = (deck: Deck, history: readonly MixHistoryEntry[], anchorAt = deck.dropAt): void => {
    onTrack(deck.track.src);
    next = null;

    void loadOther(deck.track).then((other) => {
      if (closed) return;

      // Without a connection, the track at hand goes on looping, and another try waits for its next turn.
      if (other === null) {
        const retryAt = anchorAt + TURN_BEATS * BEAT_SEC;

        next = {
          prepareAt: retryAt - PHRASE_BEATS * BEAT_SEC - PREPARE_AHEAD_SEC,
          launch: () => {
            if (!closed) plan(deck, history, retryAt);
          },
        };
        arm();

        return;
      }

      const mix = planMix(deck.track, deck.entryBeat, other.track, history, Math.random);
      const plannedAt = anchorAt + mix.turnBeats * BEAT_SEC;
      const prepareAt = plannedAt - mix.leadBeats * BEAT_SEC - PREPARE_AHEAD_SEC;

      next = {
        prepareAt,
        launch: () => {
          if (closed) return;

          const swapAt = nextDropAt(plannedAt, ctx.currentTime, mix.leadBeats);
          const nextDeck = mixDecks(ctx, mixer.bus, deck, other, swapAt, mix);

          const entry: MixHistoryEntry = {
            fromSrc: deck.track.src,
            toSrc: other.track.src,
            recipeId: mix.recipeId,
            intensity: mix.intensity,
            transition: mix.transition,
            variant: mix.variant,
            layer: mix.layer,
            exitBeat: mix.exitBeat,
            entryBeat: mix.entryBeat,
            leadBeats: mix.leadBeats,
            turnBeats: mix.turnBeats,
          };

          plan(nextDeck, [...history, entry].slice(-HISTORY_LIMIT));
        },
      };
      arm();
    });
  };

  const loadFirst = async (): Promise<void> => {
    const track = pickOther(HOME_BGM_TRACKS, [], Math.random);
    const buffer = await loadTrack(ctx, track, cache);

    if (buffer === null) {
      loading = null;
    } else if (!closed) {
      const entry = pickOther(track.entries, [], Math.random);
      const startsAt = ctx.currentTime + 0.05;

      firstDropAt = startsAt + FIRST_LEAD_BEATS * BEAT_SEC;
      plan(
        startDeck(
          ctx,
          mixer.bus,
          buffer,
          track,
          startsAt,
          positionIn(track, entry.beat - FIRST_LEAD_BEATS),
          firstDropAt,
          entry.beat,
        ),
        [],
      );

      // Warm remaining tracks into the in-memory cache so future transitions never re-fetch or stall if offline.
      for (const other of HOME_BGM_TRACKS) {
        if (other.src !== track.src) void loadTrack(ctx, other, cache);
      }
    }
  };

  const isRunning = (): boolean => ctx.state === 'running';

  return {
    play: async (probe = false) => {
      wanted = true;
      window.clearTimeout(timer);

      if (!isRunning()) {
        if (probe) {
          await Promise.race([
            ctx.resume().catch(() => undefined),
            new Promise<void>((resolve) => {
              window.setTimeout(resolve, 60);
            }),
          ]);

          if (!isRunning()) {
            wanted = false;

            return false;
          }
        } else {
          await ctx.resume();
        }
      }

      await (loading ??= loadFirst());

      if (!wanted || closed || firstDropAt === null) return false;

      const { gain } = mixer.master;
      const now = ctx.currentTime;

      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(TARGET_GAIN, now, heard ? 0.14 : FIRST_FADE_IN_SEC / 3);
      heard = true;
      arm();

      return true;
    },
    pause: () => {
      wanted = false;
      window.clearTimeout(timer);

      if (closed) return;

      const now = ctx.currentTime;

      mixer.master.gain.cancelScheduledValues(now);
      mixer.master.gain.setTargetAtTime(0, now, PAUSE_FADE_SEC / 5);

      timer = window.setTimeout(() => {
        void ctx.suspend();
      }, PAUSE_FADE_SEC * 1000);
    },
    setProximity: mixer.setProximity,
    beat: () =>
      firstDropAt === null || ctx.state !== 'running'
        ? null
        : (ctx.currentTime - (ctx.outputLatency || 0) - firstDropAt) / BEAT_SEC,
    close: () => {
      closed = true;
      wanted = false;
      window.clearTimeout(timer);
      void ctx.close();
    },
  };
}
