"""One step of a scenario: what is done, and what the log says of it."""

from typing import TYPE_CHECKING

from adapters import act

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
