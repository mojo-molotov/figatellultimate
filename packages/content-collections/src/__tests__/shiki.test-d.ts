import { describe, expectTypeOf, it } from 'vitest';

import type { MdxHighlightLanguages } from '@figatellultimate/core';

import { shikiLanguages } from '../shiki.js';

describe('shikiLanguages', () => {
  it('gives a list the configuration accepts', () => {
    expectTypeOf(shikiLanguages('ts', 'tsx', 'sh')).toExtend<MdxHighlightLanguages>();
  });

  it('refuses a language listed twice', () => {
    // @ts-expect-error -- `ts` is listed twice.
    shikiLanguages('ts', 'sh', 'ts');
  });

  it('refuses a language Shiki does not know', () => {
    // @ts-expect-error -- `typoscript` is not a language of Shiki.
    shikiLanguages('ts', 'typoscript');
  });

  it('refuses a misspelled mode', () => {
    expectTypeOf<'auto-optimized'>().toExtend<MdxHighlightLanguages>();
    expectTypeOf<'auto-optimised'>().not.toExtend<MdxHighlightLanguages>();
  });
});
