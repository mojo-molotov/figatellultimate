"""A JSON Feed read by its published schema; run in the container of validators.Dockerfile.

python /json-feed.py < feed.json   its errors, exit 1
"""

import json
import sys

from jsonschema import Draft7Validator, FormatChecker
from referencing import Registry, Resource

schemas = [json.load(open(f"/schemas/{name}.json")) for name in ("feed", "feed-1")]
registry = Registry().with_resources((schema["$id"], Resource.from_contents(schema)) for schema in schemas)
validator = Draft7Validator(schemas[0], registry=registry, format_checker=FormatChecker())
errors = [
    f"{'/'.join(map(str, error.path))}: {error.validator}" for error in validator.iter_errors(json.load(sys.stdin))
]
print("\n".join(errors))

sys.exit(1 if errors else 0)
