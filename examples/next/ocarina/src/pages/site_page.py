"""Any page of the example site, in a given look and on a given screen."""

from pathlib import Path
from typing import TYPE_CHECKING, Any, Final, Literal, final

from ocarina.custom_errors.test_framework.pages import PageVerificationError
from ocarina.infra.playwright.mixins import PlaywrightTitleMixin
from ocarina.pom.base import POMBase
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError

from site_under_test import BASE_URL

if TYPE_CHECKING:
    from collections.abc import Sequence

    from ocarina.infra.playwright.driver import PlaywrightDriver
    from playwright.sync_api import Page

    from site_under_test import Look, Screen

_SCRIPTS: Final = Path(__file__).parent.parent / "scripts"
_PHONE_LAYOUT: Final = (_SCRIPTS / "phone-layout.js").read_text(encoding="utf-8")
_TAILWIND_DEMO: Final = (_SCRIPTS / "tailwind-demo.js").read_text(encoding="utf-8")
_AXE: Final = Path(__file__).parents[3] / "node_modules" / "axe-core" / "axe.min.js"

_RECORD_VIOLATIONS: Final = """
window.__violations = [];
document.addEventListener('securitypolicyviolation', (event) => {
  window.__violations.push(`${event.effectiveDirective} ${event.blockedURI}`);
});"""

_AXE_DIALOG: Final = """async () => {
  const results = await window.axe.run(
    { include: [['[data-slot="appearance-dialog"]']] },
    { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
  );
  return {
    passed: results.passes.length,
    violations: results.violations.map(
      (rule) => `${rule.id} (${rule.nodes.map((node) => node.target.join(' ')).slice(0, 2).join(' | ')})`,
    ),
  };
}"""

# The navbar turns compact once its width is measured, many frames later on a slow machine: each width waits for the
# overflow to go, and only one that stays counts.
_OVERFLOW: Final = "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"

# Frames in a row with the same layout for it to count as settled, as in `browse-waits.ts`.
_STEADY_FRAMES: Final = 10

# The page is ready to be measured: its look applied, its fonts drawn, its navbar's controls in place, and its layout
# still (the navbar measures itself, the table of contents arrives after the article). A wait for a silent network
# costs half a second a page and says none of this.
_READY: Final = """async ([layout, palette, steadyFrames]) => {
  const root = document.documentElement;
  const { siteTheme = 'maquis', sitePalette = siteTheme, siteThemeSwitch, sitePaletteSwitch } = root.dataset;
  const slots = ['navbar-toggle', 'search-dialog-trigger', 'locale-switcher', 'appearance-trigger'];
  const shown = slots.filter(
    (slot) => (document.querySelector(`header [data-slot="${slot}"]`)?.getBoundingClientRect().width ?? 0) > 0,
  );
  if (siteTheme !== layout || sitePalette !== palette || siteThemeSwitch !== undefined ||
      sitePaletteSwitch !== undefined || shown.length < 3) return false;
  await document.fonts.ready;
  const measured = ['header', 'header > [data-slot="navbar"]', '[data-slot="toc-toggle"]', 'main', 'footer'];
  const place = () =>
    JSON.stringify([root.scrollWidth, root.scrollHeight, ...measured.map((selector) => {
      const box = document.querySelector(selector)?.getBoundingClientRect();
      return box === undefined ? null : [box.x, box.y, box.width, box.height];
    })]);
  let last = place();
  for (let steady = 0; steady < steadyFrames; ) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const next = place();
    steady = next === last ? steady + 1 : 0;
    last = next;
  }
  return true;
}"""


