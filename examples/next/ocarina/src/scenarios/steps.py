"""The steps of a scenario: what is done, what the log says of it, and the picture it leaves."""

from typing import TYPE_CHECKING

from adapters import act, take_picture

if TYPE_CHECKING:
    from collections.abc import Callable

    from ocarina.ports.ilogger import ILogger

    from pages.site_page import SitePage


def step(logger: ILogger, page: SitePage, name: str, action: Callable[[SitePage], SitePage]):
    """Act on a page, its success and its failure logged under one name."""
    return (
        act(page, action)
        .failure(lambda exc: logger.error(f"Failed: {name}", exc=exc))
        .success(lambda: logger.success(name))
    )


def scene(logger: ILogger, page: SitePage, name: str, action: Callable[[SitePage], SitePage]):
    """Take a step that changes the screen, and a picture of it: one after the other, they tell the test's story."""

    def picture() -> None:
        logger.success(name)
        take_picture(page.driver, logger)

    return act(page, action).failure(lambda exc: logger.error(f"Failed: {name}", exc=exc)).success(picture)
