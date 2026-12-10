'use client';

/**
 * A floating return button for the document scroll. Apps identify the focus target and the footer's clipping element
 * by ID so the button can work with server-rendered layouts. The fixed frame lets the button hide as soon as the
 * footer covers its resting position.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Leave the first part of the page clear of the floating button. */
const SHOW_AFTER = 320;

/** Props of the floating page scroll button. */
export interface BackToTopProps {
  /** Accessible name in the page's language. */
  readonly label: string;
  /** ID of the element that clips or covers the button as the page ends. */
  readonly footerId?: string | undefined;
  /** ID of the element that receives focus on return to the top. Defaults to `content`. */
  readonly targetId?: string | undefined;
  /** Additional classes on the button. */
  readonly className?: string | undefined;
}

/** Returns to the beginning of the current page and moves focus to the designated target. */
function scrollToTop(targetId: string): void {
  const start = document.getElementById(targetId);

  if (start !== null) {
    if (!start.hasAttribute('tabindex')) start.tabIndex = -1;

    start.focus({ preventScroll: true });
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
}

/**
 * Returns the reader to the top once they have scrolled 320 pixels.
 *
 * @param props - The localized label, optional footer and focus target IDs, and button classes.
 * @returns A fixed button that slides out when the footer reaches it or at the bottom of the document.
 * @example
 * <BackToTop label="Back to top" footerId="footer" />
 */
export function BackToTop({ label, footerId, targetId = 'content', className }: BackToTopProps): ReactNode {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = frame.current;

    if (element === null) return undefined;

    const update = (): void => {
      const { scrollY } = window;

      if (scrollY < SHOW_AFTER) {
        setVisible(false);

        return;
      }

      const footer = footerId === undefined ? undefined : document.getElementById(footerId)?.getBoundingClientRect();
      const control = element.getBoundingClientRect();

      if (footer !== undefined && footer.top < control.bottom && footer.bottom > control.top) {
        setVisible(false);

        return;
      }

      const root = document.documentElement;
      const bottom = (document.scrollingElement ?? root).scrollHeight - root.clientHeight;

      // Safari's elastic scroll can report a position beyond the document's bottom.
      setVisible(bottom - scrollY > 1);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);

    observer?.observe(document.body);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [footerId]);

  return (
    <div ref={frame} data-slot="back-to-top-frame">
      <button
        type="button"
        data-slot="back-to-top"
        data-visible={visible ? '' : undefined}
        className={className}
        disabled={!visible}
        aria-label={label}
        onClick={() => {
          scrollToTop(targetId);
        }}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}
