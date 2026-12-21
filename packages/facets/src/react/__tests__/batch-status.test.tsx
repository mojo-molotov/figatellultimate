// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { BatchFailure, BatchStatus } from '../index.js';

afterEach(() => {
  cleanup();
});

describe('BatchStatus', () => {
  it.each([
    ['idle', true],
    ['loading', true],
    ['error', false],
  ] as const)('holds the observed ref, says it is %s, its spinner only while it may load', (status, spinner) => {
    const ref = createRef<HTMLDivElement>();

    render(<BatchStatus ref={ref} status={status} />);

    expect(ref.current?.dataset['slot']).toBe('section-list-status');
    expect(ref.current?.dataset['status']).toBe(status);
    expect(ref.current?.getAttribute('aria-hidden')).toBe('true');
    expect(ref.current?.querySelector('[data-slot="section-list-spinner"]') !== null).toBe(spinner);
  });

  it('keeps the load-more button mounted while loading with aria-busy and aria-disabled so focus is never lost @allure.label.tag:accessibility', async () => {
    const onMore = vi.fn();

    render(<BatchStatus status="loading" onMore={onMore} moreLabel="«Charger plus»" />);
    const button = screen.getByRole('button', { name: '«Charger plus»' });

    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(button);
    expect(onMore).not.toHaveBeenCalled();
  });
});

describe('BatchFailure', () => {
  it('is an alert with its message, its button retrying', async () => {
    const retry = vi.fn();

    render(<BatchFailure labels={{ unavailable: '«indisponible»', retry: '«réessayer»' }} onRetry={retry} />);
    await userEvent.click(screen.getByRole('button', { name: '«réessayer»' }));

    expect(screen.getByRole('alert').textContent).toContain('«indisponible»');
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
