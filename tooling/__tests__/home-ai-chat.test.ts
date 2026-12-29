/** The scene of the home page's pretend chat (`examples/next/components/content/home-ai-chat-state.ts`). */
import { describe, expect, it } from 'vitest';

import {
  CHAT_PROMPTS,
  EFFECT_WORDS,
  framesOf,
  partsOf,
} from '../../examples/next/components/content/home-ai-chat-state.ts';

describe('home page’s pretend chat', () => {
  it('types or erases one character at a time, then sends the whole prompt and answers line by line', () => {
    for (const prompt of CHAT_PROMPTS) {
      const frames = framesOf(prompt);
      const written = frames.filter(({ sent }) => !sent).map(({ typed }) => typed);

      for (const [index, typed] of written.slice(1).entries())
        expect(Math.abs(typed.length - (written[index]?.length ?? 0)), typed).toBeLessThanOrEqual(1);

      expect(written.at(-1)).toBe(prompt.text);
      expect(frames.filter(({ sent }) => sent).map(({ replied }) => replied)).toEqual(
        Array.from({ length: prompt.reply.length + 1 }, (_, index) => index),
      );

      if (prompt.draft !== undefined) expect(written).toContain(prompt.draft);
    }
  });

  it('keeps an uneven rhythm, with real pauses', () => {
    const waits = framesOf(CHAT_PROMPTS[0]).map(({ wait }) => wait);

    expect(new Set(waits).size).toBeGreaterThan(15);
    expect(Math.min(...waits)).toBeGreaterThanOrEqual(30);
    expect(waits.filter((wait) => wait > 700).length).toBeGreaterThanOrEqual(4);
  });

  it('thinks first, ends on words, and corrects what it finds before it goes on', () => {
    for (const { reply } of CHAT_PROMPTS) {
      expect(reply[0].kind).toBe('think');
      expect(reply.at(-1)?.kind).toBe('say');
      expect(new Set(reply.map(({ text }) => text)).size).toBe(reply.length);

      for (const [index, { kind }] of reply.entries())
        if (kind === 'error') expect(reply.slice(index).some((line) => line.kind === 'work')).toBe(true);
    }

    expect(CHAT_PROMPTS.filter(({ reply }) => reply.some(({ kind }) => kind === 'error')).length).toBeGreaterThan(2);
  });

  it('has a loud word in every prompt, and each of them in one', () => {
    const found = CHAT_PROMPTS.map(({ text }) => partsOf(text).filter(({ effect }) => effect !== null));

    expect(found.every((words) => words.length > 0)).toBe(true);
    expect(new Set(found.flat().map(({ text }) => text))).toEqual(new Set(Object.keys(EFFECT_WORDS)));
    expect(partsOf('MEGACOO')).toEqual([{ text: 'MEGACOO', effect: null }]);
  });
});
