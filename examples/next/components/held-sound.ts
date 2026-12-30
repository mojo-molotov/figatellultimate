/**
 * The sound of a Corsicamon held by the reader (`corsicamon-walk.tsx`): one recording, looped until it is dropped.
 *
 *     a walker comes ──> downloaded ──> caught: decoded once, looped ──> dropped: faded out at once
 *
 * Key design decisions:
 *     - Web Audio, not `<audio loop>`: the recording loops without a seam, and the element leaves a gap at each turn.
 *     - Downloaded when a walker that can be caught comes, not at the catch, so that it is heard at once.
 *     - The audio context is created at the first catch, and sleeps while nobody is held.
 *     - A phone allows sound only once a finger has been lifted: the first Corsicamon caught there may stay silent.
 */
import { readStoredSoundPreference, safeSoundStorage } from './content/home-bgm-state';

const SRC = '/audio/se/holding-corsicamon.ogg';
/** How fast it is played, 1 as recorded: faster is also higher. */
const SPEED = 1.75;
/** How loud, 1 as recorded. */
const VOLUME = 0.5;
/** Seconds it takes to die down once dropped: cut short, it would click. */
const FADE = 0.03;

let download: Promise<ArrayBuffer | null> | undefined;
let decoded: AudioBuffer | undefined;
let context: AudioContext | undefined;
let sleep: ReturnType<typeof setTimeout> | undefined;

/** Whether the reader turned the home page's sound off. */
const muted = (): boolean => readStoredSoundPreference(safeSoundStorage(() => window.localStorage)) === 'off';

async function fetchSound(): Promise<ArrayBuffer | null> {
  try {
    const response = await fetch(SRC);

    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Downloads the sound once, unless the reader turned the sound off. */
export function prepareHeldSound(): void {
  if (decoded === undefined && !muted()) download ??= fetchSound();
}

async function decode(ctx: AudioContext): Promise<AudioBuffer | undefined> {
  if (decoded !== undefined) return decoded;

  prepareHeldSound();

  const bytes = await download;

  // Decoding empties the bytes, and a failed download is tried again at the next catch.
  download = undefined;

  if (bytes) decoded = await ctx.decodeAudioData(bytes);

  return decoded;
}

/**
 * Loops the sound until the Corsicamon is dropped. Silent where the reader or the browser wants no sound.
 *
 * @returns What silences it. Called as the finger is lifted, it also gets the browser's leave for the next catch.
 *
 * @example
 * const hush = playHeldSound();
 * hush();
 */
export function playHeldSound(): () => void {
  if (muted()) return () => undefined;

  let ctx: AudioContext;

  try {
    ctx = context ??= new AudioContext();
  } catch {
    return () => undefined;
  }

  const out = ctx.createGain();
  let held = true;
  let source: AudioBufferSourceNode | undefined;

  const wake = (): void => {
    void ctx.resume().catch(() => undefined);
  };

  // Silent in a hidden tab, as the music is.
  const onVisibility = (): void => {
    if (document.hidden) void ctx.suspend().catch(() => undefined);
    else wake();
  };

  document.addEventListener('visibilitychange', onVisibility);

  clearTimeout(sleep);
  out.gain.value = VOLUME;
  out.connect(ctx.destination);
  wake();

  void decode(ctx).then(
    (buffer) => {
      if (!held || buffer === undefined) return;

      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.playbackRate.value = SPEED;
      source.connect(out);
      source.start();
    },
    () => undefined,
  );

  return () => {
    held = false;
    document.removeEventListener('visibilitychange', onVisibility);
    wake();
    out.gain.setTargetAtTime(0, ctx.currentTime, FADE / 3);
    source?.stop(ctx.currentTime + FADE * 2);
    clearTimeout(sleep);

    sleep = setTimeout(() => {
      void ctx.suspend().catch(() => undefined);
    }, 300);
  };
}
