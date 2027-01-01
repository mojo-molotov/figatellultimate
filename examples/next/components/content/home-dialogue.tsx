'use client';

/**
 * Example-only interactive Corsicamon dialogue strip on the home page:
 * - Desktop (`>= 1024px`): expanding flex accordion strip of all 8 Corsicamons, starting with none open so all eight
 *   stand side by side at equal width until clicked. Clicking opens a panel with a comic speech bubble underneath,
 *   emotion sprite swaps, word-by-word reveal, and a lazy bubble-open SFX gated by the shared sound toggle.
 * - Both play like a game's skit: from the first press, the character loops through its lines on its own, moving with
 *   each mood; a press advances at once. It pauses out of view, closes with Escape or a press on empty space, and
 *   never starts by itself.
 * - Closed on a desktop, the panel shrinks slowly while its bubble fades and gives its room back, so that the
 *   page below rises instead of jumping.
 * - A character nobody listens to shows its first mood, as on arrival. Opened again, it goes on from its last line.
 * - Mobile (`< 1024px`): lightweight mini-avatar chip selector and single bust-cropped card revealed on tap. A tap on
 *   its picture goes to the next line, as its arrow does: the arrow is what keyboards and screen readers find.
 * - Another part of the page can open a character (`HomeDialogueHandle`): the focus and the view then go to it.
 * - Without JS / in print: static readable roster with one sample line per character.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';

import {
  ACT_MS,
  actOf,
  BUBBLE_SFX_SRC,
  DIALOGUE_ACTS,
  DIALOGUE_IDS,
  DIALOGUE_PANELS,
  initialDialogueState,
  LINE_MS,
  selectOrAdvanceDialogue,
  splitDialogueWords,
  swayOf,
  type DialogueBeat,
  type DialogueId,
  type DialoguePanelSpec,
} from './home-dialogue-state';
import { CorsicamonBubble } from './corsicamon';
import { DialogueRail } from './home-dialogue-rail';
import { useHomeSound } from './home-sound-context';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const WORD_REVEAL_MS = 48;

/** How long an open panel takes to close, and how: the panels' transition in `globals.css`. */
const CLOSE_MS = 600;
const CLOSE_EASING = 'cubic-bezier(0.45, 0, 0.25, 1)';

/** The same when another panel opens in its place. */
const SWITCH_MS = 180;
const SWITCH_EASING = 'cubic-bezier(0.2, 0.9, 0.3, 1)';

/**
 * Where a press leaves the open character alone: controls, since the lines themselves ask for some, what they open, and
 * the character itself. Its bubble is found by its place. Anywhere else on the page, a press closes it.
 */
const KEEPS_DIALOGUE_OPEN = 'a, button, input, label, dialog, [role="dialog"], [data-slot="dialogue-card"]';

interface PanelAccentStyle extends CSSProperties {
  readonly '--character-accent': string;
  readonly '--character-ink'?: string | undefined;
  readonly '--speaker'?: number;
}

interface SpriteStyle extends CSSProperties {
  readonly '--ratio': number;
  readonly '--face-x': number;
  readonly '--face-y': number;
  readonly '--eye-y': number;
  readonly '--portrait-height': number;
  readonly '--portrait-ratio': number;
}

/** Closing a panel moves the horizontal focus to a visible eye while keeping the pose’s own eye line. */
function framingOf(
  { frame: [width, height], faces, closedX, portraitHeight, portraitRatio }: DialoguePanelSpec,
  mood: string,
  open: boolean,
): SpriteStyle {
  const [across, down, eyes] = faces[mood] ?? [50, 50, 50];

  return {
    '--ratio': width / height,
    '--face-x': open ? across : (closedX ?? across),
    '--face-y': down / 100,
    '--eye-y': eyes / 100,
    '--portrait-height': portraitHeight,
    '--portrait-ratio': portraitRatio,
  };
}

/** Localized cast and UI copy rendered by `<HomeDialogue>`. */
export interface HomeDialogueCopy {
  readonly title: string;
  readonly lead: string;
  /** Names the arrow to the character's next line, on a narrow window. */
  readonly next: string;
  readonly cast: Readonly<
    Record<
      DialogueId,
      {
        readonly name: string;
        readonly lines: readonly [DialogueBeat, ...DialogueBeat[]];
      }
    >
  >;
}

