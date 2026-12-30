// What does not fit a phone: the page's sideways scroll, what leaves the screen, targets under 24 pixels, a navbar on
// two lines, uneven margins. Evaluated in the page by `PhonePage.verify_phone_layout`.
() => {
  const width = document.documentElement.clientWidth;
  const issues = [];

  // Inside a box scrolling or clipping sideways (a code block, a table): its own business.
  const contained = (element) => {
    for (let parent = element.parentElement; parent !== null && parent !== document.body; parent = parent.parentElement)
      if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(parent).overflowX)) return true;

    return false;
  };

  if (document.documentElement.scrollWidth > width + 1) issues.push('scrolls sideways');

  for (const element of document.querySelectorAll('body *')) {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);

    if (box.width === 0 || style.visibility === 'hidden' || style.position === 'fixed') continue;

    if (
      (box.right > width + 1 || box.left < -1) &&
      !contained(element) &&
      element.closest('[aria-hidden="true"]') === null
    )
      issues.push(`${element.closest('[data-slot]')?.getAttribute('data-slot') ?? element.tagName} out of the screen`);
  }

  for (const target of document.querySelectorAll('a[href], button, summary, input, select')) {
    const box = target.getBoundingClientRect();
    const style = getComputedStyle(target);

    if (box.width === 0 || style.clipPath === 'inset(50%)' || target.closest('[aria-hidden="true"], [inert]') !== null)
      continue;

    if (target.tagName === 'A' && style.display === 'inline' && target.closest('p, li, td, blockquote') !== null)
      continue;

    if (box.width < 24 || box.height < 24)
      issues.push(
        `${target.getAttribute('data-slot') ?? target.closest('[data-slot]')?.getAttribute('data-slot') ?? target.tagName} ${String(Math.round(box.width))}×${String(Math.round(box.height))}`,
      );
  }

  // The navbar on one line: its toggle and every extra on one axis, never a second row.
  // A wide enough bar shows its links instead of its toggle: the controls it shows, on one row.
  const row = ['navbar-toggle', 'search-dialog-trigger', 'locale-switcher', 'appearance-trigger'].flatMap((slot) => {
    const box = document.querySelector(`header [data-slot="${slot}"]`)?.getBoundingClientRect();

    return box === undefined || box.width === 0 ? [] : [box.top + box.height / 2];
  });

  if (row.length < 3) issues.push(`the navbar's controls missing (${String(row.length)})`);

  if (row.some((center) => Number.isNaN(center) || Math.abs(center - (row[0] ?? 0)) > 2))
    issues.push(`the navbar on more than one line (${row.map(Math.round).join(', ')})`);

  const handle = document.querySelector('[data-slot="toc-toggle"]')?.getBoundingClientRect();
  const navbar = document.querySelector('header > [data-slot="navbar"]')?.getBoundingClientRect();

  if (handle !== undefined && navbar !== undefined && handle.top < navbar.bottom - 0.5)
    issues.push('the handle over the navbar');

  // The handle lies over the page, the breadcrumb's and the article's margins the same on both sides.
  if (handle !== undefined)
    for (const selector of ['header > [data-slot="breadcrumb"]', '[data-layout="article"] > main']) {
      const element = document.querySelector(selector);

      if (element === null) continue;

      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const start = box.left + Number.parseFloat(style.paddingLeft);
      const end = width - (box.right - Number.parseFloat(style.paddingRight));

      if (Math.abs(start - end) > 1)
        issues.push(`${selector}'s margins uneven (${String(Math.round(start))}, ${String(Math.round(end))})`);
    }

  return [...new Set(issues)];
};
