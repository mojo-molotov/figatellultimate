/**
 * Web Audio player of the desktop home page background music (`home-bgm.tsx`), kept apart from React.
 *
 *     leaving deck   ════════════════╪═ no bass ──> gone
 *     arriving deck     no bass ═════╪══════════════════   ──> bus ──> scroll filter and phaser ──> master
 *                                  drop
 *
 * Key design decisions:
 *     - It mixes as a DJ does. Both tracks play at the same tempo, beat on beat, for 8 to 40 beats before the bass
 *       changes hands, shaped by how lively each one is. Only one has the bass at a time, switched on a shelf.
 *     - Exits, entries, turn lengths, overlap lengths, transition families, gesture variants and overlap layers are
 *       planned together by `planMix`, keeping recent choices from repeating back-to-back.
 *     - A track arrives inside its loop, never on its soft beginning, and loops cleanly until its planned exit cue.
 *     - Every exit and entry sits on an 8-beat boundary, so the logo's 8-beat dance stays locked to the kicks through
 *       every transition.
 *     - Everything is set on the audio clock. The only timer prepares a mix a second early, so a late timer is not
 *       heard; a track that has not loaded in time comes in on a later phrase.
 *     - Pausing suspends the audio clock itself: the music goes on from where it was, and never starts a track again.
 */
import {
  BEAT_SEC,
  ctaWetForProximity,
  cutoffForProximity,
  defaultMixPlan,
  handBeatsOf,
  HOME_BGM_TRACKS,
  needleAt,
  nextDropAt,
  PHRASE_BEATS,
  pickOther,
  planMix,
  playbackRateOf,
  positionIn,
  TURN_BEATS,
  type HandMove,
  type HomeBgmTrack,
  type MixHistoryEntry,
  type MixPlan,
  type PhaserVariant,
  type Transition,
  type TransitionVariant,
} from './home-bgm-state';

const TARGET_GAIN = 0.42;
const FIRST_FADE_IN_SEC = 2.2;
const PAUSE_FADE_SEC = 0.25;
const PREPARE_AHEAD_SEC = 1;
const PHASER_FREQUENCIES = [620, 1280, 2400] as const;
const OPEN_HZ = 18_000;
const FULL_HZ = 10;
/** The bass, below this, is turned down by a shelf: a high-pass swept through it in no time would thump. */
const BASS_HZ = 240;
const NO_BASS_DB = -40;
/** Where a track that rises starts from: airy highs, then opening down to full range. */
const FAR_HZ = 2400;
const NEAR_HZ = 1500;
const THIN_HZ = 4400;
/** Echo tone filter bounds so delayed tails shimmer above the incoming bass without muddying or clipping it. */
const ECHO_LOW_HZ = 320;
const ECHO_HIGH_HZ = 4200;
/** How much of the next track is left while a hand is on the record. */
const HELD_BACK = 0.4;
/** The bass changes hands within a sixteenth of a beat: at once to the ear, without a click. */
const SWAP_SEC = BEAT_SEC / 16;
/** Recent mixes remembered by the planner so consecutive mixes stay distinct. */
const HISTORY_LIMIT = 4;

/** A track being played, and what a mix acts on. */
export interface Deck {
  readonly buffer: AudioBuffer;
  readonly track: HomeBgmTrack;
  readonly source: AudioBufferSourceNode;
  readonly bass: BiquadFilterNode;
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
  /** Starts the music, or goes on from where it was paused. Call it from a visitor's gesture. */
  readonly play: () => Promise<void>;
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
  highpass.type = 'highpass';
  highpass.frequency.value = FULL_HZ;
  source.connect(bass).connect(highpass).connect(dry).connect(level).connect(output);
  source.start(startsAt, position);

  source.onended = () => {
    source.disconnect();
    bass.disconnect();
    highpass.disconnect();
    dry.disconnect();
    level.disconnect();
  };

  return { buffer, track, source, bass, highpass, dry, level, dropAt, entryBeat };
}

