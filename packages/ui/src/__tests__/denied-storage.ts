import { vi } from 'vitest';

/**
 * Refuses `localStorage` as a browser that blocks it does: reading the property itself throws, until the mocks are
 * restored. A spy on `Storage.prototype` would not do: happy-dom keeps the method it first called, so the spy blocks
 * nothing once a test has used the storage.
 */
export function denyStorage(): void {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('denied', 'SecurityError');
  });
}
