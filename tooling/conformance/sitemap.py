"""A sitemap read by two tools that know nothing of figatellultimate; run in the container of validators.Dockerfile.

python /sitemap.py schema < sitemap.xml   validates it against the official schema: its errors, exit 1
python /sitemap.py crawl <home page>      finds it from robots.txt, as a search engine does: its pages, as JSON
"""

import json
import sys


def schema() -> int:
    from lxml import etree

    rules = etree.XMLSchema(etree.parse("/schemas/sitemap-with-translations.xsd"))
    valid = rules.validate(etree.fromstring(sys.stdin.buffer.read()))
    print("\n".join(str(error) for error in rules.error_log))

    return 0 if valid else 1


def crawl(home: str) -> int:
    from usp.tree import sitemap_tree_for_homepage

    pages = sitemap_tree_for_homepage(home).all_pages()
    dated = [(page.url, page.last_modified) for page in pages]
    print(json.dumps([{"url": url, "modified": date.isoformat() if date else None} for url, date in dated]))

    return 0


sys.exit(schema() if sys.argv[1] == "schema" else crawl(sys.argv[2]))