/** Plays the record as a hand moves it, into a buffer: forwards, backwards, or stopped. */
function renderHand(
  ctx: BaseAudioContext,
  { buffer, track }: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  cueSec: number,
  move: HandMove,
  variant: TransitionVariant,
): AudioBuffer {
  const { numberOfChannels, sampleRate } = buffer;
  const beats = handBeatsOf(move, variant);
  const length = Math.ceil(beats * BEAT_SEC * sampleRate);
  const rendered = ctx.createBuffer(numberOfChannels, length, sampleRate);
  const samplesPerBeat = (60 / track.bpm) * sampleRate;

  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const from = buffer.getChannelData(channel);
    const to = rendered.getChannelData(channel);

    for (let frame = 0; frame < length; frame += 1) {
      const { position, gain } = needleAt(move, frame / sampleRate / BEAT_SEC, variant);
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
  const cycle = variant === 'jet' ? BEAT_SEC * 8 : variant === 'pulse' ? BEAT_SEC * 2 : BEAT_SEC * 4;
  const q = variant === 'jet' ? 2.8 : variant === 'pulse' ? 1.5 : 0.9;
  const lowBase = variant === 'jet' ? 180 : 260;
  const highBase = variant === 'jet' ? 3200 : 2200;
  const wetMax = variant === 'jet' ? 0.72 : 0.62;
  const dryMin = variant === 'jet' ? 0.56 : 0.62;

  const stages = [1, 1.35, 1.8, 2.4, 3.2, 4.3].map((ratio) => {
    const stage = ctx.createBiquadFilter();

    stage.type = 'allpass';
    stage.Q.value = q;
    stage.frequency.setValueAtTime(lowBase * ratio, startsAt);

    for (let at = startsAt + cycle, up = true; at < endsAt + cycle; at += cycle, up = !up)
      stage.frequency.exponentialRampToValueAtTime((up ? highBase : lowBase) * ratio, at);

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
  depth = 0.38,
): void {
  const send = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const highpass = ctx.createBiquadFilter();
  const lowpass = ctx.createBiquadFilter();
  const wet = ctx.createGain();

  delay.delayTime.value = BEAT_SEC * 0.75;
  feedback.gain.value = 0.48;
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

/** The gesture itself, and its filtered echoes over the first bars of the next track. */
function playHand(
  ctx: BaseAudioContext,
  output: AudioNode,
  record: AudioBuffer,
  move: HandMove,
  variant: TransitionVariant,
  startsAt: number,
): void {
  const source = ctx.createBufferSource();
  const highpass = ctx.createBiquadFilter();
  const level = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const echoHigh = ctx.createBiquadFilter();
  const echoLow = ctx.createBiquadFilter();
  const echoes = ctx.createGain();
  const beats = handBeatsOf(move, variant);
  const dropAt = startsAt + beats * BEAT_SEC;

  const isSnappy = variant === 'short' || variant === 'whip' || variant === 'quick' || variant === 'triplet';
  const isDramatic = variant === 'long' || variant === 'double' || variant === 'gap';
  const delayBeats = isSnappy ? 0.5 : variant === 'long' ? 1 : 0.75;
  const decayBeats = isSnappy ? 6 : isDramatic ? 10 : 8;

  source.buffer = record;
  highpass.type = 'highpass';
  // The brake keeps its bass, whose fall is what is heard. A roll loses it gradually.
  highpass.frequency.setValueAtTime(move === 'scratch' ? 180 : 30, startsAt);

  if (move === 'roll') highpass.frequency.exponentialRampToValueAtTime(560, dropAt);

  level.gain.value = move === 'scratch' || move === 'roll' ? 0.95 : 0.88;
  delay.delayTime.value = BEAT_SEC * delayBeats;
  feedback.gain.value = isDramatic ? 0.54 : 0.46;
  echoHigh.type = 'highpass';
  echoHigh.frequency.value = ECHO_LOW_HZ;
  echoLow.type = 'lowpass';
  echoLow.frequency.value = ECHO_HIGH_HZ;

  const echoDepth = variant === 'gap' ? 0.42 : 0.34;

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

/**
 * Sets a whole mix on the audio clock: the next track comes in under the one that plays, and takes the bass on the drop,
 * where the gesture of the other ends.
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

  const { transition, variant, layer, entryBeat, leadBeats, tailBeats } = mix;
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

  const handBeats = transition === 'phaser' ? 0 : handBeatsOf(transition, variant);
  const handAt = dropAt - handBeats * BEAT_SEC;
  const riseEnd = Math.max(startsAt + SWAP_SEC * 2, Math.min(dropAt - lead / 4, handAt) - SWAP_SEC);
  const riseSpan = riseEnd - startsAt;

  // Next track rises all along the lead, earlier and more gradually on long rises, without its bass until the drop.
  next.highpass.frequency.setValueAtTime(leadBeats >= 24 ? FAR_HZ : NEAR_HZ, startsAt);
  next.highpass.frequency.exponentialRampToValueAtTime(FULL_HZ, riseEnd);
  next.bass.gain.setValueAtTime(NO_BASS_DB, startsAt);
  next.bass.gain.setValueAtTime(NO_BASS_DB, dropAt - SWAP_SEC);
  next.bass.gain.linearRampToValueAtTime(0, dropAt);
  next.level.gain.value = 0;
  next.level.gain.setValueAtTime(0, startsAt);

  if (leadBeats >= 24) {
    next.level.gain.linearRampToValueAtTime(0.32, startsAt + riseSpan * 0.35);
    next.level.gain.linearRampToValueAtTime(0.68, startsAt + riseSpan * 0.72);
    next.level.gain.linearRampToValueAtTime(0.92, riseEnd);
  } else {
    next.level.gain.linearRampToValueAtTime(0.55, startsAt + riseSpan * 0.45);
    next.level.gain.linearRampToValueAtTime(0.92, riseEnd);
  }

  // Leaving track makes room during the second half of the overlap.
  const dipAt = Math.max(startsAt, Math.min(handAt - SWAP_SEC * 2, dropAt - lead * 0.6));

  from.level.gain.setValueAtTime(1, dipAt);
  from.level.gain.linearRampToValueAtTime(0.78, handAt - SWAP_SEC);

  if (transition === 'phaser') {
    const tail = tailBeats * BEAT_SEC;
    const phaserVariant: PhaserVariant = variant === 'jet' || variant === 'pulse' ? variant : 'sweep';

    addPhaser(ctx, from, dipAt, Math.max(dipAt + SWAP_SEC, dropAt - BEAT_SEC * 2), dropAt + tail, phaserVariant);

    if (phaserVariant === 'pulse') {
      addEchoWash(ctx, from, output, Math.max(dipAt, dropAt - BEAT_SEC * 8), dropAt + BEAT_SEC * 4, dropAt + tail, 0.3);
    }

    next.level.gain.linearRampToValueAtTime(1, dropAt);
    from.bass.gain.setValueAtTime(0, dropAt - SWAP_SEC);
    from.bass.gain.linearRampToValueAtTime(NO_BASS_DB, dropAt);
    from.level.gain.linearRampToValueAtTime(0.6, dropAt);
    from.level.gain.linearRampToValueAtTime(0, dropAt + tail);
    from.highpass.frequency.setValueAtTime(FULL_HZ, dropAt);
    from.highpass.frequency.exponentialRampToValueAtTime(THIN_HZ, dropAt + tail);
    from.source.stop(dropAt + tail + SWAP_SEC);

    return next;
  }

  // Optional overlap treatment layered onto the leaving deck right before the hand gesture.
  if (layer === 'phaser') {
    addPhaser(ctx, from, dipAt, Math.max(dipAt + SWAP_SEC, handAt - BEAT_SEC), handAt, 'sweep');
  } else if (layer === 'wash') {
    const washStart = Math.max(startsAt, handAt - Math.min(lead * 0.5, 12 * BEAT_SEC));

    addEchoWash(ctx, from, output, washStart, handAt, dropAt + 8 * BEAT_SEC, 0.36);
    from.bass.gain.setValueAtTime(0, washStart);
    from.bass.gain.linearRampToValueAtTime(-10, handAt - SWAP_SEC);
  }

  const cueSec =
    transition === 'scratch'
      ? positionIn(to.track, entryBeat)
      : positionIn(from.track, from.entryBeat + (handAt - from.dropAt) / BEAT_SEC);

  playHand(
    ctx,
    output,
    renderHand(ctx, transition === 'scratch' ? to : from, cueSec, transition, variant),
    transition,
    variant,
    handAt,
  );

  if (transition === 'scratch') {
    // Keep the leaving track's mid/high groove lightly pulsing under the scratch, then pull it out right before the drop.
    from.bass.gain.setValueAtTime(layer === 'wash' ? -10 : 0, handAt - SWAP_SEC);
    from.bass.gain.linearRampToValueAtTime(-22, handAt);
    from.level.gain.linearRampToValueAtTime(0.42, handAt);
    from.level.gain.setValueAtTime(0.42, Math.max(handAt, dropAt - BEAT_SEC * 0.75));
    from.level.gain.linearRampToValueAtTime(0, dropAt - BEAT_SEC / 4);
    from.source.stop(dropAt);
  } else {
    from.level.gain.linearRampToValueAtTime(0, handAt);
    from.source.stop(handAt + SWAP_SEC);
  }

  // The next track steps back while the hand is on the record, and clears right before it strikes.
  const duckLevel = transition === 'scratch' ? 0.25 : HELD_BACK;
  const gapFloor = variant === 'gap' ? 0.02 : 0.08;

  next.level.gain.setValueAtTime(0.92, handAt - SWAP_SEC);
  next.level.gain.linearRampToValueAtTime(duckLevel, handAt);
  next.level.gain.setValueAtTime(duckLevel, Math.max(handAt, dropAt - BEAT_SEC / 2));
  next.level.gain.linearRampToValueAtTime(gapFloor, dropAt - BEAT_SEC / 4);
  next.level.gain.setValueAtTime(gapFloor, dropAt - SWAP_SEC);
  next.level.gain.linearRampToValueAtTime(1, dropAt);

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

async function loadTrack(ctx: AudioContext, track: HomeBgmTrack): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(track.src);

    return response.ok ? await ctx.decodeAudioData(await response.arrayBuffer()) : null;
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
    const buffer = await loadTrack(ctx, track);

    if (buffer !== null) return { track, buffer };

    const third = pickOther(HOME_BGM_TRACKS, [current, track], Math.random);
    const other = await loadTrack(ctx, third);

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
    const [track] = HOME_BGM_TRACKS;
    const buffer = await loadTrack(ctx, track);

    if (buffer === null) {
      loading = null;
    } else if (!closed) {
      const startsAt = ctx.currentTime + 0.05;

      firstDropAt = startsAt + PHRASE_BEATS * BEAT_SEC;
      plan(
        startDeck(
          ctx,
          mixer.bus,
          buffer,
          track,
          startsAt,
          track.dropSec - (PHRASE_BEATS * 60) / track.bpm,
          firstDropAt,
          0,
        ),
        [],
      );
    }
  };

  return {
    play: async () => {
      wanted = true;
      window.clearTimeout(timer);

      if (ctx.state !== 'running') await ctx.resume();

      await (loading ??= loadFirst());

      if (!wanted || closed || firstDropAt === null) return;

      const { gain } = mixer.master;
      const now = ctx.currentTime;

      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(TARGET_GAIN, now, heard ? 0.18 : FIRST_FADE_IN_SEC / 3);
      heard = true;
      arm();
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
