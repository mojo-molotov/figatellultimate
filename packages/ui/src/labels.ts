/**
 * Conventional `ui.*` label builders for `@figatellultimate/ui` components: server-safe, zero default text, strictly
 * typed by exact message keys so missing translations fail at compile time and unused-key analysis tracks every key.
 */
import type { AppearanceLabels } from './appearance-picker.js';
import type { EntryCardLabels } from './entry-card.js';

/** Message keys consumed by `appearanceLabelsFrom`. */
export type AppearanceLabelKey =
  | 'ui.appearance.trigger'
  | 'ui.appearance.layouts'
  | 'ui.appearance.brightness'
  | 'ui.appearance.system'
  | 'ui.appearance.light'
  | 'ui.appearance.dark'
  | 'ui.appearance.colors'
  | 'ui.appearance.close';

/** Message keys consumed by `calloutLabelsFrom`. */
export type CalloutLabelKey =
  'ui.callout.note' | 'ui.callout.tip' | 'ui.callout.important' | 'ui.callout.warning' | 'ui.callout.caution';

/** Message keys consumed by `entryCardLabelsFrom`. */
export type EntryCardLabelKey = 'ui.card.tags' | 'ui.card.authors' | 'ui.card.more';

/** Default labels map for the five standard GitHub callout kinds. */
export type StandardCalloutLabels = Readonly<Record<'note' | 'tip' | 'important' | 'warning' | 'caution', string>>;

/**
 * Builds `AppearanceLabels` from a translator following the `ui.appearance.*` convention.
 *
 * @param t - Translator accepting the `ui.appearance.*` message keys.
 * @returns Complete `AppearanceLabels` ready for `<AppearancePicker>`.
 *
 * @example
 * const labels = appearanceLabelsFrom(t);
 */
export function appearanceLabelsFrom(t: (key: AppearanceLabelKey) => string): AppearanceLabels {
  return {
    trigger: t('ui.appearance.trigger'),
    layouts: t('ui.appearance.layouts'),
    brightness: t('ui.appearance.brightness'),
    system: t('ui.appearance.system'),
    light: t('ui.appearance.light'),
    dark: t('ui.appearance.dark'),
    colors: t('ui.appearance.colors'),
    close: t('ui.appearance.close'),
  };
}

/**
 * Builds the five standard callout kind labels from a translator following the `ui.callout.*` convention.
 *
 * @param t - Translator accepting the `ui.callout.*` message keys.
 * @returns Label map for `note`, `tip`, `important`, `warning` and `caution` ready for `<CalloutAside>`.
 *
 * @example
 * const labels = calloutLabelsFrom(t);
 */
export function calloutLabelsFrom(t: (key: CalloutLabelKey) => string): StandardCalloutLabels {
  return {
    note: t('ui.callout.note'),
    tip: t('ui.callout.tip'),
    important: t('ui.callout.important'),
    warning: t('ui.callout.warning'),
    caution: t('ui.callout.caution'),
  };
}

/**
 * Builds `EntryCardLabels` from a translator following the `ui.card.*` convention.
 *
 * @param t - Translator accepting the `ui.card.*` message keys.
 * @returns `EntryCardLabels` ready for `<EntryCard>`.
 *
 * @example
 * const labels = entryCardLabelsFrom(t);
 */
export function entryCardLabelsFrom(t: (key: EntryCardLabelKey) => string): EntryCardLabels {
  return {
    tags: t('ui.card.tags'),
    authors: t('ui.card.authors'),
    more: t('ui.card.more'),
  };
}
