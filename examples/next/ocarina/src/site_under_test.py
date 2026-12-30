"""The example site under test: where it is served, its looks and its pages."""

import os
from pathlib import Path
from typing import Final, NamedTuple

BASE_URL: Final = os.environ.get("SITE_URL", "http://localhost:3198")

# The results, the run's manifest and the pictures of every test.
REPORT_DIR: Final = Path(os.environ.get("EXAMPLE_OCARINA_REPORT", Path(__file__).parents[1] / ".reports"))


class Look(NamedTuple):
    """A layout and a palette, as a visitor picks them."""

    layout: str
    palette: str


class Screen(NamedTuple):
    """A phone's screen, in CSS pixels."""

    width: int
    height: int


LOOKS: Final = {
    "maquis": Look("maquis", "maquis"),
    "calanque": Look("maquis", "calanque"),
    "scandola": Look("scandola", "scandola"),
}

# Upright, then lying in landscape: a small phone and a large one.
PHONES: Final = (Screen(320, 700), Screen(667, 375), Screen(852, 393))

# One page of each kind.
PHONE_PAGES: Final = (
    "/",
    "/docs",
    "/docs/installation",
    "/blog",
    "/blog/empire",
    "/blog/maquis/corsicamon",
    "/blog/academy/typescript/diploma-of-banned-any",
    "/authors/igor",
    "/archive",
    "/series/type-discipline",
    "/no-such-page",
)

# One page of each kind for a reader's own settings: their layouts and their client code differ.
READER_PAGES: Final = (
    "/",
    "/docs",
    "/docs/interface",
    "/blog",
    "/blog/maquis/corsicamon",
    "/blog/maquis/vigils/tale-of-eternal-loader",
    "/archive",
    "/authors/igor",
    "/series/vigil-tales",
    "/lp/launch-v1",
    "/en/docs/content",
)

POLICY_PAGES: Final = (
    "/",
    "/docs/tailwind",
    "/blog/maquis/corsicamon",
    "/blog/academy/typescript/diploma-of-banned-any",
    "/no-such-page",
)
