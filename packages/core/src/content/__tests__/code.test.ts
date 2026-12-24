import { describe, expect, it } from 'vitest';

import { withoutCode } from '../code.js';
import { followsLength } from './growth.js';

describe('withoutCode', () => {
  it.each([
    ['a block', '```ts\nHIDDEN\nHIDDEN\n```'],
    ['a tilde block', '~~~\nHIDDEN\n~~~'],
    ['a block closed by a longer fence', '```\nHIDDEN\n`````'],
    ['a block showing a shorter fence', '````md\n```ts\nHIDDEN\n```\nHIDDEN\n````'],
    ['a block showing the other fence', '~~~md\n```\nHIDDEN\n~~~'],
    ['a block showing a fence with a language', '```md\n```ts\nHIDDEN\n```'],
    ['an indented block', '      ```sh\n      HIDDEN\n      ```'],
    ['a block in a list', '1. ```sh\n   HIDDEN\n   ```'],
    ['a block in a quotation', '> ```sh\n> HIDDEN\n> ```'],
    ['a block showing a quoted fence', '```md\n> ```\n> HIDDEN\n> ```\nHIDDEN\n```'],
    ['a block showing a fence in a list', '```md\n- ```\n  HIDDEN\n```'],
    ['a block that ends with its quotation', '> ```sh\n> HIDDEN'],
    ['a block that ends with its item', '- ```sh\n  HIDDEN\n\n  HIDDEN'],
    ['a block that ends with the item above it', '10. Run:\n\n    ```sh\n    HIDDEN'],
    ['a block that ends with an item set by a tab', '-\t```sh\n\tHIDDEN'],
    ['a block after an item whose text is set further', '-   a\n  ```sh\nHIDDEN\n  ```'],
    ['a block in a list in a quotation', '> - ```sh\n>   HIDDEN'],
    ['a block in a quotation showing a deeper one', '> ```md\n> > ```\n> HIDDEN\n> ```'],
    ['a block with Windows line breaks', '```sh\r\nHIDDEN\r\n```\r'],
    ['a span', 'a `HIDDEN` b'],
    ['a span holding a backquote', 'a ``HIDDEN ` HIDDEN`` b'],
    ['a span over two lines', 'a `HIDDEN\nHIDDEN` b'],
    ['a span written as a fence, on one line', '```HIDDEN``` b'],
  ])('leaves nothing of %s, and keeps what follows on its line', (_, code) => {
    const text = `before\n\n${code}\n\nafter`;
    const prose = withoutCode(text);

    expect(prose).not.toContain('HIDDEN');
    expect(prose.split('\n')).toHaveLength(text.split('\n').length);
    expect(prose.split('\n').at(-1)).toBe('after');
    expect(prose.startsWith('before\n')).toBe(true);
  });

  it('runs an open block to the end, and leaves an open span as text', () => {
    expect(withoutCode('before\n```sh\nHIDDEN\n\nHIDDEN')).toBe('before\n\n\n\n');
    expect(withoutCode('a ` b\n\nc ` d')).toBe('a ` b\n\nc ` d');
    expect(withoutCode('a ```b`` c `HIDDEN` d')).toBe('a ```b`` c  d');
  });

  it.each([
    ['opens no span', 'a \\`b` c', 'a \\`b` c'],
    ['stays before the span that follows it', 'a \\``HIDDEN` b', 'a \\` b'],
    ['is an ordinary one after an escaped backslash', 'a \\\\`HIDDEN` b', 'a \\\\ b'],
    ['closes a span all the same, where a backslash is text', 'a `HIDDEN\\` b', 'a  b'],
  ])('knows that an escaped backquote %s', (_, text, prose) => {
    expect(withoutCode(text)).toBe(prose);
  });

  it.each(['## c ` d', '- c ` d', '2. c ` d', '> - c ` d'])('never takes “%s” into a span opened above it', (line) => {
    expect(withoutCode(`a \` b\n${line}`)).toBe(`a \` b\n${line}`);
  });

  // Each took seconds when its time grew with the square of the text or more.
  it.each([
    [
      'runs of backquotes left open',
      // Each run longer than the one before: as many as the length holds.
      (length: number) =>
        Array.from({ length: Math.floor(Math.sqrt(2 * length)) }, (_, index) => '`'.repeat(index + 1)).join(' x '),
    ],
    ['quotations in one another', (length: number) => `${'>'.repeat(length)} x`],
  ])('reads a text of %s in a time that follows its length', (_, textOf) => {
    const read = (text: string) => {
      expect(withoutCode(text)).toBe(text);
    };

    expect(followsLength(read, textOf)).toBe(true);
  });

  it('leaves a mark for each character of a span when asked, none of a block', () => {
    expect(withoutCode('## `api`\n```\nHIDDEN\n```', '.')).toBe('## .....\n\n\n');
  });
});
