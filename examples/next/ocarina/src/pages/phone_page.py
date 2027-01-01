"""What a phone shows of a page."""

from typing import Final, Self, final

from pages.site_page import SitePage, read_script

_PHONE_LAYOUT: Final = read_script("phone-layout.js")


@final
class PhonePage(SitePage):
    """A page measured on a phone."""

    def verify_phone_layout(self) -> Self:
        """Verify that everything fits the phone, and that a finger reaches every target."""
        issues: list[str] = self._driver.submit(lambda page: page.evaluate(_PHONE_LAYOUT))
        if issues:
            msg = f"{self._path}: {'; '.join(issues)}"
            raise AssertionError(msg)
        return self
