/**
 * The hero TV's clip when the reader goes to another page of the site (`home-hero-tv.tsx`): the tape gives up in a
 * moment, over the next page, instead of being cut dead.
 *
 * Key design decision: the element itself goes on playing once out of the page. Another one would have to load the clip
 * again and find its place, and nothing would be heard in time.
 */
import { LEAVING_TAPE_MS, pickTapeVariant, tapeAt, type TapeVariant } from './home-tv-state';

/**
 * Lets the clip die away. Called while it is still in the page; does nothing unless it is being heard.
 *
 * @param video - The clip's element, about to be removed.
 * @param activeVariant - Variant already running if the clip was slowing down, otherwise drawn at random.
 */
export function letTapeDie(video: HTMLVideoElement, activeVariant?: TapeVariant): void {
  if (video.paused || video.ended || video.muted || document.hidden) return;

  // Already slowing down, it never picks up speed nor volume again.
  const variant = activeVariant ?? pickTapeVariant();
  const { playbackRate, volume } = video;
  let played = 0;
  let last = performance.now();
  let ended = false;

  const resume = (): void => {
    video.preservesPitch = false;
    video.play().catch(end);
  };

  const end = (): void => {
    if (ended) return;

    ended = true;
    document.removeEventListener('visibilitychange', end);
    video.removeEventListener('pause', resume);
    video.pause();
    // Frees the clip: nothing shows it any more.
    video.removeAttribute('src');
    video.load();
  };

  const slow = (now: number): void => {
    if (ended) return;

    played += Math.min(100, Math.max(0, now - last));
    last = now;

    const progress = played / LEAVING_TAPE_MS;
    const tape = variant === 'tape-drag' ? tapeAt(progress, 2) : tapeAt(progress, variant);

    video.playbackRate = Math.min(playbackRate, tape.rate);
    video.volume = Math.min(volume, tape.volume);

    if (progress >= 1) end();
    else requestAnimationFrame(slow);
  };

  // The browser pauses an element some time after it leaves the page: started again any sooner, it would stop there.
  video.addEventListener('pause', resume, { once: true });
  document.addEventListener('visibilitychange', end);
  requestAnimationFrame(slow);
}