@final
class SitePage(PlaywrightTitleMixin, POMBase):
    """A page of the site."""

    def __init__(self, *, driver: PlaywrightDriver, path: str, look: Look) -> None:
        """Initialize the page."""
        self._driver = driver
        self._path = path
        self._look = look

    @property
    def driver(self) -> PlaywrightDriver:
        """The browser showing the page."""
        return self._driver

    def on_phone(self, screen: Screen) -> SitePage:
        """Turn the window into a phone's: its size, its viewport and its touch screen."""

        def emulate(page: Page) -> None:
            # Playwright's own size too: it puts the window back to it for a picture, and leaves it so.
            page.set_viewport_size({"width": screen.width, "height": screen.height})
            session = page.context.new_cdp_session(page)
            session.send(
                "Emulation.setDeviceMetricsOverride",
                {"width": screen.width, "height": screen.height, "deviceScaleFactor": 1, "mobile": True},
            )
            session.send("Emulation.setTouchEmulationEnabled", {"enabled": True})

        self._driver.submit(emulate)
        return self

    def with_look(self) -> SitePage:
        """Set the look a visitor picked before, for every page opened next."""
        layout, palette = self._look
        script = (
            f"localStorage.setItem('figatellultimate-site-theme', '{layout}');"
            f"localStorage.setItem('figatellultimate-site-palette', '{palette}');"
        )
        self._driver.submit(lambda page: page.add_init_script(script))
        return self

    def open(self) -> SitePage:
        """Open the page."""
        self._driver.submit(lambda page: page.goto(f"{BASE_URL}{self._path}") and None)
        return self

    def verify(self) -> SitePage:
        """Wait for the page to be ready to measure."""
        try:
            self._driver.submit(lambda page: page.wait_for_function(_READY, arg=[*self._look, _STEADY_FRAMES]) and None)
        except PlaywrightTimeoutError as exc:
            msg = f"{self._path}: its look, fonts, navbar or a still layout did not arrive"
            raise PageVerificationError(msg) from exc
        return self

    def verify_phone_layout(self) -> SitePage:
        """Verify that everything fits the phone, and that a finger reaches every target."""
        issues: list[str] = self._driver.submit(lambda page: page.evaluate(_PHONE_LAYOUT))
        if issues:
            msg = f"{self._path}: {'; '.join(issues)}"
            raise AssertionError(msg)
        return self

    def on_desktop(self, *, scheme: Literal["light", "dark"] = "light") -> SitePage:
        """Give the window a desktop's size, and the system's brightness."""

        def emulate(page: Page) -> None:
            page.set_viewport_size({"width": 1280, "height": 900})
            page.emulate_media(color_scheme=scheme)

        self._driver.submit(emulate)
        return self

    def with_brightness(self, brightness: str) -> SitePage:
        """Set the brightness a visitor forced before, or none to follow the system."""
        script = (
            f"localStorage.setItem('figatellultimate-theme', '{brightness}');"
            if brightness
            else "localStorage.removeItem('figatellultimate-theme');"
        )
        self._driver.submit(lambda page: page.add_init_script(script))
        return self

    def recording_violations(self) -> SitePage:
        """Record what the content security policy blocks, on every page opened next."""
        self._driver.submit(lambda page: page.add_init_script(_RECORD_VIOLATIONS))
        return self

    def verify_policy_blocks_nothing(self) -> SitePage:
        """Verify that the policy blocked nothing, what loads late included: the one check that waits for silence."""

        def read(page: Page) -> list[str]:
            page.wait_for_load_state("networkidle")
            violations: list[str] = page.evaluate("window.__violations")
            return violations

        violations = self._driver.submit(read)
        if violations:
            msg = f"{self._path}: the content security policy blocked {'; '.join(violations)}"
            raise AssertionError(msg)
        return self

    def search(self, text: str) -> SitePage:
        """Search from the header, until a result shows."""

        def run(page: Page) -> None:
            page.locator('header [data-slot="search-dialog-trigger"]').click()
            page.locator('[data-slot="search-box-input"]').fill(text)
            page.locator('[data-slot="search-box-result"]').first.wait_for()

        self._driver.submit(run)
        return self

    def open_appearance(self) -> SitePage:
        """Open the appearance dialog."""

        def run(page: Page) -> None:
            page.locator('header [data-slot="appearance-trigger"]').click()
            page.locator('[data-slot="appearance-dialog"]').wait_for()

        self._driver.submit(run)
        return self

    def verify_appearance_passes_axe(self) -> SitePage:
        """Verify that axe finds nothing in the appearance dialog."""

        def run(page: Page) -> dict[str, Any]:
            # Evaluated rather than added as a script, which the site's own policy refuses.
            page.evaluate(f"() => {{ {_AXE.read_text(encoding='utf-8')} }}")
            found: dict[str, Any] = page.evaluate(_AXE_DIALOG)
            return found

        found = self._driver.submit(run)
        if found["passed"] == 0:
            msg = f"{self._path}: axe checked nothing in the appearance dialog"
            raise AssertionError(msg)
        if found["violations"]:
            msg = f"{self._path}: the appearance dialog fails axe: {'; '.join(found['violations'])}"
            raise AssertionError(msg)
        return self

    def verify_tailwind_follows_tokens(self, scheme: str) -> SitePage:
        """Verify that Tailwind's utilities paint the look's own tokens, and that `dark:` follows the brightness."""
        seen: dict[str, Any] | None = self._driver.submit(lambda page: page.evaluate(_TAILWIND_DEMO))
        if seen is None:
            msg = f"{self._path}: no demonstration block"
            raise AssertionError(msg)
        unbound = [
            f"{name}: {seen[name][0]}, not {seen[name][1]}"
            for name in ("surface", "accent", "page")
            if seen[name][0] != seen[name][1]
        ]
        if seen["badge"] != [scheme == "light", scheme == "dark"]:
            unbound.append(f"its dark: badge {seen['badge']} in {scheme}")
        if unbound:
            msg = f"{self._path}: utilities not bound to the tokens: {'; '.join(unbound)}"
            raise AssertionError(msg)
        return self

    def verify_no_sideways_scroll(self, widths: Sequence[int]) -> SitePage:
        """Verify that the page fits a window of each of these widths, left at the last one."""

        def first_wide(page: Page) -> int | None:
            for width in widths:
                page.set_viewport_size({"width": width, "height": 900})
                try:
                    page.wait_for_function(f"() => ({_OVERFLOW})() <= 0")
                except PlaywrightTimeoutError:
                    return width
            return None

        wide = self._driver.submit(first_wide)
        if wide is not None:
            msg = f"{self._path} scrolls sideways at {wide} pixels wide"
            raise AssertionError(msg)
        return self

    def verify_larger_text(self) -> SitePage:
        """Verify that a text twice as large grows, and still fits the screen."""

        def enlarge(page: Page) -> tuple[float, float, int]:
            size = "() => parseFloat(getComputedStyle(document.body).fontSize)"
            before: float = page.evaluate(size)
            page.add_style_tag(content="html { font-size: 200% !important; }")
            return before, page.evaluate(size), page.evaluate(_OVERFLOW)

        before, after, overflow = self._driver.submit(enlarge)
        if after != before * 2:
            msg = f"{self._path}: the text did not grow ({before} to {after} pixels)"
            raise AssertionError(msg)
        if overflow > 0:
            msg = f"{self._path}: scrolls sideways by {overflow} pixels with a larger text"
            raise AssertionError(msg)
        return self
