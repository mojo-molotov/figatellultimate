"""Any page of the example site, in a given look and on a given screen: what the pages of every topic share."""

from pathlib import Path
from typing import TYPE_CHECKING, Final, Literal, Self

from ocarina.custom_errors.test_framework.pages import PageVerificationError
from ocarina.infra.playwright.mixins import PlaywrightTitleMixin
from ocarina.pom.base import POMBase
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError

from site_under_test import BASE_URL

if TYPE_CHECKING:
    from ocarina.infra.playwright.driver import PlaywrightDriver
    from playwright.sync_api import Page

    from site_under_test import Look, Screen

_SCRIPTS: Final = Path(__file__).parent.parent / "scripts"


def read_script(name: str) -> str:
    """Read a script evaluated in the page."""
    return (_SCRIPTS / name).read_text(encoding="utf-8")


_READY: Final = read_script("ready.js")

# Frames in a row with the same layout for it to count as settled, as in `browse-waits.ts`.
_STEADY_FRAMES: Final = 10


class SitePage(PlaywrightTitleMixin, POMBase):
    """A page of the site. Each topic adds its own checks in a page of its own."""

    def __init__(self, *, driver: PlaywrightDriver, path: str, look: Look) -> None:
        """Initialize the page."""
        self._driver = driver
        self._path = path
        self._look = look

    @property
    def driver(self) -> PlaywrightDriver:
        """The browser showing the page."""
        return self._driver

    def on_phone(self, screen: Screen) -> Self:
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

    def on_desktop(self, *, scheme: Literal["light", "dark"] = "light") -> Self:
        """Give the window a desktop's size, and the system's brightness."""

        def emulate(page: Page) -> None:
            page.set_viewport_size({"width": 1280, "height": 900})
            page.emulate_media(color_scheme=scheme)

        self._driver.submit(emulate)
        return self

    def with_look(self) -> Self:
        """Set the look a visitor picked before, for every page opened next."""
        layout, palette = self._look
        script = (
            f"localStorage.setItem('figatellultimate-site-theme', '{layout}');"
            f"localStorage.setItem('figatellultimate-site-palette', '{palette}');"
        )
        self._driver.submit(lambda page: page.add_init_script(script))
        return self

    def with_brightness(self, brightness: str) -> Self:
        """Set the brightness a visitor forced before, or none to follow the system."""
        script = (
            f"localStorage.setItem('figatellultimate-theme', '{brightness}');"
            if brightness
            else "localStorage.removeItem('figatellultimate-theme');"
        )
        self._driver.submit(lambda page: page.add_init_script(script))
        return self

    def open(self) -> Self:
        """Open the page."""
        self._driver.submit(lambda page: page.goto(f"{BASE_URL}{self._path}") and None)
        return self

    def verify(self) -> Self:
        """Wait for the page to be ready to measure."""
        try:
            self._driver.submit(lambda page: page.wait_for_function(_READY, arg=[*self._look, _STEADY_FRAMES]) and None)
        except PlaywrightTimeoutError as exc:
            msg = f"{self._path}: its look, fonts, navbar or a still layout did not arrive"
            raise PageVerificationError(msg) from exc
        return self
