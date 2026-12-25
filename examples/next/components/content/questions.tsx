'use client';

/**
 * Frequently asked questions as an accordion (`<Questions>` and `<Question>` in the MDX), each question asked by a
 * Corsicamon in its bubble, its answer unfolding under it. Built over `@figatellultimate/ui`'s `<Accordion>` and
 * `<AccordionItem>`.
 *
 * Which questions, in which order, and how they are answered is an editorial rule
 * (`docs-writing`, `references/home-copywriting.md`).
 */
import { Accordion, AccordionItem } from '@figatellultimate/ui';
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
 * @returns The accordion, every answer closed and kept in the HTML for search engines.
 *
 * @example
 * <Questions><Question who="figatellu" mood="surprised" question="Is it free?">Yes, under the MIT license.</Question></Questions>
 */
export function Questions({ children }: QuestionsProps): ReactNode {
  return <Accordion>{children}</Accordion>;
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
    <AccordionItem
      value={question}
      trigger={
        <CorsicamonAsks who={who} mood={mood} as="span" stretch>
          {question}
        </CorsicamonAsks>
      }
    >
      {children}
    </AccordionItem>
  );
}
