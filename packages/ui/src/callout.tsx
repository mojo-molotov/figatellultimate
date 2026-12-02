/**
 * A callout: a note, a tip, a warning set apart from the prose around it, folded or not. A server component, its fold
 * a native `<details>`: nothing ships to the browser.
 *
 *     not folded   <div role="note" data-slot="callout" data-kind="tip">     icon, title, then its content
 *     folded       <details data-slot="callout" data-kind="warning">          <summary> icon and title </summary>
 *
 * Key design decisions:
 *     - A note (`role="note"`), never an `<aside>` landmark: a page holding ten callouts would list ten landmarks.
 *     - Its kind is the content's (`rehypeCallouts` of `@figatellultimate/content-collections` reads it), never a
 *       closed list here: the app's labels name every kind it uses; GitHub's five have an icon.
 *     - No text of its own: its title is its own when the content gives one, else its kind's label.
 *     - Folded in a native `<details>` (`fold`): keyboard and screen readers know it, and it opens without
 *       JavaScript.
 *     - The icon decorative (`aria-hidden`): the title says what the callout is.
 *
 * Invariants (`callout.test.tsx`): a note titled by its own title or its kind's label, its content after it; folded,
 * a disclosure closed or open as told; GitHub's kinds with an icon hidden from assistive technologies, another kind
 * without; axe.
 */
import {
  ChatBubbleLeftEllipsisIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  LightBulbIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline';
import type { ComponentType, HTMLAttributes, ReactNode, SVGProps } from 'react';

/** GitHub's kinds and their icons (Heroicons). */
const ICONS: Readonly<Record<string, ComponentType<SVGProps<SVGSVGElement>>>> = {
  note: InformationCircleIcon,
  tip: LightBulbIcon,
  important: ChatBubbleLeftEllipsisIcon,
  warning: ExclamationTriangleIcon,
  caution: ShieldExclamationIcon,
};

/** A callout's props: its kind, its own title or its kind's label, its fold, and an element's attributes. */
export interface CalloutProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** E.g. `note`, `tip`, `important`, `warning`, `caution`. */
  readonly kind: string;
  /** Its own title, which the content gives; else its kind's label. */
  readonly title?: string | undefined;
  /** Folded: `closed` or `open` at first; never folded without one. */
  readonly fold?: 'open' | 'closed' | undefined;
  /** Each kind's title, in the reader's language, e.g. `{ note: 'Remarque', warning: 'Attention' }`. */
  readonly labels: Readonly<Partial<Record<string, string>>>;
}

/**
 * A callout, folded or not.
 *
 * @param props - Its kind, its own title, its fold, the kinds' labels, its content, and an element's attributes.
 * @returns A note (`role="note"`) titled by its own title or its kind's label; folded, a `<details>` closed or open
 *   as told, its title the `<summary>`.
 *
 * @example
 * <Callout kind="warning" fold="closed" labels={{ warning: 'Attention' }}>Sauvegardez d’abord.</Callout>
 */
export function Callout({ kind, title, fold, labels, children, ...props }: CalloutProps): ReactNode {
  const Icon = Object.hasOwn(ICONS, kind) ? ICONS[kind] : undefined;
  const label = Object.hasOwn(labels, kind) ? labels[kind] : undefined;
  const heading = (
    <>
      {Icon === undefined ? null : <Icon data-slot="callout-icon" aria-hidden="true" />}
      <span>{title ?? label ?? kind}</span>
    </>
  );
  const content = <div data-slot="callout-content">{children}</div>;

  if (fold === undefined)
    return (
      <div role="note" data-slot="callout" data-kind={kind} {...props}>
        <p data-slot="callout-title">{heading}</p>
        {content}
      </div>
    );

  return (
    <details data-slot="callout" data-kind={kind} open={fold === 'open'} {...props}>
      <summary data-slot="callout-title">{heading}</summary>
      {content}
    </details>
  );
}

/** Props of `CalloutAside`: an `<aside>` optionally annotated by `rehypeCallouts`. */
export type CalloutAsideProps = HTMLAttributes<HTMLElement> & {
  readonly 'data-callout'?: string | undefined;
  readonly 'data-callout-fold'?: string | undefined;
  readonly 'data-callout-title'?: string | undefined;
  readonly labels: Readonly<Partial<Record<string, string>>>;
};

/**
 * MDX `<aside>` adapter for `rehypeCallouts`: renders `<Callout>` when `data-callout` is present (preserving optional
 * `data-callout-fold` and `data-callout-title`), and falls back to a plain `<aside>` otherwise.
 *
 * @param props - `<aside>` attributes, optional `data-callout*` attributes, and localized kind labels.
 * @returns A `<Callout>` or plain `<aside>`.
 *
 * @example
 * <CalloutAside data-callout="note" labels={{ note: 'Note' }}>Text</CalloutAside>
 */
export function CalloutAside({
  'data-callout': kind,
  'data-callout-fold': fold,
  'data-callout-title': title,
  labels,
  ...props
}: CalloutAsideProps): ReactNode {
  if (kind === undefined) return <aside {...props} />;

  return (
    <Callout
      kind={kind}
      fold={fold === 'open' || fold === 'closed' ? fold : undefined}
      title={title}
      labels={labels}
      {...props}
    />
  );
}
