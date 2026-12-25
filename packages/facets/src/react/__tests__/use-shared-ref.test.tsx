// @vitest-environment happy-dom
import { useSharedRef } from '@figatellultimate/dismiss/react';
import { cleanup, render } from '@testing-library/react';
import { createRef, type ReactNode, type Ref } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

afterEach(cleanup);

function Part({
  own,
  given,
  label,
}: {
  readonly own: Ref<HTMLElement>;
  readonly given?: Ref<HTMLElement>;
  readonly label: string;
}): ReactNode {
  return <b ref={useSharedRef(own, given)}>{label}</b>;
}

/** A ref function that remembers what it was given, with or without a cleanup of its own. */
function recorder(cleans: boolean): {
  readonly calls: string[];
  readonly ref: (element: HTMLElement | null) => (() => void) | undefined;
} {
  const calls: string[] = [];

  return {
    calls,
    ref: (element) => {
      calls.push(element === null ? 'null' : element.tagName);

      return cleans
        ? () => {
            calls.push('cleaned');
          }
        : undefined;
    },
  };
}

describe('useSharedRef', () => {
  it.each([
    ['a function', false, ['B', 'null']],
    ['a function returning its cleanup', true, ['B', 'cleaned']],
  ])('gives the element to both refs, and takes it back: beside %s', (_, cleans, expected) => {
    const own = createRef<HTMLElement>();
    const { calls, ref } = recorder(cleans);
    const { rerender, unmount } = render(<Part own={own} given={ref} label="one" />);

    expect(own.current?.textContent).toBe('one');
    // A render that changes neither ref calls no function again.
    rerender(<Part own={own} given={ref} label="two" />);
    expect(own.current?.textContent).toBe('two');
    expect(calls).toEqual(['B']);
    unmount();
    expect(own.current).toBeNull();
    expect(calls).toEqual(expected);
  });

  it('follows a caller’s ref that changes, and does without one', () => {
    const own = createRef<HTMLElement>();
    const first = createRef<HTMLElement>();
    const second = createRef<HTMLElement>();
    const { rerender } = render(<Part own={own} given={first} label="one" />);

    expect(first.current).toBe(own.current);
    rerender(<Part own={own} given={second} label="one" />);
    expect([first.current, second.current]).toEqual([null, own.current]);
    rerender(<Part own={own} label="one" />);
    expect(second.current).toBeNull();
    expect(own.current?.textContent).toBe('one');
  });
});
