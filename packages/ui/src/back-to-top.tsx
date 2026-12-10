'use client';

/**
 * A button for returning to the top of the document. The floating variant uses a fixed frame so it can hide when
 * the footer covers its resting position.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Leave the first part of the page clear of the floating button. */
const SHOW_AFTER = 320;

/** Props of the page scroll button. */
export interface BackToTopProps {
  /** Accessible name in the page's language. */
  readonly label: string;
  /** Show a text button in the normal page flow or use the floating icon (the default). */
  readonly variant?: 'floating' | 'inline' | undefined;
  /** Show the inline button when the page can scroll at least 320 pixels (default), or follow an ancestor Reveal. */
  readonly inlineVisibility?: 'scrollable' | 'reveal' | undefined;
  /** ID of the element that clips or covers the floating button as the page ends. */
  readonly footerId?: string | undefined;
  /** ID of the element that receives focus on return to the top. Defaults to `content`. */
  readonly targetId?: string | undefined;
  /** Additional classes on the button. */
  readonly className?: string | undefined;
}

/** The maximum vertical scroll offset available in the document. */
function maxScrollY(): number {
  const root = document.documentElement;

  return (document.scrollingElement ?? root).scrollHeight - root.clientHeight;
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
 * Returns the reader to the top and moves focus to the content.
 *
 * @param props - The localized label, variant, short-page visibility, optional element IDs, and button classes.
 * @returns An inline text button or a floating icon that appears after 320 pixels of scrolling.
 * @example
 * <BackToTop label="Back to top" footerId="footer" />
 */
export function BackToTop({
  label,
  variant = 'floating',
  inlineVisibility = 'scrollable',
  footerId,
  targetId = 'content',
  className,
}: BackToTopProps): ReactNode {
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = frame.current;

    if (element === null && inlineVisibility === 'reveal') return undefined;

    const update = (): void => {
      if (element === null) {
        setVisible(maxScrollY() >= SHOW_AFTER);

        return;
      }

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

      // Safari's elastic scroll can report a position beyond the document's bottom.
      setVisible(maxScrollY() - scrollY > 1);
    };

    update();

    if (element !== null) window.addEventListener('scroll', update, { passive: true });

    window.addEventListener('resize', update);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);

    observer?.observe(document.body);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [footerId, inlineVisibility, variant]);

  const activate = (): void => {
    scrollToTop(targetId);
  };

  if (variant === 'inline') {
    if (inlineVisibility === 'scrollable' && !visible) return null;

    return (
      <button
        type="button"
        data-slot="back-to-top-inline"
        data-visibility={inlineVisibility}
        className={className}
        onClick={activate}
      >
        {label}
      </button>
    );
  }

  return (
    <div ref={frame} data-slot="back-to-top-frame">
      <button
        type="button"
        data-slot="back-to-top"
        data-visible={visible ? '' : undefined}
        className={className}
        disabled={!visible}
        aria-label={label}
        onClick={activate}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}
