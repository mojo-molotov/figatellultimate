'use client';

/**
 * An accessible, SEO-friendly accordion (`Accordion` and `AccordionItem`) built on Radix UI Accordion: every panel
 * stays mounted in the HTML (`forceMount`) so search engines and static site search index its text, while closed panels
 * smoothly fold via CSS `grid-template-rows: 0fr` and become `visibility: hidden` (out of the tab order and
 * accessibility tree).
 *
 *     <Accordion>
 *       <AccordionItem value="q1" trigger="Question?">
 *         Answer...
 *       </AccordionItem>
 *     </Accordion>
 *
 * Key design decisions:
 *     - Radix Accordion for keyboard navigation (arrow keys, Home/End), focus management and `aria-expanded` /
 *       `aria-controls` wiring.
 *     - `forceMount` on every content panel so crawlers and Pagefind index every answer even while collapsed.
 *     - Without scripts and on paper, where nothing opens a panel, the stylesheet shows every one: the text is in the
 *       page, and hiding it would leave the questions without their answers.
 *     - Smooth fold via an inner `[data-slot="accordion-fold"]` grid wrapper transitioning `grid-template-rows` from
 *       `0fr` to `1fr`, leaving Radix's content node free of height measurement hacks; `prefers-reduced-motion: reduce`
 *       removes the transition.
 *
 * Invariants, checked by `accordion.test.tsx`:
 *     - Closed panels remain in the DOM with `data-state="closed"` and open on trigger click or keyboard activation.
 *     - Without scripts and on paper, every panel shows (`examples/next/scripts/browse.ts`, in a browser).
 *     - Both `multiple` (default) and `single` collapsible modes work and pass axe accessibility checks.
 */
import { Accordion as RadixAccordion } from 'radix-ui';
import type { ReactNode } from 'react';

/** Shared props of `Accordion`. */
interface AccordionBaseProps {
  /** Optional `className` forwarded to the root element. */
  readonly className?: string | undefined;
  /** Optional `id` forwarded to the root element. */
  readonly id?: string | undefined;
  /** Optional accessible label for the accordion region. */
  readonly 'aria-label'?: string | undefined;
  /** Optional `aria-labelledby` reference. */
  readonly 'aria-labelledby'?: string | undefined;
  /** `<AccordionItem>` elements. */
  readonly children: ReactNode;
}

/** Multi-open accordion props (`type` omitted or `'multiple'`). */
export interface MultipleAccordionProps extends AccordionBaseProps {
  /** Allows several items to be open at the same time (default). */
  readonly type?: 'multiple' | undefined;
  /** Initially open item values. */
  readonly defaultValue?: string[] | undefined;
  /** Controlled open item values. */
  readonly value?: string[] | undefined;
  /** Called when the open items change. */
  readonly onValueChange?: ((value: string[]) => void) | undefined;
}

/** Single-open accordion props (`type="single"`). */
export interface SingleAccordionProps extends AccordionBaseProps {
  /** Only one item can be open at a time. */
  readonly type: 'single';
  /** Whether the open item can be closed again (default `true`). */
  readonly collapsible?: boolean | undefined;
  /** Initially open item value. */
  readonly defaultValue?: string | undefined;
  /** Controlled open item value. */
  readonly value?: string | undefined;
  /** Called when the open item changes. */
  readonly onValueChange?: ((value: string) => void) | undefined;
}

/** Props of `Accordion`. */
export type AccordionProps = MultipleAccordionProps | SingleAccordionProps;

/**
 * Root container of an accessible, SEO-friendly accordion.
 *
 * @param props - Single or multiple mode, optional controlled/default values, and `<AccordionItem>` children.
 * @returns The Radix Accordion root with `data-slot="accordion"`.
 *
 * @example
 * <Accordion>
 *   <AccordionItem value="license" trigger="Is it MIT licensed?">Yes.</AccordionItem>
 * </Accordion>
 */
export function Accordion(props: AccordionProps): ReactNode {
  if (props.type === 'single') {
    const {
      collapsible = true,
      defaultValue,
      value,
      onValueChange,
      className,
      id,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      children,
    } = props;

    return (
      <RadixAccordion.Root
        type="single"
        collapsible={collapsible}
        {...(defaultValue === undefined ? {} : { defaultValue })}
        {...(value === undefined ? {} : { value })}
        {...(onValueChange === undefined ? {} : { onValueChange })}
        data-slot="accordion"
        className={className}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
      >
        {children}
      </RadixAccordion.Root>
    );
  }

  const {
    defaultValue,
    value,
    onValueChange,
    className,
    id,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    children,
  } = props;

  return (
    <RadixAccordion.Root
      type="multiple"
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(value === undefined ? {} : { value })}
      {...(onValueChange === undefined ? {} : { onValueChange })}
      data-slot="accordion"
      className={className}
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      {children}
    </RadixAccordion.Root>
  );
}

/** Props of `AccordionItem`. */
export interface AccordionItemProps {
  /** Stable unique identifier for this item within its `<Accordion>`. */
  readonly value: string;
  /** Interactive trigger content (e.g. a question sentence or custom element). */
  readonly trigger: ReactNode;
  /** Collapsible body content; stays mounted in HTML (`forceMount`) for SEO and search indexing. */
  readonly children: ReactNode;
  /** Disables toggling this item when `true`. */
  readonly disabled?: boolean | undefined;
  /** Optional `className` forwarded to the item element. */
  readonly className?: string | undefined;
}

/**
 * One collapsible item inside `<Accordion>`: a heading with its trigger button and chevron, followed by a force-mounted
 * CSS-grid fold panel.
 *
 * @param props - Unique `value`, `trigger` content, collapsible `children`, and optional `disabled` / `className`.
 * @returns The accordion item (`data-slot="accordion-item"`).
 *
 * @example
 * <AccordionItem value="search" trigger="Does it include search?">Yes, powered by Pagefind.</AccordionItem>
 */
export function AccordionItem({ value, trigger, children, disabled, className }: AccordionItemProps): ReactNode {
  return (
    <RadixAccordion.Item
      value={value}
      {...(disabled === undefined ? {} : { disabled })}
      data-slot="accordion-item"
      className={className}
    >
      <RadixAccordion.Header data-slot="accordion-heading">
        <RadixAccordion.Trigger data-slot="accordion-trigger">
          {trigger}
          <svg aria-hidden="true" viewBox="0 0 16 16" data-slot="accordion-chevron">
            <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </RadixAccordion.Trigger>
      </RadixAccordion.Header>
      <RadixAccordion.Content forceMount data-slot="accordion-content">
        <div data-slot="accordion-fold">
          <div data-slot="accordion-inner">
            <div data-slot="accordion-body">{children}</div>
          </div>
        </div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  );
}
