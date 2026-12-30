'use client';

/**
 * Hero CRT television set on the home page: shows the beat-synced figatellultimate logo in standby (blinking like a
 * play cue), occasionally runs a short video with CRT snow, then broadcasts Figatellu explaining the essentials with
 * TV-style dialogues and emotion sways. Only the presenter resets when the TV scrolls out of view.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { STROLLERS } from '../strollers';
import {
  ACT_MS,
  actOf,
  DIALOGUE_ACTS,
  LINE_MS,
  splitDialogueWords,
  swayOf,
  type DialogueBeat,
} from './home-dialogue-state';
import { HomeLogo } from './home-logo';
import { useHomeSound } from './home-sound-context';

const STATIC_MS = 380;
/** How long the snow stays thick over the start of the clip (`hero-tv-tune` in `globals.css`). */
const TUNE_MS = 420;
/** On a slow connection, the snow waits this long at most for its sound. */
const NOISE_WAIT_MS = 500;
const NOISE_SRC = '/audio/se/tv-noise.ogg';
/** Loud, as the snow of an old set is. */
const NOISE_VOLUME = 0.65;
const WORD_REVEAL_MS = 42;
const FIGATELLU_FRAME = STROLLERS.figatellu.frame;

const FIGATELLU_FACES: Readonly<Record<string, readonly [number, number]>> = {
  grinning: [50, 36],
  winking: [50, 36],
  smug: [50, 36],
  surprised: [50, 36],
};

type TvMode = 'standby' | 'intro' | 'static' | 'playing';

/** Localized copy rendered by `<HomeHeroTv>`. */
export interface HomeHeroTvCopy {
  readonly playLabel: string;
  readonly channel: string;
  readonly nextHint: string;
  readonly closeLabel: string;
  readonly lines: readonly [DialogueBeat, ...DialogueBeat[]];
}

interface TvSpriteStyle extends CSSProperties {
  readonly '--ratio': number;
  readonly '--face-x': number;
  readonly '--face-y': number;
}

function TvStaticSnow(): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (canvas === null) return undefined;

    const ctx = canvas.getContext('2d');

    if (ctx === null) return undefined;

    const width = 160;
    const height = 120;

    canvas.width = width;
    canvas.height = height;

    const image = ctx.createImageData(width, height);
    let raf = 0;

    const render = (): void => {
      const data = image.data;
      const bandY = Math.floor(Math.random() * height);

      for (let y = 0; y < height; y += 1) {
        const brightBand = Math.abs(y - bandY) < 4;

        for (let x = 0; x < width; x += 1) {
          const offset = (y * width + x) * 4;
          const v = brightBand ? 185 + Math.floor(Math.random() * 70) : Math.floor(Math.random() * 215);

          data[offset] = v;
          data[offset + 1] = v;
          data[offset + 2] = v;
          data[offset + 3] = 255;
        }
      }

      ctx.putImageData(image, 0, 0);
      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={canvasRef} data-slot="hero-tv-static" aria-hidden="true" />;
}

/**
 * Interactive hero TV frame with standby beat-synced logo, CRT snow transition, and Figatellu broadcast dialogues.
 *
 * @param props - Localized TV labels and broadcast lines.
 * @returns The hero TV stage (`data-slot="home-hero-tv"`).
 */
