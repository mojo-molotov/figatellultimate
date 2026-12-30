/**
 * Procedural Web Audio analog hardware layer for the hero TV malfunction (`home-hero-tv.tsx`).
 *
 *     TapeSound (from `home-tv-state.ts`)
 *        ├──> 50 Hz sine + 100 Hz low-passed sawtooth + 150 Hz harmonic ──> AC mains / capstan motor hum
 *        ├──> looped noise buffer ──> sweeping bandpass filter          ──> tape hiss & UHF RF static surges
 *        ├──> sparse impulse buffer ──> bandpass filter                 ──> oxide dropout pops & coax crackle
 *        └──> quiet sine oscillator                                     ──> soft CRT flyback / heterodyne whistle
 *                                                                            └──> warm CRT lowpass ──> master
 *
 * Key design decision: runs alongside native `<video>` playback (never `createMediaElementSource`), keeping
 * pitch-unlocked `video.playbackRate` reliable in Firefox and Safari and leaving `letTapeDie` untouched on page exit.
 */
import type { TapeSound, TapeVariant } from './home-tv-state';

/** Controls for one active analog audio malfunction session. */
export interface TapeAudio {
  /** Smoothly updates all analog layers to match the current malfunction frame. */
  readonly update: (sound: TapeSound) => void;
  /** Suspends or resumes synthesis cleanly when the browser tab hides or returns. */
  readonly setPaused: (paused: boolean) => void;
  /** Fades out click-free and releases the `AudioContext`. */
  readonly stop: () => void;
}

/** Conservative master level so hardware textures enrich the video voice without drowning it out. */
const MASTER_GAIN = 0.24;

/** European mains frequency (EMPIRE TV is PAL/SECAM 50 Hz). */
const MAINS_HZ = 50;

/** Creates a 2-second looped white-noise buffer for bandpass-shaped tape hiss and RF static. */
function makeStaticBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.round(ctx.sampleRate * 2));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const samples = buffer.getChannelData(0);

  for (let i = 0; i < length; i += 1) {
    samples[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

/** Creates a 2-second sparse impulse buffer that sounds like magnetic oxide pops and loose-coax sparks. */
function makeCrackleBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.round(ctx.sampleRate * 2));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  const pops = 48;

  for (let pop = 0; pop < pops; pop += 1) {
    const start = Math.floor(Math.random() * Math.max(1, length - 96));
    const decay = 18 + Math.floor(Math.random() * 56);
    const polarity = Math.random() < 0.5 ? -1 : 1;
    const peak = 0.35 + Math.random() * 0.65;

    for (let i = 0; i < decay && start + i < length; i += 1) {
      const env = (1 - i / decay) ** 2;

      samples[start + i] = (samples[start + i] ?? 0) + polarity * peak * env * (Math.random() * 0.8 + 0.2);
    }
  }

  return buffer;
}

/**
 * Starts the procedural analog hardware audio bed for one malfunction run.
 *
 * @param variant - Active paired malfunction profile (tunes filter resonance and harmonic balance).
 * @returns Session handle, or `null` when Web Audio is unavailable or blocked.
 */
