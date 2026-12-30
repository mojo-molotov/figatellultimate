/** One recording per page visit. Web Audio loops it on the same beat grid as the logo. */
import {
  BEAT_SEC,
  blendLoopSeam,
  CRISPNESS_CUTOFF_HZ,
  ctaWetForProximity,
  cutoffForProximity,
  FAREWELL_BEATS,
  farewellAt,
  HOME_BGM_TRACKS,
  lastBeat,
  playbackRateOf,
} from './home-bgm-state';

const TARGET_GAIN = 0.42;
const FIRST_FADE_IN_SEC = 0.85;
const PAUSE_FADE_SEC = 0.25;
const PHASER_FREQUENCIES = [620, 1280, 2400] as const;

/** The home page's music, as the toggle drives it. */
export interface HomeBgmPlayer {
  /**
   * Starts the music, or goes on from where it was paused. When `probe` is `true` (e.g. triggered from scroll), returns
   * `false` if the browser keeps the `AudioContext` suspended.
   */
  readonly play: (probe?: boolean) => Promise<boolean>;
  readonly pause: () => void;
  /** Fade the music under the TV without changing the saved preference or stopping the beat. */
  readonly setIntroPlaying: (playing: boolean) => void;
  /** Muffles the music far from a call to action (`1`), and clears it near one (`0`). */
  readonly setProximity: (proximity: number) => void;
  /** Beats heard since the first drop, negative before it; `null` while nothing plays. */
  readonly beat: () => number | null;
  /** The reader leaves the page: the last beat is repeated as it fades out, then the player closes by itself. */
  readonly leave: () => void;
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
  lowpass.frequency.value = CRISPNESS_CUTOFF_HZ;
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

/** Seconds over which the repeated beat starts and ends: cut short, it would click. */
const EDGE_SEC = 0.004;

/** One beat of the recording, on its own. */
function cutBeat(ctx: AudioContext, recording: AudioBuffer, startSec: number, lengthSec: number): AudioBuffer {
  const { sampleRate, numberOfChannels } = recording;
  const start = Math.round(startSec * sampleRate);
  const length = Math.round(lengthSec * sampleRate);
  const edge = Math.round(EDGE_SEC * sampleRate);
  const beat = ctx.createBuffer(numberOfChannels, length, sampleRate);

  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const samples = recording.getChannelData(channel).slice(start, start + length);

    for (let i = 0; i < edge; i += 1) {
      samples[i] = ((samples[i] ?? 0) * i) / edge;
      samples[samples.length - 1 - i] = ((samples[samples.length - 1 - i] ?? 0) * i) / edge;
    }

    beat.copyToChannel(samples, channel);
  }

  return beat;
}

/** Silences the player that is still saying goodbye, if any. */
let endFarewell: (() => void) | undefined;

/**
 * Loads one random recording. The sound toggle resumes the same source after a pause.
 *
 * @param onTrack - Reports the recording once playback is ready.
 * @returns The homepage music controls.
 */
export function createHomeBgmPlayer(onTrack: (src: string) => void): HomeBgmPlayer {
  // Back on the page before the end of the last goodbye.
  endFarewell?.();

  const ctx = new AudioContext();
  const mixer = createMixer(ctx);
  const track = HOME_BGM_TRACKS[Math.floor(Math.random() * HOME_BGM_TRACKS.length)] ?? HOME_BGM_TRACKS[0];
  const controller = new AbortController();
  let wanted = false;
  let closed = false;
  let heard = false;
  let timer: number | undefined;
  let firstDropAt: number | null = null;
  let music: AudioBufferSourceNode | undefined;

  const close = (): void => {
    closed = true;
    controller.abort();
    wanted = false;
    window.clearTimeout(timer);
    void ctx.close();
  };

  const load = async (): Promise<AudioBuffer | null> => {
    try {
      const response = await fetch(track.src, { signal: controller.signal });

      if (!response.ok) return null;

      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());

      if (buffer.duration < track.loopEndSec) return null;

      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        blendLoopSeam(buffer.getChannelData(channel), buffer.sampleRate, track);
      }

      return buffer;
    } catch {
      return null;
    }
  };

  let loading = load();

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

      if (firstDropAt === null) {
        const buffer = await loading;

        if (closed || !wanted) return false;

        if (buffer === null) {
          loading = load();

          return false;
        }

        // A gesture and an autoplay probe can finish awaiting the same download together.
        if (firstDropAt === null) {
          const source = ctx.createBufferSource();

          source.buffer = buffer;
          source.playbackRate.value = playbackRateOf(track);
          source.loop = true;
          source.loopStart = Math.round(track.dropSec * buffer.sampleRate) / buffer.sampleRate;
          source.loopEnd = Math.round(track.loopEndSec * buffer.sampleRate) / buffer.sampleRate;
          source.connect(mixer.bus);
          firstDropAt = ctx.currentTime;
          source.start(firstDropAt, source.loopStart);
          music = source;
          onTrack(track.src);
        }
      }

      if (!wanted || closed) return false;

      const { gain } = mixer.master;
      const now = ctx.currentTime;

      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(TARGET_GAIN, now, heard ? 0.14 : FIRST_FADE_IN_SEC / 3);
      heard = true;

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
    setIntroPlaying: (playing) => {
      mixer.bus.gain.setTargetAtTime(playing ? 0.2 : 1, ctx.currentTime, playing ? 0.035 : 0.2);
    },
    setProximity: mixer.setProximity,
    beat: () =>
      firstDropAt === null || ctx.state !== 'running'
        ? null
        : (ctx.currentTime - (ctx.outputLatency || 0) - firstDropAt) / BEAT_SEC,
    leave: () => {
      const recording = music?.buffer;

      if (closed || !wanted || !isRunning() || firstDropAt === null || !recording || document.hidden) {
        if (!closed) close();

        return;
      }

      const now = ctx.currentTime;
      const { endsIn, startSec, lengthSec } = lastBeat(now - firstDropAt, track);
      const from = now + endsIn;
      const echo = ctx.createBufferSource();
      const muffle = ctx.createBiquadFilter();
      const fade = ctx.createGain();

      echo.buffer = cutBeat(ctx, recording, startSec, lengthSec);
      echo.playbackRate.value = playbackRateOf(track);
      echo.loop = true;
      muffle.type = 'lowpass';

      for (let repeat = 0; repeat <= FAREWELL_BEATS; repeat += 1) {
        const { gain, cutoff } = farewellAt(repeat);

        fade.gain.setValueAtTime(gain, from + repeat * BEAT_SEC);
        muffle.frequency.setValueAtTime(cutoff, from + repeat * BEAT_SEC);
      }

      echo.connect(muffle).connect(fade).connect(mixer.bus);
      music?.stop(from);
      echo.start(from);
      echo.stop(from + FAREWELL_BEATS * BEAT_SEC);

      const end = (): void => {
        document.removeEventListener('visibilitychange', end);

        if (endFarewell === end) endFarewell = undefined;

        if (!closed) close();
      };

      wanted = false;
      endFarewell = end;
      echo.onended = end;
      // No sound in a hidden tab.
      document.addEventListener('visibilitychange', end);
    },
  };
}