export function HomeHeroTv({ copy }: { readonly copy: HomeHeroTvCopy }): ReactNode {
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const { setIntroPlaying, videoMuted } = useHomeSound();
  const videoRef = useRef<HTMLVideoElement>(null);
  const noiseRef = useRef<HTMLAudioElement | null>(null);
  const standbyRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const actorRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<TvMode>('standby');
  const [lineIndex, setLineIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const [revealedCount, setRevealedCount] = useState(Number.POSITIVE_INFINITY);

  const currentLine = copy.lines[lineIndex] ?? copy.lines[0];
  const nextLine = copy.lines[(lineIndex + 1) % copy.lines.length] ?? copy.lines[0];
  const words = useMemo(() => splitDialogueWords(currentLine.text), [currentLine.text]);

  /** Resolves once the noise is heard, or at once when it cannot be. */
  const playNoise = useCallback(async (): Promise<void> => {
    const noise = (noiseRef.current ??= new Audio(NOISE_SRC));

    noise.volume = NOISE_VOLUME;
    noise.currentTime = 0;

    // A refused or missing sound leaves the snow silent.
    await noise.play().catch(() => undefined);
  }, []);

  const stopNoise = useCallback((): void => {
    noiseRef.current?.pause();
  }, []);

  const resetTv = useCallback((): void => {
    setMode('standby');
    setLineIndex(0);
    setBeat(0);
    setRevealedCount(Number.POSITIVE_INFINITY);
  }, []);

  const finishIntro = useCallback((): void => {
    setMode((current) => (current === 'intro' ? (reducedMotion ? 'playing' : 'static') : current));
  }, [reducedMotion]);

  const startBroadcast = (): void => {
    const video = videoRef.current;

    if (mode !== 'standby' || video === null) return;

    setLineIndex(0);
    setBeat((count) => count + 1);
    setRevealedCount(reducedMotion ? Number.POSITIVE_INFINITY : 1);

    // Silent, the clip has no point: a visitor who turned the sound off goes straight to the presenter.
    if (videoMuted || Math.random() >= 0.1) {
      setMode(reducedMotion ? 'playing' : 'static');

      return;
    }

    setMode('intro');

    // Keep audible playback in the click gesture, including on iOS. Never fetch the clip on page load.
    video.src = '/video/morsay.mp4';
    void video.play().catch(finishIntro);

    if (!reducedMotion) void playNoise();
  };

  useEffect(() => {
    if (mode !== 'intro') return undefined;

    setIntroPlaying(true);

    return () => {
      setIntroPlaying(false);
    };
  }, [mode, setIntroPlaying]);

  // The noise stops with the snow that opens the clip, or as soon as the page is muted.
  useEffect(() => {
    if (mode !== 'intro') return undefined;

    const timer = window.setTimeout(stopNoise, videoMuted ? 0 : TUNE_MS);

    return () => {
      window.clearTimeout(timer);
      stopNoise();
    };
  }, [mode, stopNoise, videoMuted]);

  useEffect(() => {
    if (mode === 'playing' && document.activeElement === standbyRef.current) {
      stageRef.current?.focus({ preventScroll: true });
    }
  }, [mode]);

  const advanceLine = useCallback((): void => {
    setLineIndex((current) => (current + 1) % copy.lines.length);
    setBeat((count) => count + 1);
    setRevealedCount(reducedMotion ? Number.POSITIVE_INFINITY : 1);
  }, [copy.lines.length, reducedMotion]);

  // A short burst of snow bridges the final video frame and the presenter.
  useEffect(() => {
    if (mode !== 'static') return undefined;

    let timer = 0;

    const clearSnow = (): void => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setMode('playing');
      }, STATIC_MS);
    };

    if (videoMuted) {
      clearSnow();
    } else {
      let waiting = true;

      const heard = (): void => {
        if (waiting) clearSnow();

        waiting = false;
      };

      timer = window.setTimeout(heard, NOISE_WAIT_MS);
      void playNoise().then(heard);

      return () => {
        waiting = false;
        window.clearTimeout(timer);
        stopNoise();
      };
    }

    return () => {
      window.clearTimeout(timer);
    };
  }, [mode, playNoise, stopNoise, videoMuted]);

  // If the clip ends offscreen, keep the presenter ready until the viewer returns.
  useEffect(() => {
    const node = rootRef.current;

    if (node === null || mode !== 'playing') return undefined;

    let seen = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) seen = true;
        else if (seen) resetTv();
      },
      { threshold: 0 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [mode, resetTv]);

  // A manual advance restarts the shared reading time.
  useEffect(() => {
    if (mode !== 'playing') return undefined;

    const timer = window.setTimeout(() => {
      advanceLine();
    }, LINE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [advanceLine, beat, mode]);

  // Progressive word-by-word subtitle reveal while playing.
  useEffect(() => {
    if (mode !== 'playing' || reducedMotion) return undefined;

    let shown = 1;

    const timer = window.setInterval(() => {
      shown += 1;
      setRevealedCount(shown);

      if (shown >= words.length) window.clearInterval(timer);
    }, WORD_REVEAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [beat, mode, reducedMotion, words.length]);

  // Play the character's one-shot mood act whenever a new broadcast line starts.
  useEffect(() => {
    if (mode !== 'playing' || beat === 0 || reducedMotion) return undefined;

    const act = actOf(currentLine.mood);

    const animation = actorRef.current?.animate([...DIALOGUE_ACTS[act]], {
      duration: ACT_MS[act],
      easing: 'ease-out',
    });

    return () => {
      animation?.cancel();
    };
  }, [beat, currentLine.mood, mode, reducedMotion]);

  const [frameWidth, frameHeight] = FIGATELLU_FRAME;
  const [faceX, faceY] = FIGATELLU_FACES[currentLine.mood] ?? [50, 36];

  const spriteStyle: TvSpriteStyle = {
    '--ratio': frameWidth / frameHeight,
    '--face-x': faceX,
    '--face-y': faceY / 100,
  };

  return (
    <div ref={rootRef} data-slot="home-hero-tv" data-mode={mode}>
      <div data-slot="hero-tv-bezel">
        <div data-slot="hero-tv-screen">
          {/* Keep HomeLogo mounted so home-bgm.tsx keeps its beat dance synchronized across standby/reset cycles. */}
          <button
            type="button"
            ref={standbyRef}
            data-slot="hero-tv-standby"
            aria-label={copy.playLabel}
            aria-hidden={mode === 'playing'}
            aria-disabled={mode !== 'standby'}
            tabIndex={mode === 'standby' ? 0 : -1}
            onClick={startBroadcast}
          >
            <span data-slot="hero-tv-logo-stage">
              <HomeLogo />
            </span>
            <span data-slot="hero-tv-play-pill">
              <span data-slot="hero-tv-play-dot" aria-hidden="true" />
              <span>{copy.playLabel}</span>
            </span>
          </button>

          <video
            ref={videoRef}
            data-slot="hero-tv-intro"
            muted={videoMuted}
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
            onEnded={finishIntro}
            onError={finishIntro}
          />
          {!reducedMotion && (mode === 'intro' || mode === 'static') ? <TvStaticSnow /> : null}

          {mode === 'playing' ? (
            <div data-slot="hero-tv-broadcast">
              <div data-slot="hero-tv-hud">
                <span data-slot="hero-tv-live">
                  <span data-slot="hero-tv-live-dot" aria-hidden="true" />
                  <span>{copy.channel}</span>
                </span>
                <span data-slot="hero-tv-hud-right">
                  <span data-slot="hero-tv-counter">
                    {lineIndex + 1}/{copy.lines.length}
                  </span>
                  <button type="button" data-slot="hero-tv-close" aria-label={copy.closeLabel} onClick={resetTv}>
                    ✕
                  </button>
                </span>
              </div>

              <button
                ref={stageRef}
                type="button"
                data-slot="hero-tv-stage"
                aria-label={copy.nextHint}
                onClick={advanceLine}
              >
                <span
                  ref={actorRef}
                  data-slot="hero-tv-actor"
                  data-sway={!reducedMotion ? swayOf(currentLine.mood) : undefined}
                >
                  {(nextLine.mood !== currentLine.mood ? [currentLine.mood, nextLine.mood] : [currentLine.mood]).map(
                    (mood) => (
                      <Image
                        key={mood}
                        data-slot="dialogue-sprite"
                        data-waiting={mood === currentLine.mood ? undefined : ''}
                        src={`/corsicamojis/figatellu/big/${mood}.png`}
                        alt=""
                        width={frameWidth}
                        height={frameHeight}
                        sizes="(min-width: 1024px) 24rem, 18rem"
                        style={spriteStyle}
                      />
                    ),
                  )}
                </span>

                <span data-slot="hero-tv-caption" role="status" aria-live="polite">
                  <span data-slot="hero-tv-caption-text">
                    {!reducedMotion
                      ? words.map((word, index) => (
                          <span
                            key={`${String(beat)}-${String(index)}-${word}`}
                            data-slot="dialogue-word"
                            data-revealed={index < revealedCount ? 'true' : 'false'}
                          >
                            {index > 0 ? ' ' : ''}
                            {word}
                          </span>
                        ))
                      : currentLine.text}
                  </span>
                </span>
              </button>
            </div>
          ) : null}

          <div data-slot="hero-tv-scanlines" aria-hidden="true" />
        </div>

        <div data-slot="hero-tv-chin" aria-hidden="true">
          <span data-slot="hero-tv-brand">FIGATELLU TV</span>
          <span data-slot="hero-tv-led" />
        </div>
      </div>
    </div>
  );
}
