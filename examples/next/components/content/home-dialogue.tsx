'use client';

/**
 * Example-only interactive Corsicamon dialogue strip on the home page:
 * - Desktop (`>= 1024px`): expanding flex accordion strip of 5 Corsicamons + 1 mystery visitor slot framed large so
 *   only their upper body / bust shows, with emotion sprite swaps, spring speech bubble, word-by-word reveal, lazy
 *   bubble-open SFX gated by the shared home sound toggle, collectible counters and a "Who are you?" prompt.
 * - Mobile (`< 1024px`): lightweight mini-avatar chip selector and single bust-cropped card with immediate full text.
 * - Without JS / in print: static readable roster with one sample line per character.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import {
  BUBBLE_SFX_SRC,
  DIALOGUE_IDS,
  DIALOGUE_PANELS,
  dialogueProgress,
  formatVisitorGreeting,
  initialDialogueState,
  selectOrAdvanceDialogue,
  splitDialogueWords,
  type DialogueBeat,
  type DialogueId,
} from './home-dialogue-state';
import { useHomeSound } from './home-sound-context';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const WORD_REVEAL_MS = 48;

interface PanelAccentStyle extends CSSProperties {
  readonly '--character-accent': string;
}

/** Localized cast and UI copy rendered by `<HomeDialogue>`. */
export interface HomeDialogueCopy {
  readonly title: string;
  readonly lead: string;
  readonly discoveredLabel: string;
  readonly promptLabel: string;
  readonly promptPlaceholder: string;
  readonly promptSubmit: string;
  readonly promptEmpty: string;
  readonly visitorReplies: readonly [string, ...string[]];
  readonly cast: Readonly<
    Record<
      DialogueId,
      {
        readonly name: string;
        readonly role: string;
        readonly lines: readonly [DialogueBeat, ...DialogueBeat[]];
      }
    >
  >;
}

/**
 * Interactive Corsicamon dialogue strip with desktop flex accordion, bust framing, emotion swaps and mobile card.
 *
 * @param props - Localized cast dialogue and UI labels.
 * @returns The dialogue section (`data-slot="home-dialogue"`).
 */
