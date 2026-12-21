/**
 * The breaking changes to the packages' styling API (`../styling-breaks.ts`): a name taken away needs the bump a
 * break does in a released package, and nothing else does.
 */
import { describe, expect, it } from 'vitest';

import { changesetBumps, readBaseSurface, requiredBump, stylingBreaks } from '../styling-breaks.ts';

const BEFORE = {
  slots: { card: ['@scope/ui'], archive: ['@scope/kit', '@scope/ui'] },
  tokens: { '--fig-ink': ['@scope/ui'] },
};

describe('the breaking changes to the styling API', () => {
  it.each([
    ['0.0.0', undefined],
    ['0.3.1', 'minor'],
    ['1.0.0', 'major'],
    ['2.4.0', 'major'],
  ] as const)('asks a package at %s for the bump %s on a break', (version, bump) => {
    expect(requiredBump(version)).toBe(bump);
  });

  it.each([
    ['a name added', { ...BEFORE, slots: { ...BEFORE.slots, more: ['@scope/ui'] } }, '1.0.0', [], false],
    [
      'a slot gone, the package never released',
      { ...BEFORE, slots: { archive: BEFORE.slots.archive } },
      '0.0.0',
      [],
      false,
    ],
    ['a slot gone, no changeset', { ...BEFORE, slots: { archive: BEFORE.slots.archive } }, '0.2.0', [], true],
    [
      'a slot gone, bumped minor before 1.0.0',
      { ...BEFORE, slots: { archive: BEFORE.slots.archive } },
      '0.2.0',
      ['minor'],
      false,
    ],
    ['a token gone, bumped minor from 1.0.0', { ...BEFORE, tokens: {} }, '1.2.0', ['patch', 'minor'], true],
    ['a token gone, bumped major from 1.0.0', { ...BEFORE, tokens: {} }, '1.2.0', ['major'], false],
    [
      'a package no longer setting a slot another one sets',
      { ...BEFORE, slots: { card: ['@scope/ui'], archive: ['@scope/ui'] } },
      '1.0.0',
      [],
      false,
    ],
  ] as const)('with %s, requires a changeset as semver asks', (_, after, version, bumps, broken) => {
    const found = stylingBreaks({
      before: BEFORE,
      after,
      versions: { '@scope/ui': version, '@scope/kit': version },
      bumps: { '@scope/ui': bumps },
    });

    expect(found.length > 0).toBe(broken);
  });

  it('names what a package takes away and the bump it needs', () => {
    expect(
      stylingBreaks({
        before: BEFORE,
        after: { slots: { archive: BEFORE.slots.archive }, tokens: {} },
        versions: { '@scope/ui': '1.4.0' },
        bumps: {},
      }),
    ).toEqual([
      '@scope/ui (1.4.0) takes the slot `card`, the token `--fig-ink` away from its styling API, which an app or a ' +
        'theme may target: a breaking change. Add a changeset bumping it major (pnpm changeset), or keep the name.',
    ]);
  });

  it("reads each package's bump from a changeset's front matter, in every quoting, and nothing from its body", () => {
    expect(
      changesetBumps([
        '---\n"@scope/ui": minor\n\'@scope/kit\': major\n@scope/site: patch\n---\n\n"@scope/body": major\n',
        '---\r\n"@scope/ui": patch\r\n---\r\n',
      ]),
    ).toEqual({ '@scope/ui': ['minor', 'patch'], '@scope/kit': ['major'], '@scope/site': ['patch'] });
  });

  it('returns undefined when the surface file is absent from a valid commit and throws on an invalid ref', () => {
    expect(readBaseSurface('HEAD', 'tooling/does-not-exist-surface.json')).toBeUndefined();
    expect(() => readBaseSurface('refs/heads/does-not-exist-ref')).toThrow();
  });
});
