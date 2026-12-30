"""The page of the Tailwind demonstration."""

from typing import Any, Final, Self, final

from pages.site_page import SitePage, read_script

_TAILWIND_DEMO: Final = read_script("tailwind-demo.js")


@final
class TailwindPage(SitePage):
    """A page showing the Tailwind demonstration."""

    def verify_tailwind_follows_tokens(self, scheme: str) -> Self:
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
