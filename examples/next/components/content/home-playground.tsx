'use client';

/**
 * Example-only interactive live site-config playground on the home page:
 * - Desktop (`>= 1024px`): three-part stage (tabbed controls left + Surprise me randomize button, lightweight HTML/CSS
 *   live preview card + three playful meters center, ready-to-copy starter snippet + Copy button + CTA right).
 * - Mobile (`< 1024px`): compact single-column preset switcher, static mini preview header and copyable starter.
 */
import { SITE_PALETTES, THEME_SWATCHES, type SitePalette } from '@figatellultimate/themes';
import { useMedia } from '@figatellultimate/facets/react';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

import {
  localizedPlaygroundPresets,
  PLAYGROUND_LOCALES,
  PLAYGROUND_MASCOTS,
  PLAYGROUND_SHAPES,
  playgroundMascotFrame,
  playgroundMeters,
  randomizePlaygroundConfig,
  renderPlaygroundStarter,
  type PlaygroundConfig,
  type PlaygroundLocales,
  type PlaygroundMascot,
  type PlaygroundShape,
} from './home-playground-state';

const DESKTOP_WIDTH_MEDIA = '(min-width: 1024px)';
const TAB_IDS = ['identity', 'style', 'content', 'personality'] as const;

type TabId = (typeof TAB_IDS)[number];

interface PreviewVars extends CSSProperties {
  readonly '--preview-bg': string;
  readonly '--preview-fg': string;
  readonly '--preview-accent': string;
  readonly '--preview-bar': string;
}

/** Localized copy rendered by `<HomePlayground>`. */
export interface HomePlaygroundCopy {
  readonly title: string;
  readonly lead: string;
  readonly tabsLabel: string;
  readonly tabs: Readonly<Record<TabId, string>>;
  readonly siteNameLabel: string;
  readonly siteNamePlaceholder: string;
  readonly paletteLabel: string;
  readonly palettes: Readonly<Record<SitePalette, string>>;
  readonly shapeLabel: string;
  readonly shapes: Readonly<Record<PlaygroundShape, string>>;
  readonly localesLabel: string;
  readonly locales: Readonly<Record<PlaygroundLocales, string>>;
  readonly mascotLabel: string;
  readonly mascots: Readonly<Record<PlaygroundMascot, string>>;
  readonly randomize: string;
  readonly randomizedStatus: string;
  readonly previewHeading: string;
  readonly previewTagline: string;
  readonly meters: {
    readonly speed: string;
    readonly personality: string;
    readonly peace: string;
  };
  readonly outputTitle: string;
  readonly copy: string;
  readonly copiedStatus: string;
  readonly copyFailedStatus: string;
  readonly launchAction: string;
  readonly presetsLabel: string;
  readonly presets: Readonly<Record<'blog' | 'docs' | 'full', string>>;
  readonly sampleNames: readonly [string, ...string[]];
}

