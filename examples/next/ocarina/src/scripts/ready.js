// The page is ready to be measured: its look applied, its fonts drawn, its navbar's controls in place, and its layout
// still (the navbar measures itself, the table of contents arrives after the article). A wait for a silent network
// costs half a second a page and says none of this. Evaluated in the page by `SitePage.verify`.
async ([layout, palette, steadyFrames]) => {
  const root = document.documentElement;
  const { siteTheme = 'maquis', sitePalette = siteTheme, siteThemeSwitch, sitePaletteSwitch } = root.dataset;
  const slots = ['navbar-toggle', 'search-dialog-trigger', 'locale-switcher', 'appearance-trigger'];
  const shown = slots.filter(
    (slot) => (document.querySelector(`header [data-slot="${slot}"]`)?.getBoundingClientRect().width ?? 0) > 0,
  );
  if (
    siteTheme !== layout ||
    sitePalette !== palette ||
    siteThemeSwitch !== undefined ||
    sitePaletteSwitch !== undefined ||
    shown.length < 3
  )
    return false;
  await document.fonts.ready;
  const measured = ['header', 'header > [data-slot="navbar"]', '[data-slot="toc-toggle"]', 'main', 'footer'];
  const place = () =>
    JSON.stringify([
      root.scrollWidth,
      root.scrollHeight,
      ...measured.map((selector) => {
        const box = document.querySelector(selector)?.getBoundingClientRect();
        return box === undefined ? null : [box.x, box.y, box.width, box.height];
      }),
    ]);
  let last = place();
  for (let steady = 0; steady < steadyFrames;) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const next = place();
    steady = next === last ? steady + 1 : 0;
    last = next;
  }
  return true;
};
