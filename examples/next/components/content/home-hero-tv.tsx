'use client';

/**
 * Hero CRT television set on the home page: shows the beat-synced figatellultimate logo in standby (blinking like a
 * play cue), plays a brief static-snow burst when clicked, then broadcasts Figatellu explaining the essentials with
 * TV-style dialogues and emotion sways. Resets automatically back to the logo as soon as the TV scrolls out of view.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { STROLLERS } from '../strollers';
import {
  ACT_MS,
  actOf,
  BUBBLE_SFX_SRC,
  DIALOGUE_ACTS,
  LINE_MS,
  splitDialogueWords,
  swayOf,
  type DialogueBeat,
} from './home-dialogue-state';
import { HomeLogo } from './home-logo';
import { useHomeSound } from './home-sound-context';

const STATIC_MS = 380;
const WORD_REVEAL_MS = 42;
const FIGATELLU_FRAME = STROLLERS.figatellu.frame;

const FIGATELLU_FACES: Readonly<Record<string, readonly [number, number]>> = {
  grinning: [50, 36],
  winking: [50, 36],
  smug: [50, 36],
  surprised: [50, 36],
};

type TvMode = 'standby' | 'static' | 'playing';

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
  const { enabled: soundEnabled } = useHomeSound();
  const rootRef = useRef<HTMLDivElement>(null);
  const actorRef = useRef<HTMLSpanElement>(null);
  const sfxRef = useRef<HTMLAudioElement | null>(null);
  const [mode, setMode] = useState<TvMode>('standby');
  const [lineIndex, setLineIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const [revealedCount, setRevealedCount] = useState(Number.POSITIVE_INFINITY);

  const currentLine = copy.lines[lineIndex] ?? copy.lines[0];
  const nextLine = copy.lines[(lineIndex + 1) % copy.lines.length] ?? copy.lines[0];
  const words = useMemo(() => splitDialogueWords(currentLine.text), [currentLine.text]);

  const playSfx = useCallback((): void => {
    if (!soundEnabled) return;

    try {
      const audio = (sfxRef.current ??= new Audio(BUBBLE_SFX_SRC));

      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    } catch {
      // Ignore autoplay or codec restrictions silently.
    }
  }, [soundEnabled]);

  const resetTv = useCallback((): void => {
    setMode('standby');
    setLineIndex(0);
    setBeat(0);
    setRevealedCount(Number.POSITIVE_INFINITY);
  }, []);

  const startBroadcast = useCallback((): void => {
    setLineIndex(0);
    setBeat((count) => count + 1);
    setRevealedCount(reducedMotion ? Number.POSITIVE_INFINITY : 1);
    playSfx();

    if (reducedMotion) {
      setMode('playing');

      return;
    }

    setMode('static');
  }, [playSfx, reducedMotion]);

  const advanceLine = useCallback(
    (withSfx: boolean): void => {
      setLineIndex((current) => (current + 1) % copy.lines.length);
      setBeat((count) => count + 1);
      setRevealedCount(reducedMotion ? Number.POSITIVE_INFINITY : 1);

      if (withSfx) playSfx();
    },
    [copy.lines.length, playSfx, reducedMotion],
  );

  // Brief CRT snow burst before revealing Figatellu on channel 01.
  useEffect(() => {
    if (mode !== 'static') return undefined;

    const timer = window.setTimeout(() => {
      setMode('playing');
    }, STATIC_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [mode]);

  // Reset the TV cleanly back to the standby logo as soon as the user scrolls past it.
  useEffect(() => {
    const node = rootRef.current;

    if (node === null || mode === 'standby') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry !== undefined && !entry.isIntersecting) resetTv();
      },
      { threshold: 0 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [mode, resetTv]);

  // Auto-advance broadcast lines every 5 seconds while playing.
  useEffect(() => {
    if (mode !== 'playing') return undefined;

    const timer = window.setTimeout(() => {
      advanceLine(false);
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

  useEffect(() => {
    return () => {
      const audio = sfxRef.current;

      sfxRef.current = null;

      if (audio !== null) {
        audio.pause();
        audio.src = '';
      }
    };
  }, []);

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
            data-slot="hero-tv-standby"
            aria-label={copy.playLabel}
            aria-hidden={mode !== 'standby'}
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

          {mode === 'static' ? <TvStaticSnow /> : null}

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
                type="button"
                data-slot="hero-tv-stage"
                aria-label={copy.nextHint}
                onClick={() => advanceLine(true)}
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