export function createTapeAudio(variant: TapeVariant): TapeAudio | null {
  try {
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    // Warm small-CRT speaker ceiling so nothing sounds harsh or piercing.
    const speaker = ctx.createBiquadFilter();
    const master = ctx.createGain();

    speaker.type = 'lowpass';
    speaker.frequency.value = variant === 'signal-storm' ? 5800 : 4600;
    speaker.Q.value = 0.65;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.setTargetAtTime(MASTER_GAIN, now, 0.025);
    speaker.connect(master).connect(ctx.destination);

    // 1. 50 Hz mains fundamental + 100 Hz low-passed transformer sawtooth + 150 Hz harmonic.
    const humBase = ctx.createOscillator();
    const humBuzz = ctx.createOscillator();
    const humThird = ctx.createOscillator();
    const buzzFilter = ctx.createBiquadFilter();
    const buzzTrim = ctx.createGain();
    const thirdTrim = ctx.createGain();
    const humGain = ctx.createGain();

    humBase.type = 'sine';
    humBase.frequency.value = MAINS_HZ;
    humBuzz.type = 'sawtooth';
    humBuzz.frequency.value = MAINS_HZ * 2;
    humThird.type = 'triangle';
    humThird.frequency.value = MAINS_HZ * 3;
    buzzFilter.type = 'lowpass';
    buzzFilter.frequency.value = variant === 'vertical-roll' ? 240 : 190;
    buzzTrim.gain.value = variant === 'vertical-roll' ? 0.42 : 0.3;
    thirdTrim.gain.value = variant === 'vertical-roll' ? 0.16 : 0.1;
    humGain.gain.value = 0;

    humBase.connect(humGain);
    humBuzz.connect(buzzFilter).connect(buzzTrim).connect(humGain);
    humThird.connect(thirdTrim).connect(humGain);
    humGain.connect(speaker);

    // 2. Bandpass-shaped tape hiss / sweeping UHF static bed.
    const hissSource = ctx.createBufferSource();
    const hissFilter = ctx.createBiquadFilter();
    const hissGain = ctx.createGain();

    hissSource.buffer = makeStaticBuffer(ctx);
    hissSource.loop = true;
    hissFilter.type = 'bandpass';
    hissFilter.frequency.value = 2100;
    hissFilter.Q.value = variant === 'signal-storm' ? 1.4 : 0.9;
    hissGain.gain.value = 0;

    hissSource.connect(hissFilter).connect(hissGain).connect(speaker);

    // 3. Magnetic oxide pops & RF coax spark crackle.
    const crackleSource = ctx.createBufferSource();
    const crackleFilter = ctx.createBiquadFilter();
    const crackleGain = ctx.createGain();

    crackleSource.buffer = makeCrackleBuffer(ctx);
    crackleSource.loop = true;
    crackleFilter.type = 'bandpass';
    crackleFilter.frequency.value = variant === 'signal-storm' ? 3600 : 2800;
    crackleFilter.Q.value = 1.2;
    crackleGain.gain.value = 0;

    crackleSource.connect(crackleFilter).connect(crackleGain).connect(speaker);

    // 4. Very soft CRT flyback / off-channel heterodyne carrier whistle (strictly gentle ceiling).
    const whineOsc = ctx.createOscillator();
    const whineGain = ctx.createGain();

    whineOsc.type = 'sine';
    whineOsc.frequency.value = 3000;
    whineGain.gain.value = 0;

    whineOsc.connect(whineGain).connect(speaker);

    humBase.start(now);
    humBuzz.start(now);
    humThird.start(now);
    hissSource.start(now);
    crackleSource.start(now);
    whineOsc.start(now);

    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);

    let closed = false;

    return {
      update: (sound) => {
        if (closed) return;

        const t = ctx.currentTime;
        const humHz = MAINS_HZ * sound.humPitch;

        humBase.frequency.setTargetAtTime(humHz, t, 0.035);
        humBuzz.frequency.setTargetAtTime(humHz * 2, t, 0.035);
        humThird.frequency.setTargetAtTime(humHz * 3, t, 0.035);
        humGain.gain.setTargetAtTime(sound.hum * (variant === 'vertical-roll' ? 0.55 : 0.36), t, 0.035);

        hissFilter.frequency.setTargetAtTime(sound.hissHz, t, 0.04);
        hissGain.gain.setTargetAtTime(sound.hiss * (variant === 'signal-storm' ? 0.52 : 0.34), t, 0.035);

        crackleGain.gain.setTargetAtTime(sound.crackle * 0.48, t, 0.03);

        whineOsc.frequency.setTargetAtTime(sound.whineHz, t, 0.045);
        whineGain.gain.setTargetAtTime(sound.whine * 0.08, t, 0.04);
      },
      setPaused: (paused) => {
        if (closed) return;

        if (paused) void ctx.suspend().catch(() => undefined);
        else void ctx.resume().catch(() => undefined);
      },
      stop: () => {
        if (closed) return;

        closed = true;

        const t = ctx.currentTime;

        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(0.0001, t, 0.012);

        window.setTimeout(() => {
          void ctx.close().catch(() => undefined);
        }, 60);
      },
    };
  } catch {
    return null;
  }
}
