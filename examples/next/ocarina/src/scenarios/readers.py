"""A reader's own window and text: every width, and a text twice as large."""

from typing import TYPE_CHECKING, Final

from ocarina.custom_types.scenario import Scenario
from ocarina.dsl.testing.playwright.create_test import create_playwright_test
from ocarina.opinionated.dsl.drive_page import drive_page

from pages.reader_page import ReaderPage
from scenarios.steps import scene
from site_under_test import LOOKS, READER_PAGES, Look, Screen

if TYPE_CHECKING:
    from ocarina.custom_types.playwright.oc_test_scenario import PlaywrightTestScenario


# Every width from a small phone to a large screen, not only the breakpoints' sides.
_WIDTHS: Final = (range(320, 641, 40), range(680, 1041, 40), range(1080, 1441, 40), range(1480, 1921, 40))


def _any_width(path: str) -> PlaywrightTestScenario:
    return lambda driver, logger: Scenario(
        test_chain=[
            drive_page(
                scene(
                    logger,
                    page,
                    f"{path} opens in {look.layout}",
                    lambda on: on.on_desktop().with_look().open().verify(),
                ),
                *(
                    scene(
                        logger,
                        page,
                        f"{path} never scrolls sideways, {widths[0]} to {widths[-1]} pixels wide",
                        lambda on, widths=widths: on.verify_no_sideways_scroll(widths),
                    )
                    for widths in _WIDTHS
                ),
            )
            for look in (LOOKS["maquis"], Look("scandola", "scandola"))
            for page in [ReaderPage(driver=driver, path=path, look=look)]
        ]
    )


def _larger_text(driver, logger):
    pages = [ReaderPage(driver=driver, path=path, look=LOOKS["maquis"]) for path in READER_PAGES]

    return Scenario(
        setup=lambda: pages[0].on_phone(Screen(390, 844)) and None,
        test_chain=[
            drive_page(
                scene(logger, page, f"{path} opens", lambda on: on.open().verify()),
                scene(logger, page, f"{path} fits with a larger text", ReaderPage.verify_larger_text),
            )
            for path, page in zip(READER_PAGES, pages, strict=True)
        ],
    )


reader_tests = [
    *(
        create_playwright_test(
            name=f"Any width - {path.strip('/').replace('/', ' ') or 'home'}",
            test_id=f"width-{path.strip('/').replace('/', '-') or 'home'}",
            test_scenario=_any_width(path),
            tags=("readers",),
        )
        for path in READER_PAGES
    ),
    create_playwright_test(
        name="Text twice as large on a phone", test_id="larger-text", test_scenario=_larger_text, tags=("readers",)
    ),
]
