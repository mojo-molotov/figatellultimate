'use client';

/**
 * Example-only desktop home background music toggle and Web Audio engine:
 * - Renders strictly on desktop (`>= 1024px`) inside `[data-slot="journey-bar"]`; renders nothing and downloads zero
 *   audio bytes on mobile or subpages.
 * - Randomly picks one of the three bundled Ogg Vorbis tracks on first playback start and keeps it until reload.
 * - Lazily creates the `AudioContext` and fetches audio only after explicit user interaction (default muted, persisted
 *   in `localStorage` with quiet fallback).
 * - Applies a scroll-reactive low-pass blur + 3-stage LFO allpass phaser that clears near CTA sections and deepens
 *   away from them, plus a pronounced vinyl-brake slowdown, equal-power A/B crossfade and spin-up with an
 *   unconditional phaser sweep at every loop boundary.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

import {
  combinedPhaserWet,
  ctaProximity,
  ctaWetForProximity,
  cutoffForProximity,
  equalPowerCrossfade,
  HOME_BGM_TRACKS,
  loopTimingForDuration,
  pickInitialTrack,
  readSoundPreference,
  safeSoundStorage,
  writeSoundPreference,
} from './home-bgm-state';
import { useHomeSound } from './home-sound-context';

const TARGET_GAIN = 0.42;
const CROSSFADE_SAMPLES = 32;
const PHASER_FREQUENCIES = [620, 1280, 2400] as const;

function buildCrossfadeCurves(samples: number): { readonly outCurve: Float32Array; readonly inCurve: Float32Array } {
  const outCurve = new Float32Array(samples);
  const inCurve = new Float32Array(samples);

  for (let index = 0; index < samples; index += 1) {
    const { outgoing, incoming } = equalPowerCrossfade(index / (samples - 1));

    outCurve[index] = outgoing;
    inCurve[index] = incoming;
  }

  return { outCurve, inCurve };
}

const CROSSFADE_CURVES = buildCrossfadeCurves(CROSSFADE_SAMPLES);

/** Localized toggle labels for `<HomeBgmToggle>`. */
export interface HomeBgmCopy {
  readonly label: string;
  readonly enable: string;
  readonly mute: string;
}

interface AudioGraph {
  readonly ctx: AudioContext;
  readonly bus: GainNode;
  readonly lowpass: BiquadFilterNode;
  readonly dryGain: GainNode;
  readonly wetGain: GainNode;
  readonly masterGain: GainNode;
  readonly lfo: OscillatorNode;
}

function createGraph(ctx: AudioContext): AudioGraph {
  const bus = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();

  lowpass.type = 'lowpass';
  lowpass.frequency.value = 18_000;
  lowpass.Q.value = 0.7;

  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const masterGain = ctx.createGain();

  dryGain.gain.value = 1;
  wetGain.gain.value = 0;
  masterGain.gain.value = 0.0001;

  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();

  lfo.type = 'sine';
  lfo.frequency.value = 0.35;
  lfoDepth.gain.value = 380;
  lfo.connect(lfoDepth);

  const stages = PHASER_FREQUENCIES.map((freq) => {
    const filter = ctx.createBiquadFilter();

    filter.type = 'allpass';
    filter.frequency.value = freq;
    filter.Q.value = 3.2;
    lfoDepth.connect(filter.frequency);

    return filter;
  });

  bus.connect(lowpass);
  lowpass.connect(dryGain);
  dryGain.connect(masterGain);

  let chain: AudioNode = lowpass;

  for (const stage of stages) {
    chain.connect(stage);
    chain = stage;
  }

  chain.connect(wetGain);
  wetGain.connect(masterGain);
  masterGain.connect(ctx.destination);
  lfo.start();

  return { ctx, bus, lowpass, dryGain, wetGain, masterGain, lfo };
}

function browserStorage() {
  return safeSoundStorage(() => window.localStorage);
}

/**
 * Desktop-only navbar sound toggle and scroll-reactive Web Audio engine.
 *
 * @param props - Desktop flag, localized labels, CTA section ref map and enabled-state updater.
 * @returns A single `<button type="button">` on desktop, or `null` on mobile.
 */
