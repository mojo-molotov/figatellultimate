"""A page in a reader's own window and text size."""

from typing import TYPE_CHECKING, Final, Self, final

from ocarina.custom_errors.test_framework.comparison import ComparisonError
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError

from pages.site_page import SitePage

if TYPE_CHECKING:
    from collections.abc import Sequence

    from playwright.sync_api import Page

# The navbar turns compact once its width is measured, many frames later on a slow machine: each width waits for the
# overflow to go, and only one that stays counts.
_OVERFLOW: Final = "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"


@final
class ReaderPage(SitePage):
    """A page in a reader's own settings."""

    def verify_no_sideways_scroll(self, widths: Sequence[int]) -> Self:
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

    def verify_larger_text(self) -> Self:
        """Verify that a text twice as large grows, and still fits the screen."""

        def enlarge(page: Page) -> tuple[float, float, int]:
            size = "() => parseFloat(getComputedStyle(document.body).fontSize)"
            before: float = page.evaluate(size)
            page.add_style_tag(content="html { font-size: 200% !important; }")
            return before, page.evaluate(size), page.evaluate(_OVERFLOW)

        before, after, overflow = self._driver.submit(enlarge)
        if after != before * 2:
            msg = f"{self._path}: the text did not grow ({before} to {after} pixels)"
            raise ComparisonError(msg, expected=f"{before * 2}px", actual=f"{after}px")
        if overflow > 0:
            msg = f"{self._path}: scrolls sideways by {overflow} pixels with a larger text"
            raise ComparisonError(msg, expected="0px", actual=f"{overflow}px")
        return self
