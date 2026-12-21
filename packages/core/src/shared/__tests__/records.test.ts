import { describe, expect, expectTypeOf, it } from 'vitest';

import { recordFrom } from '../records.js';

describe('recordFrom', () => {
  it('gives one value per key, in the keys’ order, frozen and typed by its keys', () => {
    const record = recordFrom(['fr', 'en'], (code) => code.toUpperCase());

    expect(record).toEqual({ fr: 'FR', en: 'EN' });
    expect(Object.keys(record)).toEqual(['fr', 'en']);
    expect(Object.isFrozen(record)).toBe(true);
    expectTypeOf(record).toEqualTypeOf<Readonly<Record<'fr' | 'en', string>>>();
  });

  it('keeps `__proto__` as an own key, leaving prototypes untouched @allure.label.severity:critical @allure.label.tag:security', () => {
    const record = recordFrom(['__proto__', 'fr'], (key) => ({ polluted: key }));

    expect(Object.keys(record)).toEqual(['__proto__', 'fr']);
    expect(Object.getOwnPropertyDescriptor(record, '__proto__')?.value).toEqual({ polluted: '__proto__' });
    expect(Object.getPrototypeOf(record)).toBe(Object.prototype);
    expect(Object.prototype).not.toHaveProperty('polluted');
  });
});
