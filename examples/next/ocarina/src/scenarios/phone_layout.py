"""Every kind of page on a phone, in every look: nothing off the screen, every target within a finger's reach."""

from typing import TYPE_CHECKING

from ocarina.custom_types.scenario import Scenario
from ocarina.dsl.testing.playwright.create_test import create_playwright_test
from ocarina.opinionated.dsl.drive_page import drive_page

from pages.phone_page import PhonePage
from scenarios.steps import scene, step
from site_under_test import LOOKS, PHONE_PAGES, PHONES

if TYPE_CHECKING:
    from ocarina.custom_types.playwright.oc_test_scenario import PlaywrightTestScenario

    from site_under_test import Look, Screen


def _fits(look: Look, screen: Screen) -> PlaywrightTestScenario:
    return lambda driver, logger: Scenario(
        setup=lambda: PhonePage(driver=driver, path="/", look=look).on_phone(screen).with_look() and None,
        test_chain=[
            drive_page(
                scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                step(logger, page, f"{path} fits the phone", PhonePage.verify_phone_layout),
            )
            for path in PHONE_PAGES
            for page in [PhonePage(driver=driver, path=path, look=look)]
        ],
    )


phone_layout_tests = [
    create_playwright_test(
        name=f"Phone {screen.width}x{screen.height} - {name}",
        test_id=f"phone-{screen.width}-{name}",
        test_scenario=_fits(look, screen),
        tags=("phone",),
    )
    for screen in PHONES
    for name, look in LOOKS.items()
]
