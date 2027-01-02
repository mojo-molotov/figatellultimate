"""The example site's checks that repeat over looks, screens and pages, in parallel.

Run after `pnpm example:build`: `pnpm example:ocarina`, with `--tag phone` or `--only <id>` for a part of it. Starts and
stops the site itself, unless `SITE_URL` names one already served.
"""

import os
import shutil
import subprocess
import sys
import time
from contextlib import contextmanager
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TYPE_CHECKING
from urllib.parse import urlsplit

from ocarina.dsl.testing.oc_test_cycle import TestCycle, has_test_cycle_failed
from ocarina.infra.playwright.create_drivers_pool import create_playwright_drivers_pool
from ocarina.opinionated.cli.playwright.cli_store_singleton import PlaywrightCliStoreSingleton
from ocarina.opinionated.cli.playwright.create_cli_store import create_playwright_auto_cli_store
from ocarina.opinionated.infra.run_id import create_run_id
from ocarina.opinionated.infra.suite_commit import get_suite_commit
from ocarina.opinionated.launcher.bootstrap import bootstrap, run_plugins
from ocarina.opinionated.loggers.print_logger import PrintLogger
from ocarina.opinionated.plugins.reports.dashboard import generate_dashboard
from ocarina.opinionated.plugins.reports.pretty_print_results import pretty_print_results
from ocarina.opinionated.plugins.reports.results_to_json import generate_json_results
from ocarina.opinionated.plugins.reports.run_manifest import RunMetadata, generate_run_manifest
from ocarina.opinionated.plugins.reports.timing import timing

from site_under_test import REPORT_DIR

if TYPE_CHECKING:
    from collections.abc import Iterator

    from ocarina.custom_types.oc_test_layers import TestCycleResults

_EXAMPLE = Path(__file__).resolve().parents[2]
_REPO_ROOT = _EXAMPLE.parents[1]
_THEME = _REPO_ROOT / "tooling" / "assets" / "ocarina-theme.json"
_START_TIMEOUT_S = 30
_RESULTS = REPORT_DIR / "results"
_MANIFESTS = REPORT_DIR / "runs"


@contextmanager
def _served_site() -> Iterator[None]:
    if "SITE_URL" in os.environ:
        yield
        return

    # Let the OS assign a port atomically. Only trust the address printed by our own child after it binds.
    next_cli = _EXAMPLE / "node_modules" / "next" / "dist" / "bin" / "next"
    command = ["node", next_cli, "start", "-H", "localhost", "-p", "0"]
    with TemporaryDirectory() as folder:
        log = Path(folder) / "next.log"
        with log.open("wb") as output:
            server = subprocess.Popen(command, cwd=_EXAMPLE, stdout=output)
        try:
            deadline = time.monotonic() + _START_TIMEOUT_S
            while True:
                if server.poll() is not None:
                    sys.exit(f"next start stopped with code {server.returncode}: is the site built?")
                urls = log.read_text(encoding="utf-8", errors="replace").rpartition("\n")[0].split()
                url = next((word for word in urls if word.startswith("http://localhost:")), None)
                if url:
                    break
                if time.monotonic() > deadline:
                    sys.exit("next start did not announce its address")
                time.sleep(0.2)

            site = HTTPConnection("localhost", urlsplit(url).port, timeout=_START_TIMEOUT_S)
            try:
                site.request("GET", "/")
                if site.getresponse().status != 200:
                    sys.exit(f"next start did not serve the home page at {url}")
            finally:
                site.close()
            os.environ["SITE_URL"] = url
            yield
        finally:
            os.environ.pop("SITE_URL", None)
            server.terminate()
            server.wait()


def main() -> None:
    """Run the cycle, write its report and fail on any failed test."""
    store = PlaywrightCliStoreSingleton()
    store.push(create_playwright_auto_cli_store())

    from adapters import EVENTS, TestCampaign, TestSuite, cli
    from scenarios.looks import dialog_tests, policy_tests, tailwind_tests
    from scenarios.phone_layout import phone_layout_tests
    from scenarios.readers import reader_tests

    # A run's own files only: the dashboard keeps the runs before it.
    for folder in (_RESULTS, _MANIFESTS, REPORT_DIR / "screenshots"):
        shutil.rmtree(folder, ignore_errors=True)

    pool = create_playwright_drivers_pool(
        browser=cli("browser"),
        headless=cli("headless"),
        wait_timeout=cli("wait_timeout"),
        max_size=cli("workers"),
        trace_dir=cli("trace_dir"),
    )
    failed = False

    def report(results: TestCycleResults) -> None:
        nonlocal failed
        pretty_print_results(results, with_colors=sys.stdout.isatty())
        failed = has_test_cycle_failed(results)

    def describe(results: TestCycleResults) -> None:
        generate_run_manifest(
            results=results,
            run=RunMetadata(
                run_id=create_run_id(),
                adapter="playwright",
                browser=cli("browser"),
                workers=cli("workers"),
                headless=cli("headless"),
                wait_timeout=cli("wait_timeout"),
                commit=get_suite_commit(),
                app_version=os.environ.get("APP_VERSION"),
            ),
            events=EVENTS.events,
            output_dir=_MANIFESTS,
            logger=PrintLogger(),
        )
        # In CI, the runs of every system make one dashboard, once they are all over.
        if "CI" not in os.environ:
            generate_dashboard(
                manifests_dir=_MANIFESTS,
                output_dir=REPORT_DIR / "dashboard",
                options=("--keep", "3", "--theme", str(_THEME)),
                logger=PrintLogger(),
            )

    with _served_site(), timing(prefix="Tests duration:"):
        bootstrap(
            saturate_workers=False,
            test_cycle=TestCycle(
                name="example",
                campaigns=[
                    TestCampaign(
                        name="Readers",
                        # One suite: a suite starts once the one before it is over, and would leave browsers idle.
                        suites=[
                            TestSuite(
                                name="Looks, screens and pages",
                                tests=[
                                    *phone_layout_tests,
                                    *reader_tests,
                                    *dialog_tests,
                                    *policy_tests,
                                    *tailwind_tests,
                                ],
                                drivers_pool=pool,
                            )
                        ],
                    )
                ],
            ),
            run_plugins=lambda results: run_plugins(
                lambda: generate_json_results(results=results, output_dir=_RESULTS, logger=PrintLogger()),
                lambda: describe(results),
                exceptions_logger=PrintLogger(),
            ),
            post_exec=report,
        )

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
