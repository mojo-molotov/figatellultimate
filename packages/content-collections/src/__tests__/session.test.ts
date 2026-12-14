import { describe, expect, it } from 'vitest';

import { channel, exclusive } from '../session.js';

describe('exclusive', () => {
  it('keeps nothing of a build once it ended, its documents or its error', async () => {
    await expect(exclusive(() => Promise.resolve(['every document']))).resolves.toEqual(['every document']);
    await expect(channel().queue).resolves.toBeUndefined();

    await expect(exclusive(() => Promise.reject(new Error('broken')))).rejects.toThrow('broken');
    await expect(channel().queue).resolves.toBeUndefined();
  });
});