export function HomeBgmToggle({
  desktop,
  copy,
  ctaTargetsRef,
  onEnabledChange,
}: {
  readonly desktop: boolean;
  readonly copy: HomeBgmCopy;
  readonly ctaTargetsRef: RefObject<Map<string, HTMLElement>>;
  readonly onEnabledChange: (next: boolean) => void;
}): ReactNode {
  const { enabled } = useHomeSound();
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const selectedTrackRef = useRef<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const desktopRef = useRef(desktop);
  const graphRef = useRef<AudioGraph | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const loadingRef = useRef<Promise<AudioBuffer | null> | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const fadingSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const handoffTimerRef = useRef<number | null>(null);
  const loopWetTimerRef = useRef<number | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const playbackGenRef = useRef(0);
  const loopWetRef = useRef(0);
  const ctaWetRef = useRef(0);
  const playingRef = useRef(false);
  const hasPlayedOnceRef = useRef(false);
  const restoredPendingGestureRef = useRef(false);

  useEffect(() => {
    desktopRef.current = desktop;
  }, [desktop]);

  const applyMix = useCallback((): void => {
    const graph = graphRef.current;

    if (graph === null || graph.ctx.state === 'closed') return;

    const wet = combinedPhaserWet(ctaWetRef.current, loopWetRef.current);
    const now = graph.ctx.currentTime;

    graph.wetGain.gain.setTargetAtTime(wet, now, 0.12);
    graph.dryGain.gain.setTargetAtTime(1 - wet * 0.45, now, 0.12);
  }, []);

  const stopSourcesImmediately = useCallback((sources: Iterable<AudioBufferSourceNode>): void => {
    for (const source of sources) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Already stopped.
      }
    }
  }, []);

  const clearPendingTimers = useCallback((): void => {
    if (handoffTimerRef.current !== null) {
      window.clearTimeout(handoffTimerRef.current);
      handoffTimerRef.current = null;
    }

    if (loopWetTimerRef.current !== null) {
      window.clearTimeout(loopWetTimerRef.current);
      loopWetTimerRef.current = null;
    }

    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(
    (fadeSec = 0.25): void => {
      playbackGenRef.current += 1;
      playingRef.current = false;
      clearPendingTimers();
      stopSourcesImmediately(fadingSourcesRef.current);
      fadingSourcesRef.current.clear();

      loopWetRef.current = 0;

      const graph = graphRef.current;

      if (graph === null || graph.ctx.state === 'closed') {
        stopSourcesImmediately(activeSourcesRef.current);
        activeSourcesRef.current.clear();

        return;
      }

      applyMix();

      const now = graph.ctx.currentTime;

      graph.masterGain.gain.cancelScheduledValues(now);
      graph.masterGain.gain.setTargetAtTime(0.0001, now, Math.max(0.04, fadeSec / 3));

      const sources = [...activeSourcesRef.current];

      activeSourcesRef.current.clear();

      for (const source of sources) fadingSourcesRef.current.add(source);

      stopTimerRef.current = window.setTimeout(
        () => {
          stopTimerRef.current = null;
          stopSourcesImmediately(sources);

          for (const source of sources) fadingSourcesRef.current.delete(source);

          if (!playingRef.current && graphRef.current === graph && graph.ctx.state === 'running')
            void graph.ctx.suspend().catch(() => undefined);
        },
        Math.round(fadeSec * 1000),
      );
    },
    [applyMix, clearPendingTimers, stopSourcesImmediately],
  );

  const scheduleDeck = useCallback(
    function launchDeck(graph: AudioGraph, buffer: AudioBuffer, isSpinUp: boolean, gen: number): void {
      if (!playingRef.current || playbackGenRef.current !== gen || graphRef.current !== graph) return;

      const timing = loopTimingForDuration(buffer.duration);
      const source = graph.ctx.createBufferSource();
      const deckGain = graph.ctx.createGain();
      const now = graph.ctx.currentTime;

      source.buffer = buffer;
      source.connect(deckGain);
      deckGain.connect(graph.bus);
      activeSourcesRef.current.add(source);

      source.onended = () => {
        activeSourcesRef.current.delete(source);

        try {
          deckGain.disconnect();
        } catch {
          // Already disconnected.
        }
      };

      const { outCurve, inCurve } = CROSSFADE_CURVES;

      if (isSpinUp) {
        deckGain.gain.setValueCurveAtTime(inCurve, now, timing.crossfadeSec);
        source.playbackRate.setValueAtTime(0.45, now);
        source.playbackRate.exponentialRampToValueAtTime(1, now + timing.spinUpSec);
      } else {
        deckGain.gain.setValueAtTime(1, now);
      }

      source.start(now);

      handoffTimerRef.current = window.setTimeout(
        () => {
          handoffTimerRef.current = null;

          if (!playingRef.current || playbackGenRef.current !== gen || graphRef.current !== graph) return;

          const handoffNow = graph.ctx.currentTime;

          // Pronounced vinyl-brake slowdown + unconditional loop-seam phaser sweep + equal-power A/B crossfade.
          try {
            deckGain.gain.cancelScheduledValues(handoffNow);
            deckGain.gain.setValueCurveAtTime(outCurve, handoffNow, timing.crossfadeSec);
            source.playbackRate.cancelScheduledValues(handoffNow);
            source.playbackRate.setValueAtTime(1, handoffNow);
            source.playbackRate.exponentialRampToValueAtTime(0.28, handoffNow + timing.brakeSec);
            source.stop(handoffNow + timing.crossfadeSec + 0.08);
          } catch {
            // Timer drift past track end: continue cleanly into the next deck.
          }

          loopWetRef.current = 0.92;
          applyMix();
          loopWetTimerRef.current = window.setTimeout(
            () => {
              loopWetTimerRef.current = null;

              if (playbackGenRef.current !== gen) return;

              loopWetRef.current = 0;
              applyMix();
            },
            Math.round(timing.crossfadeSec * 1000),
          );

          launchDeck(graph, buffer, true, gen);
        },
        Math.round(timing.handoffAtSec * 1000),
      );
    },
    [applyMix],
  );

  const startPlayback = useCallback(async (): Promise<void> => {
    if (!desktopRef.current || document.hidden) return;

    const gen = (playbackGenRef.current += 1);

    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }

    stopSourcesImmediately(fadingSourcesRef.current);
    fadingSourcesRef.current.clear();

    try {
      const AudioCtor = window.AudioContext;

      if (typeof AudioCtor !== 'function') return;

      const graph = (graphRef.current ??= createGraph(new AudioCtor()));

      if (graph.ctx.state === 'suspended') await graph.ctx.resume();

      if (playbackGenRef.current !== gen || !desktopRef.current || document.hidden || graphRef.current !== graph)
        return;

      let buffer = bufferRef.current;

      if (buffer === null) {
        const track = (selectedTrackRef.current ??= pickInitialTrack(HOME_BGM_TRACKS, Math.random));

        setSelectedTrack(track);
        loadingRef.current ??= fetch(track)
          .then((response) => (response.ok ? response.arrayBuffer() : null))
          .then((data) => (data === null ? null : graph.ctx.decodeAudioData(data)))
          .catch(() => null);

        buffer = await loadingRef.current;

        if (buffer === null) {
          loadingRef.current = null;

          return;
        }

        bufferRef.current = buffer;
        setLoaded(true);
      }

      if (playbackGenRef.current !== gen || !desktopRef.current || document.hidden || graphRef.current !== graph)
        return;

      if (playingRef.current) return;

      playingRef.current = true;

      const timing = loopTimingForDuration(buffer.duration);
      const now = graph.ctx.currentTime;

      graph.masterGain.gain.cancelScheduledValues(now);

      if (!hasPlayedOnceRef.current) {
        hasPlayedOnceRef.current = true;
        graph.masterGain.gain.setValueAtTime(0.0001, now);
        graph.masterGain.gain.exponentialRampToValueAtTime(TARGET_GAIN, now + timing.fadeInSec);
      } else {
        graph.masterGain.gain.setTargetAtTime(TARGET_GAIN, now, 0.18);
      }

      scheduleDeck(graph, buffer, false, gen);
    } catch {
      // Quiet fallback when Web Audio or codec playback is blocked or unsupported.
    }
  }, [scheduleDeck, stopSourcesImmediately]);

  // Hydrate persisted preference on desktop without triggering autoplay before a user gesture.
  useEffect(() => {
    if (!desktop) return;

    const saved = readSoundPreference(browserStorage());

    if (saved) {
      restoredPendingGestureRef.current = true;
      onEnabledChange(true);
    }
  }, [desktop, onEnabledChange]);

  // If preference was restored as enabled, start smoothly on the first non-toggle user gesture.
  useEffect(() => {
    if (!desktop || !enabled || !restoredPendingGestureRef.current) return undefined;

    const cleanup = (): void => {
      window.removeEventListener('pointerdown', resumeOnGesture);
      window.removeEventListener('keydown', resumeOnGesture);
    };

    const resumeOnGesture = (event: Event): void => {
      if (!restoredPendingGestureRef.current) {
        cleanup();

        return;
      }

      if (event.target instanceof Node && buttonRef.current?.contains(event.target)) return;

      restoredPendingGestureRef.current = false;
      cleanup();
      void startPlayback();
    };

    window.addEventListener('pointerdown', resumeOnGesture);
    window.addEventListener('keydown', resumeOnGesture);

    return cleanup;
  }, [desktop, enabled, startPlayback]);

  // Scroll-reactive CTA proximity filter + phaser updates throttled by requestAnimationFrame.
  useEffect(() => {
    if (!desktop || !enabled) return undefined;

    let frame = 0;

    const updateAudioFromScroll = (): void => {
      frame = 0;

      const graph = graphRef.current;

      if (graph === null || !playingRef.current) return;

      const centers: number[] = [];

      for (const id of ['intro', 'launch']) {
        const section = ctaTargetsRef.current.get(id);

        if (section !== undefined) {
          const rect = section.getBoundingClientRect();

          centers.push(rect.top + rect.height / 2);
        }
      }

      const proximity = ctaProximity(window.innerHeight, centers);
      const cutoff = cutoffForProximity(proximity);

      ctaWetRef.current = ctaWetForProximity(proximity);
      graph.lowpass.frequency.setTargetAtTime(cutoff, graph.ctx.currentTime, 0.12);
      applyMix();
    };

    const onScroll = (): void => {
      if (frame === 0) frame = window.requestAnimationFrame(updateAudioFromScroll);
    };

    const onVisibility = (): void => {
      if (document.hidden) stopPlayback(0.2);
      else if (enabled && !restoredPendingGestureRef.current) void startPlayback();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    onScroll();

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);

      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [applyMix, ctaTargetsRef, desktop, enabled, startPlayback, stopPlayback]);

  // Stop and close Web Audio cleanly when leaving desktop width or unmounting (route navigation).
  useEffect(() => {
    if (!desktop) stopPlayback(0.1);

    const activeSources = activeSourcesRef.current;
    const fadingSources = fadingSourcesRef.current;

    return () => {
      playbackGenRef.current += 1;
      playingRef.current = false;
      clearPendingTimers();
      stopSourcesImmediately(activeSources);
      activeSources.clear();
      stopSourcesImmediately(fadingSources);
      fadingSources.clear();

      const graph = graphRef.current;

      graphRef.current = null;

      if (graph !== null) {
        try {
          graph.lfo.stop();
        } catch {
          // Already stopped.
        }

        void graph.ctx.close().catch(() => undefined);
      }
    };
  }, [clearPendingTimers, desktop, stopPlayback, stopSourcesImmediately]);

  if (!desktop) return null;

  const actionTitle = enabled ? copy.mute : copy.enable;

  const handleToggle = (): void => {
    restoredPendingGestureRef.current = false;

    const next = !enabled;

    writeSoundPreference(browserStorage(), next);
    onEnabledChange(next);

    if (next) void startPlayback();
    else stopPlayback(0.25);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      data-slot="home-bgm-toggle"
      data-track={selectedTrack ?? undefined}
      data-audio-loaded={loaded ? 'true' : 'false'}
      aria-pressed={enabled}
      title={actionTitle}
      onClick={handleToggle}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5Z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a10 10 0 0 1 0 14" />
          </>
        ) : (
          <path d="m22 9-6 6m0-6 6 6" />
        )}
      </svg>
      <span>{copy.label}</span>
    </button>
  );
}
