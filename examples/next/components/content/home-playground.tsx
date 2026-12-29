'use client';

/**
 * Example-only site configurator on the home page: the choices `create-figatellultimate` really offers, a preview that
 * works like the site, and ready texts that create it, one per situation.
 *
 * Key design decisions:
 *     - One tree for every width, laid out by the stylesheet: a phone gets the same choices and the same prompts.
 *     - What is copied is shown whole and wrapped, and says where to paste it.
 *     - « Surprise me » spins like a slot machine and settles one choice at a time. Any other press stops it.
 */
import { REDUCED_MOTION_MEDIA, useMedia } from '@figatellultimate/facets/react';
import { THEME_SWATCHES } from '@figatellultimate/themes';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { PlaygroundPreview, type PlaygroundPreviewCopy } from './home-playground-preview';
import {
  initialPlaygroundConfig,
  PLAYGROUND_FEATURES,
  PLAYGROUND_LAYOUTS,
  PLAYGROUND_LOCALES,
  PLAYGROUND_PALETTES,
  PLAYGROUND_SECTIONS,
  randomizePlaygroundConfig,
  renderPlaygroundPrompt,
  SPIN_STEPS,
  spinDelay,
  spinFrame,
  toggle,
  type PlaygroundConfig,
  type PlaygroundFeature,
  type PlaygroundLayout,
  type PlaygroundLocale,
  type PlaygroundPalette,
  type PlaygroundSection,
} from './home-playground-state';

/** One text to copy: what it is for, where it goes, and its template. */
export interface PlaygroundPrompt {
  readonly label: string;
  readonly hint: string;
  readonly text: string;
}

/** Localized copy rendered by `<HomePlayground>`. */
export interface HomePlaygroundCopy {
  readonly title: string;
  readonly lead: string;
  readonly siteNameLabel: string;
  readonly siteNamePlaceholder: string;
  readonly partsLabel: string;
  readonly partsHint: string;
  readonly parts: Readonly<Record<PlaygroundSection | PlaygroundFeature, string>>;
  readonly localesLabel: string;
  readonly locales: Readonly<Record<PlaygroundLocale, string>>;
  readonly layoutLabel: string;
  readonly layouts: Readonly<Record<PlaygroundLayout, string>>;
  readonly paletteLabel: string;
  readonly palettes: Readonly<Record<PlaygroundPalette, string>>;
  readonly randomize: string;
  readonly randomizedStatus: string;
  readonly preview: PlaygroundPreviewCopy;
  readonly meters: readonly string[];
  readonly promptsTitle: string;
  readonly promptsLead: string;
  readonly prompts: readonly [PlaygroundPrompt, ...PlaygroundPrompt[]];
  readonly copy: string;
  readonly copiedStatus: string;
  readonly copyFailedStatus: string;
  readonly guide: string;
  readonly sampleNames: readonly [string, ...string[]];
}

const PARTS = [...PLAYGROUND_SECTIONS, ...PLAYGROUND_FEATURES] as const;

const isSection = (part: PlaygroundSection | PlaygroundFeature): part is PlaygroundSection =>
  part === 'blog' || part === 'landing';

function Choices<T extends string>({
  id,
  label,
  options,
  names,
  isPressed,
  onPress,
  hint,
}: {
  readonly id: string;
  readonly label: string;
  readonly options: readonly T[];
  readonly names: Readonly<Record<T, string>>;
  readonly isPressed: (option: T) => boolean;
  readonly onPress: (option: T) => void;
  readonly hint?: string;
}): ReactNode {
  return (
    <div data-slot="playground-field">
      <span id={`playground-${id}`}>{label}</span>
      <div data-slot="playground-options" role="group" aria-labelledby={`playground-${id}`}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            data-slot="playground-option"
            aria-pressed={isPressed(option)}
            onClick={() => onPress(option)}
          >
            {id === 'palette' ? (
              <span
                aria-hidden="true"
                data-slot="playground-swatch"
                style={{ backgroundColor: THEME_SWATCHES[option as PlaygroundPalette].accent }}
              />
            ) : null}
            {names[option]}
          </button>
        ))}
      </div>
      {hint === undefined ? null : <small>{hint}</small>}
    </div>
  );
}

/**
 * Site configurator with a working preview and texts to copy.
 *
 * @param props - Localized copy, page language and installation guide address.
 * @returns The section (`data-slot="home-playground"`).
 */
