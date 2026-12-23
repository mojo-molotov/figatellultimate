import { describe, expect, it } from 'vitest';

import { defineLocales, InvalidLocalesError, isLocaleCode } from '../locales.js';

describe('defineLocales', () => {
  it('returns a frozen declaration with the implicit notation by default @allure.label.tag:i18n', () => {
    const locales = defineLocales({ list: ['fr', 'en'], default: 'fr' });

    expect(locales).toMatchObject({ list: ['fr', 'en'], default: 'fr', notation: 'implicit' });
    expect(Object.isFrozen(locales)).toBe(true);
    expect(Object.isFrozen(locales.list)).toBe(true);
  });

  it('is lenient about translations by default, and strict when asked @allure.label.tag:i18n', () => {
    expect(defineLocales({ list: ['en'], default: 'en' }).strict).toBe(false);
    expect(defineLocales({ list: ['en'], default: 'en', strict: true }).strict).toBe(true);
  });

  it('keeps the explicit notation when asked @allure.label.tag:i18n', () => {
    expect(defineLocales({ list: ['en'], default: 'en', notation: 'explicit' }).notation).toBe('explicit');
  });

  it.each<[string, unknown]>([
    ['an empty list', { list: [], default: 'fr' }],
    ['duplicate locales', { list: ['fr', 'fr'], default: 'fr' }],
    ['a default outside the list', { list: ['fr', 'en'], default: 'de' }],
    ['an uppercase code', { list: ['FR'], default: 'FR' }],
    ['a non-code name', { list: ['english'], default: 'english' }],
    ['a non-boolean strict', { list: ['fr'], default: 'fr', strict: 'yes' }],
    ['an unknown notation', { list: ['fr'], default: 'fr', notation: 'explcit' }],
  ])('throws InvalidLocalesError on %s @allure.label.tag:i18n', (_, input) => {
    expect(() =>
      // @ts-expect-error -- an untyped (JS or JSON) caller: validated at runtime.
      defineLocales(input),
    ).toThrow(InvalidLocalesError);
  });

  it('accepts region subtags @allure.label.tag:i18n', () => {
    expect(defineLocales({ list: ['fr', 'pt-br'], default: 'pt-br' }).default).toBe('pt-br');
  });
});

describe('locale metadata', () => {
  it('declares labels and directions in the same place as the codes, in declaration order @allure.label.tag:i18n', () => {
    const locales = defineLocales({
      list: { fr: { label: 'Français' }, en: { label: 'English' }, ar: { label: 'العربية' } },
      default: 'fr',
    });

    expect(locales.list).toEqual(['fr', 'en', 'ar']);
    expect(locales.info).toEqual({
      fr: { label: 'Français', dir: 'ltr' },
      en: { label: 'English', dir: 'ltr' },
      ar: { label: 'العربية', dir: 'rtl' },
    });
    expect(Object.isFrozen(locales.info)).toBe(true);
    expect(Object.isFrozen(locales.info.fr)).toBe(true);
  });

  it('infers right-to-left from the language or the script, and lets the declaration override it @allure.label.tag:i18n', () => {
    const locales = defineLocales({
      list: { he: {}, 'fa-ir': {}, nqo: {}, 'az-arab': {}, 'az-latn': {}, pa: {}, 'pa-pk': {}, ug: { dir: 'ltr' } },
      default: 'he',
    });

    const dirs = Object.fromEntries(locales.list.map((code) => [code, locales.info[code].dir]));

    expect(dirs).toEqual({
      he: 'rtl',
      'fa-ir': 'rtl',
      nqo: 'rtl',
      'az-arab': 'rtl',
      'az-latn': 'ltr',
      pa: 'ltr',
      'pa-pk': 'rtl',
      ug: 'ltr',
    });
  });

  it("defaults the label to the locale's own name, also with the array form @allure.label.tag:i18n", () => {
    const locales = defineLocales({ list: ['fr', 'en'], default: 'fr' });

    expect(locales.info.fr.label).toBe('français');
    expect(locales.info.en.label).toBe('English');
  });

  it.each<[string, unknown]>([
    ['an empty label', { list: { fr: { label: ' ' } }, default: 'fr' }],
    ['an unknown direction', { list: { fr: { dir: 'up' } }, default: 'fr' }],
    ['an empty record', { list: {}, default: 'fr' }],
  ])('throws InvalidLocalesError on %s @allure.label.tag:i18n', (_, input) => {
    expect(() =>
      // @ts-expect-error -- an untyped (JS or JSON) caller: validated at runtime.
      defineLocales(input),
    ).toThrow(InvalidLocalesError);
  });
});

describe('isLocaleCode', () => {
  it.each([
    ['fr', true],
    ['pt-br', true],
    ['zh-hant', true],
    ['FR', false],
    ['f', false],
    ['fr_FR', false],
    ['', false],
  ])('answers %j: %s, the rule defineLocales applies @allure.label.tag:i18n', (code, expected) => {
    expect(isLocaleCode(code)).toBe(expected);
  });
});