/**
 * A character's picture: it plays each line's mood once, then sways as that mood does while its skit
 * goes on. Closed, it is back to its first mood. The moods that may follow wait behind, already loaded, so that no
 * change shows a gap. When its last line has the first one's mood, the picture stays: it slides to its closed place while
 * the panel shrinks, in one movement.
 */
function DialogueActor({
  spec,
  lines,
  lineIndex,
  beat,
  playing,
  active,
  open,
  sizes,
}: {
  readonly spec: DialoguePanelSpec;
  readonly lines: readonly [DialogueBeat, ...DialogueBeat[]];
  readonly lineIndex: number;
  /** Changes with each line spoken; `0` before the first. */
  readonly beat: number;
  readonly playing: boolean;
  /** Whether it is the one speaking. */
  readonly active: boolean;
  /** Whether it shows its last line's mood: still true while its panel closes. */
  readonly open: boolean;
  readonly sizes: string;
}): ReactNode {
  const actorRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const resting = lines[0].mood;
  const speaking = (lines[lineIndex] ?? lines[0]).mood;
  const mood = open ? speaking : resting;
  const settling = !active && speaking === resting;
  const settledRef = useRef(settling);
  const nextMood = (lines[(lineIndex + 1) % lines.length] ?? lines[0]).mood;
  const moods = new Set([mood, ...(playing ? [nextMood] : []), resting, speaking]);
  const [width, height] = spec.frame;

  useEffect(() => {
    if (beat === 0 || reducedMotion) return undefined;

    const act = actOf(mood);
    const animation = actorRef.current?.animate([...DIALOGUE_ACTS[act]], { duration: ACT_MS[act], easing: 'ease-out' });

    return () => {
      animation?.cancel();
    };
  }, [beat, mood, reducedMotion]);

  // By script and not by a CSS transition, which WebKit does not start here: the picture would jump at once.
  useLayoutEffect(() => {
    const starts = settling && !settledRef.current;

    settledRef.current = settling;

    if (!starts || reducedMotion) return undefined;

    const placeOf = (wide: boolean): string => `translateX(${String(-framingOf(spec, resting, wide)['--face-x'])}%)`;

    const slide = actorRef.current
      ?.querySelector('[data-slot="dialogue-sprite"]:not([data-waiting])')
      ?.animate(
        { transform: [placeOf(true), placeOf(false)] },
        open ? { duration: CLOSE_MS, easing: CLOSE_EASING } : { duration: SWITCH_MS, easing: SWITCH_EASING },
      );

    return () => {
      slide?.cancel();
    };
  }, [open, reducedMotion, resting, settling, spec]);

  return (
    <span ref={actorRef} data-slot="dialogue-actor" data-sway={playing ? swayOf(mood) : undefined}>
      {[...moods].map((shown) => (
        <Image
          key={shown}
          data-slot="dialogue-sprite"
          data-waiting={shown === mood ? undefined : ''}
          src={`/corsicamojis/${spec.sprite}/big/${shown}.png`}
          alt=""
          width={width}
          height={height}
          sizes={sizes}
          style={framingOf(spec, shown, open && !settling)}
        />
      ))}
    </span>
  );
}

/** What another part of the page can ask of the dialogue. */
export interface HomeDialogueHandle {
  /** Opens a character, brings it into view and gives it the focus. */
  readonly listenTo: (id: DialogueId) => void;
}

/**
 * Interactive Corsicamon dialogue strip with desktop flex accordion, bust framing, emotion swaps and mobile card.
 *
 * @param props - Localized cast dialogue and UI labels, and what to do as a character says a line.
 * @returns The dialogue section (`data-slot="home-dialogue"`).
 */
