"""The appearance dialog of a page."""

from pathlib import Path
from typing import TYPE_CHECKING, Any, Final, Self, final

from pages.site_page import SitePage

if TYPE_CHECKING:
    from playwright.sync_api import Page

_AXE: Final = Path(__file__).parents[3] / "node_modules" / "axe-core" / "axe.min.js"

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


@final
class AppearancePage(SitePage):
    """A page and its appearance dialog."""

    def open_appearance(self) -> Self:
        """Open the appearance dialog."""

        def run(page: Page) -> None:
            page.locator('header [data-slot="appearance-trigger"]').click()
            page.locator('[data-slot="appearance-dialog"]').wait_for()

        self._driver.submit(run)
        return self

    def verify_appearance_passes_axe(self) -> Self:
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
