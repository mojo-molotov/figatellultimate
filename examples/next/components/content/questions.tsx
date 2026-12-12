'use client';

/**
 * Frequently asked questions as an accordion (`<Questions>` and `<Question>` in the MDX), each question asked by a Corsicamon
 * in its bubble, its answer unfolding under it.
 *
 *     <Questions>                      Radix's Accordion, several answers open at once
 *       <Question who mood question>
 *         answer                 ──>  ▸ [face] ◁ question   (the trigger, in a heading)
 *       </Question>                      answer             (folded until opened, aligned with the trigger)
 *     </Questions>
 *
 * Key design decisions:
 *     - Radix's Accordion, for its keyboard, focus and ARIA behaviors (a heading per question, `aria-expanded`), as the
 *       repository's other disclosures use Radix.
 *     - Every answer is in the HTML, hidden while closed (`forceMount`): search engines and the site's search read it,
 *       and opening it fetches nothing.
 *     - An answer unfolds and folds back, its grid row going from `0fr` to `1fr`: any answer's height is animated
 *       without measuring it, both ways, which Radix's measured height cannot do for content kept mounted. The fold is
 *       an element inside Radix's content, which sets its own content's transitions to none while it measures it.
 *       Closed, it is also `invisible`, out of the accessibility tree and the tab order, switched at the end of the
 *       fold. A reader asking for less motion gets the answer at once.
 *     - Tapped on a phone, the question shows no highlight of its own: iOS would otherwise flash the whole button, face
 *       included (the face itself is kept from flashing by `corsicamon.tsx`).
 *     - The question is an attribute and the answer the children: the answer may hold paragraphs and links, the
 *       question is one sentence that a button can hold.
 *     - A rule under each question, none above the first: the section's heading, ruled under it, already opens the
 *       list, and a second rule right under it would double the line.
 *     - The face and bubble are `CorsicamonAsks` (`corsicamon.tsx`), so a question looks the same in a question list and in a
 *       page; the answer starts at the text's edge, as the trigger does.
 *
 * Which questions, in which order, and how they are answered is an editorial rule: the home-copywriting skill.
 */
import { Accordion } from 'radix-ui';
import type { ReactNode } from 'react';

import { CorsicamonAsks, type CorsicamonName } from './corsicamon';

/** What a `<Questions>` receives. */
export interface QuestionsProps {
  /** Its `<Question>`s, in the order a reader's questions come. */
  readonly children: ReactNode;
}

/**
 * A list of frequently asked questions, each opening on its answer.
 *
 * @param props - The questions.
 * @returns The accordion, `data-slot="questions"`, every answer closed.
 *
 * @example
 * <Questions><Question who="figatellu" mood="surprised" question="Is it free?">Yes, under the MIT license.</Question></Questions>
 */
export function Questions({ children }: QuestionsProps): ReactNode {
  return (
    <Accordion.Root type="multiple" data-slot="questions" className="my-6">
      {children}
    </Accordion.Root>
  );
}

/** What a `<Question>` receives. */
export interface QuestionProps {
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
 * One question of a `<Questions>`, asked by a Corsicamon, its answer under it.
 *
 * @param props - Who asks, its mood, the question and the answer.
 * @returns The accordion item: a heading holding the trigger, then the answer.
 *
 * @example
 * <Question who="pietra" mood="thinking" question="Will visitors be able to search the site?">Yes.</Question>
 */
export function Question({ who, mood, question, children }: QuestionProps): ReactNode {
  return (
    <Accordion.Item value={question} data-slot="question-item" className="border-b border-border">
      <Accordion.Header data-slot="question-heading" className="m-0 text-base font-normal">
        <Accordion.Trigger
          data-slot="question-trigger"
          className="group flex w-full cursor-pointer items-center [-webkit-tap-highlight-color:transparent] justify-between gap-4 border-0 bg-transparent px-0 py-3 text-start font-[inherit] text-[length:inherit] text-fg"
        >
          <CorsicamonAsks who={who} mood={mood} as="span" stretch>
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
      <Accordion.Content forceMount data-slot="question-answer" className="group/answer">
        <div
          data-slot="question-fold"
          className="grid grid-rows-[1fr] transition-[grid-template-rows,visibility] duration-300 ease-in-out group-data-[state=closed]/answer:invisible group-data-[state=closed]/answer:grid-rows-[0fr] motion-reduce:transition-none"
        >
          <div className="min-h-0 overflow-hidden">
            <div className="pt-1 pb-4 [&>p:first-child]:mt-0">{children}</div>
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
}