/**
 * Interactive live site-config playground with desktop three-column stage and compact mobile preset switcher.
 *
 * @param props - Localized copy, initial locale and CTA destination href.
 * @returns The playground section (`data-slot="home-playground"`).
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
  const desktop = useMedia(DESKTOP_WIDTH_MEDIA, false);
  const [activeTab, setActiveTab] = useState<TabId>('identity');
  const presets = localizedPlaygroundPresets(locale, copy.sampleNames);

  const [config, setConfig] = useState<PlaygroundConfig>(() => {
    const initial = presets[0]?.config ?? {
      siteName: copy.sampleNames[0],
      palette: 'maquis' as const,
      shape: 'blog' as const,
      locales: locale,
      mascot: 'figatellu' as const,
    };

    return initial;
  });

  const [statusMessage, setStatusMessage] = useState('');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const codeRef = useRef<HTMLElement>(null);

  const updateConfig = (updater: (current: PlaygroundConfig) => PlaygroundConfig): void => {
    setConfig(updater);
    setStatusMessage('');
  };

  const snippet = renderPlaygroundStarter(config);
  const meters = playgroundMeters(config);
  const swatch = THEME_SWATCHES[config.palette];
  const mascotFrame = playgroundMascotFrame(config.mascot);
  const displayName = config.siteName.trim() || copy.siteNamePlaceholder;

  const previewStyle: PreviewVars = {
    '--preview-bg': swatch.light,
    '--preview-fg': '#111827',
    '--preview-accent': swatch.accent,
    '--preview-bar': swatch.bar,
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_IDS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TAB_IDS.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = TAB_IDS[nextIndex] ?? TAB_IDS[0];

    setActiveTab(nextTab);
    tabRefs.current[nextIndex]?.focus({ preventScroll: true });
  };

  const handleRandomize = (): void => {
    const next = randomizePlaygroundConfig(config, copy.sampleNames, Math.random);

    setConfig(next);
    setStatusMessage(copy.randomizedStatus.replaceAll('{name}', () => next.siteName));
  };

  const handleCopy = async (): Promise<void> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(snippet);
        setStatusMessage(copy.copiedStatus);

        return;
      }

      const codeNode = codeRef.current;

      if (codeNode !== null) {
        const range = document.createRange();

        range.selectNodeContents(codeNode);
        const selection = window.getSelection();

        selection?.removeAllRanges();
        selection?.addRange(range);
        const copied = typeof document.execCommand === 'function' && document.execCommand('copy');

        setStatusMessage(copied ? copy.copiedStatus : copy.copyFailedStatus);

        return;
      }

      setStatusMessage(copy.copyFailedStatus);
    } catch {
      setStatusMessage(copy.copyFailedStatus);
    }
  };

  return (
    <section data-slot="home-playground" aria-labelledby="home-playground-title">
      <div data-slot="playground-header">
        <div>
          <h3 data-slot="mdx-h3" id="home-playground-title">
            {copy.title}
          </h3>
          <p data-slot="mdx-p">{copy.lead}</p>
        </div>
        {desktop ? (
          <button type="button" data-slot="playground-randomize" onClick={handleRandomize}>
            {copy.randomize}
          </button>
        ) : null}
      </div>

      {desktop ? (
        <div data-slot="playground-stage">
          <div data-slot="playground-controls">
            <div role="tablist" aria-label={copy.tabsLabel} data-slot="playground-tablist">
              {TAB_IDS.map((tab, index) => {
                const selected = activeTab === tab;

                return (
                  <button
                    key={tab}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`playground-tab-${tab}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`playground-panel-${tab}`}
                    tabIndex={selected ? 0 : -1}
                    data-slot="playground-tab"
                    onClick={() => setActiveTab(tab)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    {copy.tabs[tab]}
                  </button>
                );
              })}
            </div>

            <div
              id={`playground-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`playground-tab-${activeTab}`}
              data-slot="playground-tabpanel"
            >
              {activeTab === 'identity' ? (
                <div data-slot="playground-field">
                  <label htmlFor="playground-site-name">{copy.siteNameLabel}</label>
                  <input
                    id="playground-site-name"
                    type="text"
                    maxLength={48}
                    value={config.siteName}
                    placeholder={copy.siteNamePlaceholder}
                    onChange={(event) => updateConfig((current) => ({ ...current, siteName: event.target.value }))}
                  />
                </div>
              ) : null}

              {activeTab === 'style' ? (
                <div data-slot="playground-field">
                  <span id="playground-label-palette">{copy.paletteLabel}</span>
                  <div data-slot="playground-options" role="group" aria-labelledby="playground-label-palette">
                    {SITE_PALETTES.map((palette) => {
                      const colors = THEME_SWATCHES[palette];

                      return (
                        <button
                          key={palette}
                          type="button"
                          data-slot="playground-option"
                          aria-pressed={config.palette === palette}
                          onClick={() => updateConfig((current) => ({ ...current, palette }))}
                        >
                          <span
                            aria-hidden="true"
                            data-slot="playground-swatch"
                            style={{ backgroundColor: colors.accent }}
                          />
                          <span>{copy.palettes[palette]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {activeTab === 'content' ? (
                <div data-slot="playground-stack">
                  <div data-slot="playground-field">
                    <span id="playground-label-shape">{copy.shapeLabel}</span>
                    <div data-slot="playground-options" role="group" aria-labelledby="playground-label-shape">
                      {PLAYGROUND_SHAPES.map((shape) => (
                        <button
                          key={shape}
                          type="button"
                          data-slot="playground-option"
                          aria-pressed={config.shape === shape}
                          onClick={() => updateConfig((current) => ({ ...current, shape }))}
                        >
                          {copy.shapes[shape]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div data-slot="playground-field">
                    <span id="playground-label-locales">{copy.localesLabel}</span>
                    <div data-slot="playground-options" role="group" aria-labelledby="playground-label-locales">
                      {PLAYGROUND_LOCALES.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          data-slot="playground-option"
                          aria-pressed={config.locales === loc}
                          onClick={() => updateConfig((current) => ({ ...current, locales: loc }))}
                        >
                          {copy.locales[loc]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {activeTab === 'personality' ? (
                <div data-slot="playground-field">
                  <span id="playground-label-mascot">{copy.mascotLabel}</span>
                  <div data-slot="playground-options" role="group" aria-labelledby="playground-label-mascot">
                    {PLAYGROUND_MASCOTS.map((mascot) => (
                      <button
                        key={mascot}
                        type="button"
                        data-slot="playground-option"
                        aria-pressed={config.mascot === mascot}
                        onClick={() => updateConfig((current) => ({ ...current, mascot }))}
                      >
                        {copy.mascots[mascot]}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div data-slot="playground-preview-col">
            <div data-slot="playground-preview" style={previewStyle}>
              <div data-slot="playground-preview-bar" data-dark-bar={config.palette === 'calanque' ? 'true' : 'false'}>
                <strong>{displayName}</strong>
                <span data-slot="playground-preview-nav">
                  {config.shape === 'docs' || config.shape === 'both' ? <span>Docs</span> : null}
                  {config.shape === 'blog' || config.shape === 'both' ? <span>Blog</span> : null}
                  <span>{config.locales === 'both' ? 'FR · EN' : config.locales.toUpperCase()}</span>
                </span>
              </div>
              <div data-slot="playground-preview-body">
                <div>
                  <span data-slot="playground-preview-pill">{copy.palettes[config.palette]}</span>
                  <strong data-slot="playground-preview-heading">{copy.previewHeading}</strong>
                  <p data-slot="mdx-p">{copy.previewTagline}</p>
                </div>
                {config.mascot !== 'none' && mascotFrame !== null ? (
                  <div data-slot="playground-preview-mascot" aria-hidden="true">
                    <Image
                      src={`/corsicamojis/${config.mascot}/big/smiling.png`}
                      alt=""
                      width={mascotFrame[0]}
                      height={mascotFrame[1]}
                      sizes="5rem"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div data-slot="playground-meters">
              {(
                [
                  ['speed', copy.meters.speed, meters.speed],
                  ['personality', copy.meters.personality, meters.personality],
                  ['peace', copy.meters.peace, meters.peace],
                ] as const
              ).map(([key, label, value]) => (
                <div key={key} data-slot="playground-meter">
                  <div>
                    <span>{label}</span>
                    <span>{String(value)}%</span>
                  </div>
                  <div data-slot="playground-meter-track" aria-hidden="true">
                    <div data-slot="playground-meter-fill" style={{ width: `${String(value)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div data-slot="playground-output">
            <div data-slot="playground-output-bar">
              <strong>{copy.outputTitle}</strong>
              <button type="button" data-slot="playground-copy" onClick={() => void handleCopy()}>
                {copy.copy}
              </button>
            </div>
            <div data-slot="playground-code" role="region" aria-label={copy.outputTitle} tabIndex={0}>
              <code ref={codeRef}>{snippet}</code>
            </div>
            <Link href={href} data-slot="playground-launch">
              {copy.launchAction}
            </Link>
          </div>
        </div>
      ) : (
        <div data-slot="playground-mobile">
          <div data-slot="playground-presets" role="group" aria-label={copy.presetsLabel}>
            {presets.map((preset) => {
              const selected =
                config.siteName === preset.config.siteName &&
                config.palette === preset.config.palette &&
                config.shape === preset.config.shape &&
                config.locales === preset.config.locales &&
                config.mascot === preset.config.mascot;

              return (
                <button
                  key={preset.id}
                  type="button"
                  data-slot="playground-option"
                  aria-pressed={selected}
                  onClick={() => updateConfig(() => preset.config)}
                >
                  {copy.presets[preset.id]}
                </button>
              );
            })}
          </div>
          <div data-slot="playground-preview-mini" style={previewStyle}>
            <strong>{displayName}</strong>
            <span>{copy.palettes[config.palette]}</span>
          </div>
          <div data-slot="playground-output">
            <div data-slot="playground-output-bar">
              <strong>{copy.outputTitle}</strong>
              <button type="button" data-slot="playground-copy" onClick={() => void handleCopy()}>
                {copy.copy}
              </button>
            </div>
            <div data-slot="playground-code" role="region" aria-label={copy.outputTitle} tabIndex={0}>
              <code ref={codeRef}>{snippet}</code>
            </div>
            <Link href={href} data-slot="playground-launch">
              {copy.launchAction}
            </Link>
          </div>
        </div>
      )}

      <p data-slot="playground-status" role="status">
        {statusMessage}
      </p>
    </section>
  );
}