export function HomeDialogue({
  copy,
  onLine,
  ref,
}: {
  readonly copy: HomeDialogueCopy;
  /** Called as a character says a line, pressed for or on its own, with how many it has left. */
  readonly onLine?: ((id: DialogueId, left: number) => void) | undefined;
  readonly ref?: Ref<HomeDialogueHandle> | undefined;
}): ReactNode {
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  // Only a visitor who turned the sound off hears nothing: a phone has no such button, and a tap asks for the line.
  const { videoMuted: muted } = useHomeSound();
  const [state, setState] = useState(initialDialogueState);
  /** The character just closed, whose bubble is still fading. */
  const [leavingId, setLeavingId] = useState<DialogueId | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubbleTick, setBubbleTick] = useState(0);
  const [started, setStarted] = useState(false);
  const [inView, setInView] = useState(false);
  const [automatic, setAutomatic] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [revealedCount, setRevealedCount] = useState(Number.POSITIVE_INFINITY);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sfxRef = useRef<HTMLAudioElement | null>(null);
  const lastAnimatedTickRef = useRef(0);

  const lineCounts = useMemo(
    (): Record<DialogueId, number> => ({
      figatellu: copy.cast.figatellu.lines.length,
      castagna: copy.cast.castagna.lines.length,
      'casu-martzu': copy.cast['casu-martzu'].lines.length,
      pietra: copy.cast.pietra.lines.length,
      coppa: copy.cast.coppa.lines.length,
      fiadone: copy.cast.fiadone.lines.length,
      prisuttu: copy.cast.prisuttu.lines.length,
      'donkey-sausage': copy.cast['donkey-sausage'].lines.length,
    }),
    [copy.cast],
  );

  const shownId = state.activeId ?? leavingId;
  const activeSpec = shownId === null ? null : (DIALOGUE_PANELS.find((panel) => panel.id === shownId) ?? null);
  const activeCast = shownId === null ? null : copy.cast[shownId];
  const activeLineIndex = shownId === null ? 0 : state.lineIndex[shownId];
  const activeBeat = activeCast === null ? null : (activeCast.lines[activeLineIndex] ?? activeCast.lines[0]);

  const activeText = activeBeat?.text ?? '';
  const words = useMemo(() => splitDialogueWords(activeText), [activeText]);

  const count =
    activeCast === null ? null : (
      <span data-slot="dialogue-count">
        {activeLineIndex + 1}/{activeCast.lines.length}
      </span>
    );

  const progressiveWords = desktop && !reducedMotion;
  const playing = started && inView && !reducedMotion;

  const playBubbleSfx = useCallback((): void => {
    if (muted) return;

    try {
      const audio = (sfxRef.current ??= new Audio(BUBBLE_SFX_SRC));

      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    } catch {
      // Ignore unsupported codec or autoplay rejection silently.
    }
  }, [muted]);

  useEffect(() => {
    if (!muted) return;

    const audio = sfxRef.current;

    if (audio !== null) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [muted]);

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

  useEffect(() => {
    if (!progressiveWords || bubbleTick === 0 || bubbleTick <= lastAnimatedTickRef.current) return undefined;

    lastAnimatedTickRef.current = bubbleTick;
    let count = 1;

    const timer = window.setInterval(() => {
      count += 1;
      setRevealedCount(count);

      if (count >= words.length) window.clearInterval(timer);
    }, WORD_REVEAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [bubbleTick, progressiveWords, words.length]);

  const speak = useCallback(
    (id: DialogueId): void => {
      const next = selectOrAdvanceDialogue(state, id, lineCounts);

      setLeavingId(null);
      setState(next);
      setBubbleTick((tick) => tick + 1);
      setRevealedCount(progressiveWords ? 1 : Number.POSITIVE_INFINITY);

      onLine?.(id, lineCounts[id] - 1 - next.lineIndex[id]);
    },
    [lineCounts, onLine, progressiveWords, state],
  );

  useEffect(() => {
    const stage = stageRef.current;

    if (stage === null) return undefined;

    let onScreen = false;

    const update = (): void => {
      setInView(onScreen && !document.hidden);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry?.isIntersecting === true;
        update();
      },
      { threshold: 0.3 },
    );

    observer.observe(stage);
    document.addEventListener('visibilitychange', update);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // One timer per line: a press advances immediately and restarts the full reading time.
  useEffect(() => {
    const speaker = state.activeId;

    if (!playing || speaker === null) return undefined;

    const timer = window.setTimeout(() => {
      setAutomatic(true);
      speak(speaker);
    }, LINE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [bubbleTick, playing, speak, state.activeId]);

  const close = useCallback((): void => {
    setStarted(false);

    if (desktop && !reducedMotion) setLeavingId(state.activeId);

    setState((current) => ({ ...current, activeId: null }));
  }, [desktop, reducedMotion, state.activeId]);

  // The bubble fades first, and its room closes at the panels' pace (`--close` in `globals.css`).
  useLayoutEffect(() => {
    const bubble = bubbleRef.current;

    if (leavingId === null || bubble === null) return undefined;

    // What it covers of the picture takes no room in the page: only the rest is given back, and the gap above it.
    const covered = Math.max(0, -Number.parseFloat(getComputedStyle(bubble).marginBlockStart));
    const timing = { duration: CLOSE_MS, easing: CLOSE_EASING, fill: 'forwards' } as const;

    const room = bubble.animate({ height: [`${String(bubble.offsetHeight)}px`, `${String(covered)}px`] }, timing);

    const gap = stageRef.current?.animate({ rowGap: ['', '0px'] }, timing);

    const fade = bubble.animate(
      { opacity: [1, 0] },
      { duration: CLOSE_MS * 0.6, easing: 'ease-out', fill: 'forwards' },
    );

    room.onfinish = () => {
      setLeavingId(null);
    };

    return () => {
      room.cancel();
      gap?.cancel();
      fade.cancel();
    };
  }, [leavingId]);

  const handleSelect = (id: DialogueId): void => {
    setStarted(true);
    setAutomatic(false);
    speak(id);
    playBubbleSfx();
  };

  const focusCharacter = (index: number): void => {
    const button = triggerRefs.current[index];

    button?.focus({ preventScroll: true });

    if (desktop || !button) return;

    const row = button.parentElement;

    if (!row) return;

    const rail = row.getBoundingClientRect();
    const chip = button.getBoundingClientRect();

    // Only the row should move. The page might already be scrolling to the character.
    row.scrollLeft += Math.min(0, chip.left - rail.left) + Math.max(0, chip.right - rail.right);
  };

  useImperativeHandle(ref, () => ({
    listenTo: (id) => {
      handleSelect(id);
      focusCharacter(DIALOGUE_IDS.indexOf(id));
      // In the middle of the screen: at its nearest edge, the character stopped under the bar of the steps.
      stageRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    },
  }));

  const handleArrowKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + DIALOGUE_IDS.length) % DIALOGUE_IDS.length;

    focusCharacter(next);
  };

  // A press on empty space closes the open character. One on a control does not: the lines themselves ask for some.
  useEffect(() => {
    if (state.activeId === null) return undefined;

    let from: readonly [number, number] | null = null;

    const onDown = ({ clientX, clientY, isPrimary }: PointerEvent): void => {
      from = isPrimary ? [clientX, clientY] : null;
    };

    const onUp = ({ clientX, clientY, target }: PointerEvent): void => {
      const pressed = from !== null && Math.hypot(clientX - from[0], clientY - from[1]) < 8;

      from = null;

      if (!pressed || !(target instanceof Element) || target.closest(KEEPS_DIALOGUE_OPEN) !== null) return;

      // The bubble belongs to the open character, but lets presses through to the picture it covers: found by its place.
      const bubble = stageRef.current?.querySelector('[data-slot="corsicamon-bubble"]')?.getBoundingClientRect();

      if (
        bubble !== undefined &&
        clientX >= bubble.left &&
        clientX <= bubble.right &&
        clientY >= bubble.top &&
        clientY <= bubble.bottom
      )
        return;

      close();
    };

    // A finger that scrolls sends `pointercancel` instead of `pointerup`.
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerup', onUp);

    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
    };
  }, [close, state.activeId]);

  const activeAccentStyle: PanelAccentStyle | undefined =
    activeSpec === null
      ? undefined
      : {
          '--character-accent': activeSpec.accent,
          '--speaker': DIALOGUE_PANELS.indexOf(activeSpec),
        };

  return (
    <section data-slot="home-dialogue" aria-labelledby="home-dialogue-title">
      {/* Heard, not seen: the step's own heading stands right above the characters. */}
      <div className="sr-only">
        <h3 data-slot="mdx-h3" id="home-dialogue-title">
          {copy.title}
        </h3>
        <p id="home-dialogue-lead" data-slot="mdx-p">
          {copy.lead}
        </p>
      </div>

      <div
        ref={stageRef}
        data-slot="dialogue-interactive"
        onKeyDown={(event) => {
          if (event.key === 'Escape') close();
        }}
      >
        {desktop ? (
          <div data-slot="dialogue-strip" data-has-active={state.activeId !== null ? 'true' : 'false'}>
            {DIALOGUE_PANELS.map((panel, index) => {
              const info = copy.cast[panel.id];
              const isActive = panel.id === state.activeId;
              // It keeps its last face until its panel is closed.
              const isShown = isActive || panel.id === leavingId;

              const style: PanelAccentStyle = {
                '--character-accent': panel.accent,
                '--character-ink': panel.accentInk,
              };

              return (
                <button
                  key={panel.id}
                  ref={(node) => {
                    triggerRefs.current[index] = node;
                  }}
                  type="button"
                  data-slot="dialogue-panel"
                  data-active={isActive ? 'true' : 'false'}
                  aria-pressed={isActive}
                  aria-describedby="home-dialogue-lead"
                  style={style}
                  onClick={() => handleSelect(panel.id)}
                  onKeyDown={(event) => handleArrowKeys(event, index)}
                >
                  <span data-slot="dialogue-name">{info.name}</span>
                  <span data-slot="dialogue-frame" aria-hidden="true">
                    <DialogueActor
                      spec={panel}
                      lines={info.lines}
                      lineIndex={state.lineIndex[panel.id]}
                      beat={isActive ? bubbleTick : 0}
                      playing={isActive && playing}
                      active={isActive}
                      open={isShown}
                      sizes="(min-width: 1024px) 22rem, 12rem"
                    />
                    {isActive ? count : null}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div data-slot="dialogue-mobile">
            <DialogueRail>
              {DIALOGUE_PANELS.map((panel, index) => {
                const info = copy.cast[panel.id];
                const isActive = panel.id === state.activeId;
                const line = (isActive ? info.lines[state.lineIndex[panel.id]] : undefined) ?? info.lines[0];
                const style: PanelAccentStyle = { '--character-accent': panel.accent };

                return (
                  <button
                    key={panel.id}
                    ref={(node) => {
                      triggerRefs.current[index] = node;
                    }}
                    type="button"
                    data-slot="dialogue-chip"
                    aria-pressed={isActive}
                    aria-describedby="home-dialogue-lead"
                    style={style}
                    onClick={() => handleSelect(panel.id)}
                    onKeyDown={(event) => handleArrowKeys(event, index)}
                  >
                    <Image
                      src={`/corsicamojis/${panel.sprite}/mini/${line.mood}.png`}
                      alt=""
                      width={40}
                      height={40}
                      aria-hidden="true"
                    />
                    <span>{info.name}</span>
                  </button>
                );
              })}
            </DialogueRail>
            {activeSpec !== null && activeCast !== null ? (
              <div data-slot="dialogue-card" style={activeAccentStyle}>
                <div data-slot="dialogue-frame" aria-hidden="true" onClick={() => handleSelect(activeSpec.id)}>
                  <DialogueActor
                    key={activeSpec.id}
                    spec={activeSpec}
                    lines={activeCast.lines}
                    lineIndex={activeLineIndex}
                    beat={bubbleTick}
                    playing={playing}
                    active
                    open
                    sizes="12rem"
                  />
                  {count}
                </div>
                <div data-slot="dialogue-card-meta">
                  <strong>{activeCast.name}</strong>
                  <button
                    type="button"
                    data-slot="dialogue-next"
                    aria-label={copy.next}
                    onClick={() => handleSelect(activeSpec.id)}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                      <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {activeCast !== null ? (
          <div
            ref={bubbleRef}
            data-slot="dialogue-bubble"
            style={activeAccentStyle}
            role="status"
            aria-live={automatic ? 'off' : 'polite'}
          >
            <div
              key={bubbleTick}
              data-slot="dialogue-bubble-inner"
              data-animated={!reducedMotion && bubbleTick > 0 ? 'true' : 'false'}
              data-playing={playing}
            >
              <CorsicamonBubble tail="top">
                <span className="sr-only">{activeCast.name}, </span>
                {/* Room for the longest line: the page below does not move from one to the next. */}
                {activeCast.lines.map(({ text }) => (
                  <span key={text} data-slot="dialogue-room" aria-hidden="true">
                    {text}
                  </span>
                ))}
                <p data-slot="mdx-p">
                  {progressiveWords
                    ? words.map((word, index) => (
                        <span
                          key={`${String(index)}-${word}`}
                          data-slot="dialogue-word"
                          data-revealed={index < revealedCount ? 'true' : 'false'}
                        >
                          {index > 0 ? ' ' : ''}
                          {word}
                        </span>
                      ))
                    : activeText}
                </p>
              </CorsicamonBubble>
            </div>
          </div>
        ) : null}
      </div>

      <ul data-slot="dialogue-static-roster">
        {DIALOGUE_PANELS.map((panel) => {
          const info = copy.cast[panel.id];

          return (
            <li key={panel.id} data-slot="mdx-li">
              <strong>{info.name}</strong> — {info.lines[0].text}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
