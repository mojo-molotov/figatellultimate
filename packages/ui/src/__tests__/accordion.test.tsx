// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { Accordion, AccordionItem } from '../accordion.js';

afterEach(cleanup);

describe('Accordion', () => {
  it('keeps collapsed panels mounted for SEO and toggles multiple items independently by default', async () => {
    const { container } = render(
      <Accordion>
        <AccordionItem value="free" trigger="Is it free?">
          <p>Yes, MIT licensed.</p>
        </AccordionItem>
        <AccordionItem value="search" trigger="Is search included?">
          <p>Yes, via Pagefind.</p>
        </AccordionItem>
      </Accordion>,
    );

    const firstTrigger = screen.getByRole('button', { name: 'Is it free?' });
    const secondTrigger = screen.getByRole('button', { name: 'Is search included?' });

    expect(firstTrigger.getAttribute('aria-expanded')).toBe('false');
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('false');
    // Force-mounted: answers stay present in HTML while collapsed.
    expect(screen.getByText('Yes, MIT licensed.')).toBeTruthy();
    expect(screen.getByText('Yes, via Pagefind.')).toBeTruthy();

    fireEvent.click(firstTrigger);
    fireEvent.click(secondTrigger);

    expect(firstTrigger.getAttribute('aria-expanded')).toBe('true');
    expect(secondTrigger.getAttribute('aria-expanded')).toBe('true');

    const contents = [...container.querySelectorAll('[data-slot="accordion-content"]')];

    expect(contents.map((el) => el.getAttribute('data-state'))).toEqual(['open', 'open']);

    const results = await axe.run(container);

    expect(results.violations).toEqual([]);
  });

  it('supports single collapsible mode', () => {
    render(
      <Accordion type="single" defaultValue="one">
        <AccordionItem value="one" trigger="First">
          <p>Body one</p>
        </AccordionItem>
        <AccordionItem value="two" trigger="Second">
          <p>Body two</p>
        </AccordionItem>
      </Accordion>,
    );

    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });

    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(second);

    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(second.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(second);

    expect(second.getAttribute('aria-expanded')).toBe('false');
  });
});
