/**
 * Web Audio player of the desktop home page background music (`home-bgm.tsx`), kept apart from React.
 *
 *     leaving deck   ════════════════╪═ no bass ──> gone
 *     arriving deck     no bass ═════╪══════════════════   ──> bus ──> scroll filter and phaser ──> master
 *                                  drop
 *
 * Key design decisions:
 *     - It mixes as a DJ does. Both tracks play at the same tempo, beat on beat, for 16 to 32 beats before a drop, by
 *       how lively each one is. Only one has the bass at a time, and it changes hands on the drop.
 *     - The leaving track goes out with a gesture that ends on the drop: its record braked, spun back or rolled, the
 *       next one scratched over it, or a phaser that carries it further. The other steps back for the time of it, so
 *       that the drop strikes.
 *     - A track arrives in full swing, never on its soft beginning, and loops between two drops until it leaves.
 *     - The next track and what the leaving one does are drawn at random, never those just heard.
 *     - Everything is set on the audio clock. The only timer prepares a mix a second early, so a late timer is not
 *       heard; a track that has not loaded in time comes in on a later drop.
 *     - Pausing suspends the audio clock itself: the music goes on from where it was, and never starts a track again.
 */
import {
  BEAT_SEC,
  blendOf,
  ctaWetForProximity,
  cutoffForProximity,
  HAND_BEATS,
  HOME_BGM_TRACKS,
  needleAt,
  nextDropAt,
  PHRASE_BEATS,
  pickOther,
  playbackRateOf,
  positionAt,
  positionIn,
  transitionsFor,
  TURN_BEATS,
  type HandMove,
  type HomeBgmTrack,
  type Transition,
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
/** Where a track that rises starts from: only its cymbals, then more and more of it. */
const FAR_HZ = 2200;
const THIN_HZ = 5000;
/** How much of the next track is left while a hand is on the record. */
const HELD_BACK = 0.45;
/** The bass changes hands within a sixteenth of a beat: at once to the ear, without a click. */
const SWAP_SEC = BEAT_SEC / 16;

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
  /** When one of its drops falls, on the audio clock. */
  readonly dropAt: number;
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
 * @param dropAt - When its first drop falls, on the audio clock.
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

  return { buffer, track, source, bass, highpass, dry, level, dropAt };
}

/** Plays the record as a hand moves it, into a buffer: forwards, backwards, or stopped. */
function renderHand(
  ctx: BaseAudioContext,
  { buffer, track }: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  cueSec: number,
  move: HandMove,
): AudioBuffer {
  const { numberOfChannels, sampleRate } = buffer;
  const length = Math.ceil(HAND_BEATS[move] * BEAT_SEC * sampleRate);
  const rendered = ctx.createBuffer(numberOfChannels, length, sampleRate);
  const samplesPerBeat = (60 / track.bpm) * sampleRate;

  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const from = buffer.getChannelData(channel);
    const to = rendered.getChannelData(channel);

    for (let frame = 0; frame < length; frame += 1) {
      const { position, gain } = needleAt(move, frame / sampleRate / BEAT_SEC);
      const at = cueSec * sampleRate + position * samplesPerBeat;
      const before = Math.floor(at);
      const first = from[before] ?? 0;

      to[frame] = (first + ((from[before + 1] ?? 0) - first) * (at - before)) * gain;
    }
  }

  return rendered;
}

/** Sends a deck through a phaser: six notches that sweep up in a bar and down in the next, deeper and deeper. */
function addPhaser(ctx: BaseAudioContext, deck: Deck, startsAt: number, deepAt: number, endsAt: number): void {
  const wet = ctx.createGain();
  const bar = BEAT_SEC * 4;

  const stages = [1, 1.35, 1.8, 2.4, 3.2, 4.3].map((ratio) => {
    const stage = ctx.createBiquadFilter();

    stage.type = 'allpass';
    stage.Q.value = 0.9;
    stage.frequency.setValueAtTime(260 * ratio, startsAt);

    for (let at = startsAt + bar, up = true; at < endsAt + bar; at += bar, up = !up)
      stage.frequency.exponentialRampToValueAtTime((up ? 2300 : 260) * ratio, at);

    return stage;
  });

  wet.gain.setValueAtTime(0, startsAt);
  wet.gain.linearRampToValueAtTime(0.75, deepAt);
  deck.dry.gain.setValueAtTime(1, startsAt);
  deck.dry.gain.linearRampToValueAtTime(0.75, deepAt);

  let chain: AudioNode = deck.highpass;

  for (const stage of stages) chain = chain.connect(stage);

  chain.connect(wet).connect(deck.level);

  deck.source.addEventListener('ended', () => {
    for (const node of [...stages, wet]) node.disconnect();
  });
}

