"""Ocarina's adapters: the verb, the suite and the campaign, set for this site."""

from typing import TYPE_CHECKING, Final, final

from ocarina.custom_errors.test_framework.driver_died import DriverDiedError
from ocarina.dsl.testing.oc_test_campaign import TestCampaign as OriginalTestCampaign
from ocarina.dsl.testing.oc_test_suite import TestSuite as OriginalTestSuite
from ocarina.dsl.testing_with_railway.constructors.create_act import create_act
from ocarina.infra.playwright.create_screenshotter import create_playwright_screenshotter
from ocarina.infra.playwright.driver import PlaywrightDriver
from ocarina.opinionated.cli.playwright.cli_store_singleton import PlaywrightCliStoreSingleton
from ocarina.opinionated.loggers.create_matching_logger import create_matching_logger
from ocarina.opinionated.loggers.event_logger import EventLogger, EventsLog

from site_under_test import REPORT_DIR

if TYPE_CHECKING:
    from collections.abc import Callable, Sequence

    from ocarina.custom_types.playwright.web_drivers_pool import PlaywrightDriversPool
    from ocarina.custom_types.tpom import TPOM
    from ocarina.dsl.testing.oc_test import Test
    from ocarina.dsl.testing_with_railway.internals.action_chain import ActionStart
    from ocarina.ports.ilogger import ILogger


# What the loggers of the run say, and the pictures they name: the dashboard tells each test's story from it.
EVENTS: Final = EventsLog()


def cli(name: str):
    """Read an option of the command line."""
    return PlaywrightCliStoreSingleton().get(name)


def act(pom: TPOM, action: Callable[[TPOM], TPOM]) -> ActionStart[TPOM]:
    """Act on a page."""
    return create_act(pom, action)


def take_picture(driver: PlaywrightDriver, logger: ILogger, prefix: str = "") -> None:
    """Take a picture of what the window shows, as its visitor sees it."""
    create_playwright_screenshotter(
        driver, logger, output_dir=REPORT_DIR / "screenshots", enable_full_page=False
    ).take_screenshot(prefix=prefix)


@final
class TestSuite(OriginalTestSuite[PlaywrightDriver]):
    """A suite on this site: only a dead browser is tried again.

    The site is local and its answers are always the same: a check that passes the second time is a defect to read,
    never noise to retry.
    """

    def __init__(
        self, *, name: str, tests: Sequence[Test[PlaywrightDriver]], drivers_pool: PlaywrightDriversPool
    ) -> None:
        """Initialize the suite."""
        super().__init__(
            name=name,
            tests=tests,
            drivers_pool=drivers_pool,
            create_logger=lambda: EventLogger(create_matching_logger(cli("logger")), events=EVENTS),
            take_screenshot=take_picture,
            autoscreen_on_fail=True,
            transient_errors=(DriverDiedError,),
            max_retries_per_test=2,
            only_ids=cli("only"),
            exclude_ids=cli("exclude"),
            only_tags=cli("tag"),
        )


@final
class TestCampaign(OriginalTestCampaign[PlaywrightDriver]):
    """A campaign with the workers of the command line."""

    def __init__(self, *, name: str, suites: Sequence[TestSuite]) -> None:
        """Initialize the campaign."""
        super().__init__(name=name, suites=suites, max_workers=cli("workers"))
