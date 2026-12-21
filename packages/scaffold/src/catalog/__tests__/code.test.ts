import { runInNewContext } from 'node:vm';

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { printValue, type Printable } from '../code.js';

/** Evaluates printed code back into a value, as a module would, in a context of its own. */
const evaluate = (code: string): unknown => {
  const value: unknown = runInNewContext(`(${code})`);

  // Values from another context: copied through JSON so their prototypes are this context's.
  return JSON.parse(JSON.stringify(value));
};

const printables: fc.Arbitrary<Printable> = fc.letrec<{ value: Printable }>((tie) => ({
  value: fc.oneof(
    { depthSize: 'small' },
    fc.string(),
    fc.integer(),
    fc.boolean(),
    fc.array(tie('value'), { maxLength: 4 }),
    fc.dictionary(fc.string({ minLength: 1 }), tie('value'), { maxKeys: 4 }),
  ),
})).value;

describe('printValue', () => {
  it('writes small objects on one line and larger ones a member per line', () => {
    const value = {
      nav: { home: 'Accueil' },
      notFound: {
        title: 'Page introuvable',
        text: 'Cette page n’existe pas, ou plus : elle a peut-être été déplacée vers une autre adresse du site.',
      },
      'date-desc': 'Plus récents',
    };

    expect(printValue(value)).toBe(`{
  nav: { home: 'Accueil' },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette page n’existe pas, ou plus : elle a peut-être été déplacée vers une autre adresse du site.',
  },
  'date-desc': 'Plus récents',
}`);
  });

  it('prints code that evaluates back to the value, within 120 columns but for long strings', () => {
    fc.assert(
      fc.property(printables, (value) => {
        const code = printValue(value);
        const long = code.split('\n').filter((line) => line.length > 120);

        expect(evaluate(code)).toEqual(value);

        return long.every((line) => /'.{60,}'/.test(line));
      }),
      { examples: [[{ 'it’s': "l'apostrophe \\ droite" }], [[]], [{ windows: 'one line\r\nthe next' }]] },
    );
  });
});