export function HomeDialogue({ copy }: { readonly copy: HomeDialogueCopy }): ReactNode {
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const { enabled: soundEnabled } = useHomeSound();
  const [state, setState] = useState(initialDialogueState);
  const [visitorInput, setVisitorInput] = useState('');
  const [visitorReply, setVisitorReply] = useState<string | null>(null);
  const [bubbleTick, setBubbleTick] = useState(0);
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
      visitor: copy.cast.visitor.lines.length,
    }),
    [copy.cast],
  );

  const activeSpec = DIALOGUE_PANELS.find((panel) => panel.id === state.activeId) ?? DIALOGUE_PANELS[0]!;
  const activeCast = copy.cast[state.activeId];
  const activeLineIndex = state.lineIndex[state.activeId];
  const activeBeat = activeCast.lines[activeLineIndex] ?? activeCast.lines[0];

  const activeText = visitorReply ?? activeBeat.text;
  const words = useMemo(() => splitDialogueWords(activeText), [activeText]);
  const progress = dialogueProgress(state, lineCounts);
  const progressiveWords = desktop && !reducedMotion;

  const playBubbleSfx = useCallback((): void => {
    if (!soundEnabled || !desktop) return;

    try {
      const audio = (sfxRef.current ??= new Audio(BUBBLE_SFX_SRC));

      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    } catch {
      // Ignore unsupported codec or autoplay rejection silently.
    }
  }, [desktop, soundEnabled]);

  useEffect(() => {
    if (soundEnabled && desktop) return;

    const audio = sfxRef.current;

    if (audio !== null) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [desktop, soundEnabled]);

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

  const handleSelect = (id: DialogueId): void => {
    setVisitorReply(null);
    setState((current) => selectOrAdvanceDialogue(current, id, lineCounts));
    setBubbleTick((tick) => tick + 1);
    setRevealedCount(progressiveWords ? 1 : Number.POSITIVE_INFINITY);
    playBubbleSfx();
  };

  const handleArrowKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + DIALOGUE_IDS.length) % DIALOGUE_IDS.length;

    triggerRefs.current[next]?.focus({ preventScroll: true });
  };

  const handleVisitorSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const cleaned = visitorInput.trim();
    const reply = formatVisitorGreeting(visitorInput, copy.visitorReplies, copy.promptEmpty);

    setVisitorReply(reply);

    if (cleaned !== '') {
      setState((current) => ({ ...current, activeId: 'visitor' }));
    }

    setBubbleTick((tick) => tick + 1);
    setRevealedCount(progressiveWords ? 1 : Number.POSITIVE_INFINITY);
    playBubbleSfx();
  };

  const [activeWidth, activeHeight] = activeSpec.frame;

  const activeAccentStyle: PanelAccentStyle = { '--character-accent': activeSpec.accent };

  return (
    <section data-slot="home-dialogue" aria-labelledby="home-dialogue-title">
      <div data-slot="dialogue-header">
        <div>
          <h3 data-slot="mdx-h3" id="home-dialogue-title">
            {copy.title}
          </h3>
          <p data-slot="mdx-p" id="home-dialogue-lead">
            {copy.lead}
          </p>
        </div>
        <div data-slot="dialogue-counters">
          <span>
            {activeCast.name} · {String(progress.charSeen)}/{String(progress.charTotal)}
          </span>
          <span>
            {copy.discoveredLabel} {String(progress.totalSeen)}/{String(progress.totalLines)}
          </span>
        </div>
      </div>

      <div data-slot="dialogue-interactive">
        {desktop ? (
          <div data-slot="dialogue-strip">
            {DIALOGUE_PANELS.map((panel, index) => {
              const info = copy.cast[panel.id];
              const isActive = panel.id === state.activeId;
              const line = info.lines[state.lineIndex[panel.id]] ?? info.lines[0];
              const [width, height] = panel.frame;
              const style: PanelAccentStyle = { '--character-accent': panel.accent };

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
                  <span data-slot="dialogue-frame" aria-hidden="true">
                    <Image
                      data-slot="dialogue-sprite"
                      src={`/corsicamojis/${panel.sprite}/big/${line.mood}.png`}
                      alt=""
                      width={width}
                      height={height}
                      sizes="(min-width: 1024px) 22rem, 12rem"
                    />
                  </span>
                  <span data-slot="dialogue-name">{info.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div data-slot="dialogue-mobile">
            <div data-slot="dialogue-chips">
              {DIALOGUE_PANELS.map((panel, index) => {
                const info = copy.cast[panel.id];
                const isActive = panel.id === state.activeId;
                const line = info.lines[state.lineIndex[panel.id]] ?? info.lines[0];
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
            </div>
            <div data-slot="dialogue-card" style={activeAccentStyle}>
              <div data-slot="dialogue-frame" aria-hidden="true">
                <Image
                  data-slot="dialogue-sprite"
                  src={`/corsicamojis/${activeSpec.sprite}/big/${activeBeat.mood}.png`}
                  alt=""
                  width={activeWidth}
                  height={activeHeight}
                  sizes="12rem"
                />
              </div>
              <div data-slot="dialogue-card-meta">
                <strong>{activeCast.name}</strong>
                <span>{activeCast.role}</span>
              </div>
            </div>
          </div>
        )}

        <div data-slot="dialogue-bubble" style={activeAccentStyle} role="status">
          <div
            key={bubbleTick}
            data-slot="dialogue-bubble-inner"
            data-animated={progressiveWords && bubbleTick > 0 ? 'true' : 'false'}
          >
            <strong>{activeCast.name}</strong>{' '}
            <span data-slot="dialogue-role" aria-hidden="true">
              · {activeCast.role}
            </span>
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
          </div>
        </div>

        <form data-slot="dialogue-prompt" onSubmit={handleVisitorSubmit}>
          <label htmlFor="dialogue-visitor-input">{copy.promptLabel}</label>
          <div>
            <input
              id="dialogue-visitor-input"
              type="text"
              value={visitorInput}
              maxLength={32}
              placeholder={copy.promptPlaceholder}
              onChange={(event) => setVisitorInput(event.target.value)}
            />
            <button type="submit">{copy.promptSubmit}</button>
          </div>
        </form>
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
