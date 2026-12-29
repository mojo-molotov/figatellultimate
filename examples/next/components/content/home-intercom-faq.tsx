'use client';

/**
 * Example-only intercom-style FAQ on the home page:
 * - Desktop (`>= 1024px`): left intercom button panel with active row indicator lights and `aria-expanded`; right
 *   live response card (`role="status"`) showing a Corsicamon emotion sprite (fixed frame aspect ratio -> zero CLS)
 *   and crisp localized answer, plus an optional subtle Web Audio click sound when the shared sound toggle is enabled.
 * - Mobile (`< 1024px`), no-JS (`@media (scripting: none)`) and `@media print`: native `<details>` / `<summary>`
 *   disclosure list with zero side-panel or audio overhead.
 */
import { useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { INTERCOM_PRESENTERS } from './home-showcase-state';
import { useHomeSound } from './home-sound-context';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';

/** One localized intercom FAQ entry. */
export interface IntercomFaqEntry {
  readonly question: string;
  readonly answer: string;
  readonly speaker: string;
}

/** Localized copy rendered by `<HomeIntercomFaq>`. */
export interface HomeIntercomFaqCopy {
  readonly title: string;
  readonly panelLabel: string;
  readonly entries: readonly [IntercomFaqEntry, ...IntercomFaqEntry[]];
}

/**
 * Intercom-style FAQ panel on desktop paired with native `<details>` disclosure fallback on mobile / no-JS / print.
 *
 * @param props - Localized intercom questions, answers and speaker names.
 * @returns The intercom FAQ block (`data-slot="home-intercom"`).
 */
export function HomeIntercomFaq({ copy }: { readonly copy: HomeIntercomFaqCopy }): ReactNode {
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const { enabled: soundEnabled } = useHomeSound();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const clickCtxRef = useRef<AudioContext | null>(null);

  const playClickTone = useCallback((): void => {
    if (!soundEnabled || !desktop) return;

    try {
      const AudioCtor = window.AudioContext;

      if (typeof AudioCtor !== 'function') return;

      const ctx = (clickCtxRef.current ??= new AudioCtor());

      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.03);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Quietly ignore blocked or unsupported Web Audio.
    }
  }, [desktop, soundEnabled]);

  useEffect(() => {
    if (soundEnabled && desktop) return;

    const ctx = clickCtxRef.current;

    if (ctx !== null) {
      clickCtxRef.current = null;
      void ctx.close().catch(() => undefined);
    }
  }, [desktop, soundEnabled]);

  useEffect(() => {
    return () => {
      const ctx = clickCtxRef.current;

      clickCtxRef.current = null;

      if (ctx !== null) void ctx.close().catch(() => undefined);
    };
  }, []);

  const activeEntry = copy.entries[selectedIndex] ?? copy.entries[0];

  const presenter = INTERCOM_PRESENTERS[selectedIndex % INTERCOM_PRESENTERS.length] ?? {
    who: 'pietra' as const,
    mood: 'thinking',
    frame: [294, 388] as const,
  };

  const [frameWidth, frameHeight] = presenter.frame;

  const handleSelect = (index: number): void => {
    setSelectedIndex(index);
    playClickTone();
  };

  return (
    <div data-slot="home-intercom">
      <h3 data-slot="mdx-h3">{copy.title}</h3>

      {desktop ? (
        <div data-slot="intercom-desktop">
          <div data-slot="intercom-panel" role="group" aria-label={copy.panelLabel}>
            {copy.entries.map((entry, index) => {
              const active = index === selectedIndex;

              return (
                <button
                  key={entry.question}
                  type="button"
                  data-slot="intercom-row"
                  aria-pressed={active}
                  onClick={() => handleSelect(index)}
                >
                  <span data-slot="intercom-led" data-lit={active ? 'true' : 'false'} aria-hidden="true" />
                  <span>{entry.question}</span>
                </button>
              );
            })}
          </div>

          <div data-slot="intercom-response" role="status">
            <div data-slot="intercom-sprite-box" aria-hidden="true">
              <Image
                src={`/corsicamojis/${presenter.who}/big/${presenter.mood}.png`}
                alt=""
                width={frameWidth}
                height={frameHeight}
                sizes="10rem"
              />
            </div>
            <div data-slot="intercom-answer">
              <strong>{activeEntry.speaker}</strong>
              <p data-slot="mdx-p">{activeEntry.answer}</p>
            </div>
          </div>
        </div>
      ) : null}

      <div data-slot="intercom-disclosures" data-desktop-hidden={desktop ? 'true' : 'false'}>
        {copy.entries.map((entry) => (
          <details key={entry.question} data-slot="intercom-detail">
            <summary>{entry.question}</summary>
            <p data-slot="mdx-p">{entry.answer}</p>
          </details>
        ))}
      </div>

      <dl data-slot="intercom-print">
        {copy.entries.map((entry) => (
          <div key={entry.question}>
            <dt>{entry.question}</dt>
            <dd>{entry.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