export function HomePlayground({
  copy,
  locale,
  href,
}: {
  readonly copy: HomePlaygroundCopy;
  readonly locale: 'en' | 'fr';
  readonly href: string;
}): ReactNode {
  const [config, setConfig] = useState<PlaygroundConfig>(() => initialPlaygroundConfig(locale, copy.sampleNames[0]));
  const [promptIndex, setPromptIndex] = useState(0);
  const [status, setStatus] = useState('');
  const [spin, setSpin] = useState<'idle' | 'spinning' | 'landed'>('idle');
  const spinTimer = useRef<number | undefined>(undefined);
  const reducedMotion = useMedia(REDUCED_MOTION_MEDIA, true);
  const textRef = useRef<HTMLElement>(null);
  const prompt = copy.prompts[promptIndex] ?? copy.prompts[0];
  const siteName = config.siteName.trim() || copy.siteNamePlaceholder;
  const text = renderPlaygroundPrompt(prompt.text, config, copy.siteNamePlaceholder);

  useEffect(
    () => () => {
      window.clearTimeout(spinTimer.current);
    },
    [],
  );

  const update = (change: Partial<PlaygroundConfig>): void => {
    window.clearTimeout(spinTimer.current);
    setSpin('idle');
    setConfig((current) => ({ ...current, ...change }));
    setStatus('');
  };

  const handleRandomize = (): void => {
    if (spin === 'spinning') return;

    const drawn = randomizePlaygroundConfig(config, copy.sampleNames, Math.random);

    const turn = (step: number): void => {
      setConfig(spinFrame(drawn, step, copy.sampleNames, Math.random));

      if (step < SPIN_STEPS) {
        spinTimer.current = window.setTimeout(() => {
          turn(step + 1);
        }, spinDelay(step));

        return;
      }

      setSpin('landed');
      setStatus(copy.randomizedStatus.replaceAll('{name}', () => drawn.siteName));
    };

    setStatus('');

    if (!reducedMotion) setSpin('spinning');

    turn(reducedMotion ? SPIN_STEPS : 1);
  };

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(copy.copiedStatus);
    } catch {
      // Refused, or no clipboard on a page served without HTTPS: the text is selected, ready for the keyboard.
      if (textRef.current !== null) window.getSelection()?.selectAllChildren(textRef.current);

      setStatus(copy.copyFailedStatus);
    }
  };

  return (
    <section data-slot="home-playground" aria-labelledby="home-playground-title">
      <div data-slot="playground-header">
        <h3 data-slot="mdx-h3" id="home-playground-title">
          {copy.title}
        </h3>
        <p data-slot="mdx-p">{copy.lead}</p>
      </div>

      <div data-slot="playground-stage" data-spin={spin}>
        <div data-slot="playground-controls">
          <div data-slot="playground-field">
            <label htmlFor="playground-site-name">{copy.siteNameLabel}</label>
            <input
              id="playground-site-name"
              type="text"
              maxLength={48}
              value={config.siteName}
              placeholder={copy.siteNamePlaceholder}
              onChange={(event) => update({ siteName: event.target.value })}
            />
          </div>
          <Choices
            id="parts"
            label={copy.partsLabel}
            options={PARTS}
            names={copy.parts}
            isPressed={(part) => (isSection(part) ? config.sections.includes(part) : config.features.includes(part))}
            onPress={(part) =>
              update(
                isSection(part)
                  ? { sections: toggle(config.sections, part) }
                  : { features: toggle(config.features, part) },
              )
            }
            hint={copy.partsHint}
          />
          <Choices
            id="locales"
            label={copy.localesLabel}
            options={PLAYGROUND_LOCALES}
            names={copy.locales}
            isPressed={(option) => config.locales.includes(option)}
            onPress={(option) => {
              const locales = toggle(config.locales, option);

              // A site has a language: the last one stays.
              if (locales.length > 0) update({ locales });
            }}
          />
          <Choices
            id="layout"
            label={copy.layoutLabel}
            options={PLAYGROUND_LAYOUTS}
            names={copy.layouts}
            isPressed={(layout) => config.layout === layout}
            onPress={(layout) => update({ layout })}
          />
          <Choices
            id="palette"
            label={copy.paletteLabel}
            options={PLAYGROUND_PALETTES}
            names={copy.palettes}
            isPressed={(palette) => config.palette === palette}
            onPress={(palette) => update({ palette })}
          />
          <button
            type="button"
            data-slot="playground-randomize"
            aria-disabled={spin === 'spinning'}
            onClick={handleRandomize}
          >
            {copy.randomize}
          </button>
        </div>

        <div data-slot="playground-result">
          <PlaygroundPreview config={config} siteName={siteName} copy={copy.preview} />
          <ul data-slot="playground-meters">
            {copy.meters.map((meter) => (
              <li key={meter} data-slot="playground-meter">
                <span>{meter}</span> <b>100{locale === 'fr' ? '\u00a0' : ''}%</b>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div data-slot="playground-output">
        <div data-slot="playground-prompts">
          <h4 data-slot="mdx-h4" id="playground-prompts-title">
            {copy.promptsTitle}
          </h4>
          <p data-slot="mdx-p">{copy.promptsLead}</p>
          <div role="group" aria-labelledby="playground-prompts-title">
            {copy.prompts.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                data-slot="playground-prompt"
                aria-pressed={promptIndex === index}
                onClick={() => {
                  setPromptIndex(index);
                  setStatus('');
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div data-slot="playground-text">
          <div>
            <p data-slot="playground-hint">{prompt.hint}</p>
            <button type="button" data-slot="playground-copy" onClick={() => void handleCopy()}>
              {copy.copy}
            </button>
          </div>
          <code ref={textRef} data-slot="playground-code">
            {text}
          </code>
          <p data-slot="playground-status" role="status">
            {status}
          </p>
        </div>
      </div>
      <Link href={href} data-slot="playground-guide">
        {copy.guide}
      </Link>
    </section>
  );
}
