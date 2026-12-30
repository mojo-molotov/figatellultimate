"""Every look a visitor can pick: its policy, its dialog and its colors."""

from typing import TYPE_CHECKING, Literal

from ocarina.custom_types.scenario import Scenario
from ocarina.dsl.testing.playwright.create_test import create_playwright_test
from ocarina.opinionated.dsl.drive_page import drive_page

from pages.appearance_page import AppearancePage
from pages.policy_page import PolicyPage
from pages.tailwind_page import TailwindPage
from scenarios.steps import scene, step
from site_under_test import LOOKS, POLICY_PAGES, Look

if TYPE_CHECKING:
    from ocarina.custom_types.playwright.oc_test_scenario import PlaywrightTestScenario

_SCHEMES: tuple[Literal["light", "dark"], ...] = ("light", "dark")

# The system's brightness, then the one a visitor forced over it, if any.
_BRIGHTNESSES: tuple[tuple[Literal["light", "dark"], str], ...] = (
    ("light", ""),
    ("dark", ""),
    ("dark", "light"),
    ("light", "dark"),
)


def _policy(look: Look) -> PlaywrightTestScenario:
    def scenario(driver, logger):
        pages = [PolicyPage(driver=driver, path=path, look=look) for path in POLICY_PAGES]

        return Scenario(
            setup=lambda: pages[0].on_desktop().with_look().recording_violations() and None,
            test_chain=[
                drive_page(
                    scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                    # The search too: its index is read by WebAssembly, which a policy can refuse.
                    *(
                        [scene(logger, page, "The search answers", lambda on: on.search("registre"))]
                        if path == "/"
                        else []
                    ),
                    step(logger, page, f"{path}: nothing blocked", PolicyPage.verify_policy_blocks_nothing),
                )
                for path, page in zip(POLICY_PAGES, pages, strict=True)
            ],
        )

    return scenario


def _dialog(look: Look) -> PlaywrightTestScenario:
    def scenario(driver, logger):
        page = AppearancePage(driver=driver, path="/docs", look=look)

        return Scenario(
            setup=lambda: page.with_look() and None,
            test_chain=[
                drive_page(
                    scene(
                        logger,
                        page,
                        f"The dialog opens, {scheme}",
                        lambda on, scheme=scheme: on.on_desktop(scheme=scheme).open().verify().open_appearance(),
                    ),
                    step(logger, page, f"The dialog passes axe, {scheme}", AppearancePage.verify_appearance_passes_axe),
                )
                for scheme in _SCHEMES
            ],
        )

    return scenario


def _tailwind(look: Look) -> PlaywrightTestScenario:
    def scenario(driver, logger):
        page = TailwindPage(driver=driver, path="/docs/tailwind", look=look)

        return Scenario(
            setup=lambda: page.with_look() and None,
            test_chain=[
                drive_page(
                    scene(
                        logger,
                        page,
                        f"Opens, system {system}, forced {forced or 'none'}",
                        lambda on, system=system, forced=forced: (
                            on.on_desktop(scheme=system).with_brightness(forced).open().verify()
                        ),
                    ),
                    step(
                        logger,
                        page,
                        f"Follows the tokens, system {system}, forced {forced or 'none'}",
                        lambda on, scheme=forced or system: on.verify_tailwind_follows_tokens(scheme),
                    ),
                )
                for system, forced in _BRIGHTNESSES
            ],
        )

    return scenario


policy_tests = [
    create_playwright_test(
        name=f"Policy - {name}", test_id=f"policy-{name}", test_scenario=_policy(look), tags=("looks",)
    )
    for name, look in LOOKS.items()
]

# Every layout with every palette: any combination a visitor can pick.
dialog_tests = [
    create_playwright_test(
        name=f"Appearance dialog - {layout} with {palette}",
        test_id=f"dialog-{layout}-{palette}",
        test_scenario=_dialog(Look(layout, palette)),
        tags=("looks", "axe"),
    )
    for layout in ("maquis", "scandola")
    for palette in ("maquis", "calanque", "scandola")
]

tailwind_tests = [
    create_playwright_test(
        name=f"Tailwind - {name}", test_id=f"tailwind-{name}", test_scenario=_tailwind(look), tags=("looks",)
    )
    for name, look in LOOKS.items()
]
