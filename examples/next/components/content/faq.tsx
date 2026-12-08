'use client';

/**
 * Frequently asked questions as an accordion (`<Faq>` and `<FaqItem>` in the MDX), each question asked by a Corsicamon
 * in its bubble, its answer unfolding under it.
 *
 *     <Faq>                      Radix's Accordion, several answers open at once
 *       <FaqItem who mood question>
 *         answer                 ──>  ▸ [face] ◁ question   (the trigger, in a heading)
 *       </FaqItem>                      answer             (hidden until opened, aligned with the trigger)
 *     </Faq>
 *
 * Key design decisions:
 *     - Radix's Accordion, for its keyboard, focus and ARIA behaviors (a heading per question, `aria-expanded`), as the
 *       repository's other disclosures use Radix.
 *     - Every answer is in the HTML, hidden while closed (`forceMount`): search engines and the site's search read it,
 *       and opening it fetches nothing.
 *     - The question is an attribute and the answer the children: the answer may hold paragraphs and links, the
 *       question is one sentence that a button can hold.
 *     - The face and bubble are `CorsicamonAsks` (`corsicamon.tsx`), so a question looks the same in a FAQ and in a
 *       page; the answer starts at the text's edge, as the trigger does.
 *
 * Which questions, in which order, and how they are answered is an editorial rule: the home-copywriting skill.
 */
import { Accordion } from 'radix-ui';
import type { ReactNode } from 'react';

import { CorsicamonAsks, type CorsicamonName } from './corsicamon';

/** What a `<Faq>` receives. */
export interface FaqProps {
  /** Its `<FaqItem>`s, in the order a reader's questions come. */
  readonly children: ReactNode;
}

/**
 * A list of frequently asked questions, each opening on its answer.
 *
 * @param props - The questions.
 * @returns The accordion, `data-slot="faq"`, every answer closed.
 *
 * @example
 * <Faq><FaqItem who="figatellu" mood="surprised" question="Is it free?">Yes, under the MIT license.</FaqItem></Faq>
 */
export function Faq({ children }: FaqProps): ReactNode {
  return (
    <Accordion.Root type="multiple" data-slot="faq" className="my-6 border-t border-border">
      {children}
    </Accordion.Root>
  );
}

/** What a `<FaqItem>` receives. */
export interface FaqItemProps {
  /** The Corsicamon asking, by its role (the docs-writing skill's `references/mascots.md`). */
  readonly who: CorsicamonName;
  /** Its mini sprite's mood. */
  readonly mood: string;
  /** The reader's question, one sentence ending with "?". */
  readonly question: string;
  /** The answer, opening on « Oui », « Non » or their nuances. */
  readonly children: ReactNode;
}

/**
 * One question of a `<Faq>`, asked by a Corsicamon, its answer under it.
 *
 * @param props - Who asks, its mood, the question and the answer.
 * @returns The accordion item: a heading holding the trigger, then the answer.
 *
 * @example
 * <FaqItem who="pietra" mood="thinking" question="Will visitors be able to search the site?">Yes.</FaqItem>
 */
export function FaqItem({ who, mood, question, children }: FaqItemProps): ReactNode {
  return (
    <Accordion.Item value={question} data-slot="faq-item" className="border-b border-border">
      <Accordion.Header data-slot="faq-heading" className="m-0 text-base font-normal">
        <Accordion.Trigger
          data-slot="faq-question"
          className="group flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-0 py-3 text-start font-[inherit] text-[length:inherit] text-fg"
        >
          <CorsicamonAsks who={who} mood={mood} as="span">
            {question}
          </CorsicamonAsks>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          >
            <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content
        forceMount
        data-slot="faq-answer"
        className="pt-1 pb-4 data-[state=closed]:hidden [&>p:first-child]:mt-0"
      >
        {children}
      </Accordion.Content>
    </Accordion.Item>
  );
}