/** The gesture itself, and its echoes over the first bars of the next track. */
function playHand(
  ctx: BaseAudioContext,
  output: AudioNode,
  record: AudioBuffer,
  move: HandMove,
  startsAt: number,
): void {
  const source = ctx.createBufferSource();
  const highpass = ctx.createBiquadFilter();
  const level = ctx.createGain();
  const delay = ctx.createDelay(1);
  const feedback = ctx.createGain();
  const echoes = ctx.createGain();
  const dropAt = startsAt + HAND_BEATS[move] * BEAT_SEC;

  source.buffer = record;
  highpass.type = 'highpass';
  // The brake keeps its bass, whose fall is what is heard. A roll loses it little by little.
  highpass.frequency.setValueAtTime(move === 'scratch' ? 180 : 30, startsAt);

  if (move === 'roll') highpass.frequency.exponentialRampToValueAtTime(500, dropAt);

  level.gain.value = move === 'scratch' ? 1 : 0.9;
  delay.delayTime.value = BEAT_SEC * 0.75;
  feedback.gain.value = 0.5;
  echoes.gain.setValueAtTime(0.35, startsAt);
  echoes.gain.setValueAtTime(0.35, dropAt);
  echoes.gain.linearRampToValueAtTime(0, dropAt + 8 * BEAT_SEC);
  source.connect(highpass).connect(level).connect(output);
  level.connect(delay).connect(echoes).connect(output);
  delay.connect(feedback).connect(delay);
  source.start(startsAt);

  // A silent source ends with the echoes: only then may the nodes go.
  const last = ctx.createConstantSource();

  last.offset.value = 0;
  last.connect(level);
  last.start(startsAt);
  last.stop(dropAt + 8 * BEAT_SEC);

  last.onended = () => {
    for (const node of [source, highpass, level, delay, feedback, echoes, last]) node.disconnect();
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
 * @param dropAt - When the bass changes hands: a drop of the leaving track.
 * @param transition - How the leaving track goes out.
 * @returns The next track's deck.
 */
export function mixDecks(
  ctx: BaseAudioContext,
  output: AudioNode,
  from: Deck,
  to: { readonly buffer: AudioBuffer; readonly track: HomeBgmTrack },
  dropAt: number,
  transition: Transition,
): Deck {
  const { leadBeats, tailBeats } = blendOf(from.track, to.track);
  const lead = leadBeats * BEAT_SEC;
  const startsAt = dropAt - lead;
  const next = startDeck(ctx, output, to.buffer, to.track, startsAt, positionAt(to.track, leadBeats), dropAt);
  const handAt = dropAt - (transition === 'phaser' ? 0 : HAND_BEATS[transition]) * BEAT_SEC;

  // It rises all along the lead: from far away, without its bass, to as loud as the one it replaces.
  next.highpass.frequency.setValueAtTime(FAR_HZ, startsAt);
  next.highpass.frequency.exponentialRampToValueAtTime(FULL_HZ, dropAt - lead / 4);
  next.bass.gain.setValueAtTime(NO_BASS_DB, startsAt);
  next.bass.gain.setValueAtTime(NO_BASS_DB, dropAt - SWAP_SEC);
  next.bass.gain.linearRampToValueAtTime(0, dropAt);
  next.level.gain.setValueAtTime(0, startsAt);
  next.level.gain.linearRampToValueAtTime(0.55, startsAt + lead / 4);
  next.level.gain.linearRampToValueAtTime(1, dropAt - lead / 4 - SWAP_SEC);

  // The other makes room for it in the last bars.
  from.level.gain.setValueAtTime(1, dropAt - lead / 2);
  from.level.gain.linearRampToValueAtTime(0.85, handAt - SWAP_SEC);

  if (transition === 'phaser') {
    const tail = tailBeats * BEAT_SEC;

    addPhaser(ctx, from, dropAt - lead / 2, dropAt - BEAT_SEC * 2, dropAt + tail);
    from.bass.gain.setValueAtTime(0, dropAt - SWAP_SEC);
    from.bass.gain.linearRampToValueAtTime(NO_BASS_DB, dropAt);
    from.level.gain.linearRampToValueAtTime(0.7, dropAt);
    from.level.gain.linearRampToValueAtTime(0, dropAt + tail);
    from.highpass.frequency.setValueAtTime(FULL_HZ, dropAt);
    from.highpass.frequency.exponentialRampToValueAtTime(THIN_HZ, dropAt + tail);
    from.source.stop(dropAt + tail);

    return next;
  }

  // The phaser announces what slows the record down or sends it back.
  if (transition === 'brake' || transition === 'spinback')
    addPhaser(ctx, from, dropAt - lead / 2, handAt - BEAT_SEC, handAt);

  const cueSec =
    transition === 'scratch' ? to.track.dropSec : positionIn(from.track, (handAt - from.dropAt) / BEAT_SEC);

  playHand(ctx, output, renderHand(ctx, transition === 'scratch' ? to : from, cueSec, transition), transition, handAt);
  from.level.gain.linearRampToValueAtTime(0, handAt);
  from.source.stop(handAt + SWAP_SEC);

  // The next track steps back while the hand is on the record, and is silent just before it strikes.
  next.level.gain.setValueAtTime(1, handAt - SWAP_SEC);
  next.level.gain.linearRampToValueAtTime(HELD_BACK, handAt);
  next.level.gain.setValueAtTime(HELD_BACK, dropAt - BEAT_SEC / 2);
  next.level.gain.linearRampToValueAtTime(0.1, dropAt - BEAT_SEC / 4);
  next.level.gain.setValueAtTime(0.1, dropAt - SWAP_SEC);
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
  let next: { readonly dropAt: number; readonly launch: () => void } | null = null;

  // Waits for the moment to prepare the next mix. The audio clock stops with the music, so this is set again on play.
  const arm = (): void => {
    window.clearTimeout(timer);

    if (next === null || !wanted || closed) return;

    const { dropAt, launch } = next;
    const preparedAt = dropAt - PHRASE_BEATS * BEAT_SEC - PREPARE_AHEAD_SEC;

    timer = window.setTimeout(launch, Math.max(0, preparedAt - ctx.currentTime) * 1000);
  };

  const loadOther = async (current: HomeBgmTrack) => {
    const track = pickOther(HOME_BGM_TRACKS, [current], Math.random);
    const buffer = await loadTrack(ctx, track);

    if (buffer !== null) return { track, buffer };

    const third = pickOther(HOME_BGM_TRACKS, [current, track], Math.random);
    const other = await loadTrack(ctx, third);

    return other === null ? null : { track: third, buffer: other };
  };

  const plan = (deck: Deck, dropAt: number, before: Transition | null): void => {
    const following = loadOther(deck.track);

    onTrack(deck.track.src);

    next = {
      dropAt,
      launch: () => {
        void following.then((other) => {
          if (closed) return;

          // Without a connection, the track at hand goes on looping, and another try waits for its next turn.
          if (other === null) {
            plan(deck, dropAt + TURN_BEATS * BEAT_SEC, before);
          } else {
            const swapAt = nextDropAt(dropAt, ctx.currentTime, blendOf(deck.track, other.track).leadBeats);

            const transition = pickOther(
              transitionsFor(deck.track, other.track),
              before === null ? [] : [before],
              Math.random,
            );

            plan(mixDecks(ctx, mixer.bus, deck, other, swapAt, transition), swapAt + TURN_BEATS * BEAT_SEC, transition);
          }

          arm();
        });
      },
    };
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
        ),
        firstDropAt + TURN_BEATS * BEAT_SEC,
        null,
      );
    }
  };

  return {
    play: async () => {
      wanted = true;
      window.clearTimeout(timer);

      if (ctx.state !== 'running') await ctx.resume();

      await (loading ??= loadFirst());

      if (!wanted || closed || next === null) return;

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
