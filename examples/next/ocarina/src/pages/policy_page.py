"""A page under its content security policy."""

from typing import TYPE_CHECKING, Final, Self, final

from pages.site_page import SitePage

if TYPE_CHECKING:
    from playwright.sync_api import Page

_RECORD_VIOLATIONS: Final = """
window.__violations = [];
document.addEventListener('securitypolicyviolation', (event) => {
  window.__violations.push(`${event.effectiveDirective} ${event.blockedURI}`);
});"""


@final
class PolicyPage(SitePage):
    """A page whose blocked resources are recorded."""

    def recording_violations(self) -> Self:
        """Record what the content security policy blocks, on every page opened next."""
        self._driver.submit(lambda page: page.add_init_script(_RECORD_VIOLATIONS))
        return self

    def search(self, text: str) -> Self:
        """Search from the header, until a result shows."""

        def run(page: Page) -> None:
            page.locator('header [data-slot="search-dialog-trigger"]').click()
            page.locator('[data-slot="search-box-input"]').fill(text)
            page.locator('[data-slot="search-box-result"]').first.wait_for()

        self._driver.submit(run)
        return self

    def verify_policy_blocks_nothing(self) -> Self:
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
