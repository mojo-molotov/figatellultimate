# Shapes of site, and journeys

Read before testing what a site's content, configuration or address can change: a listing, a feed, a link, a redirect, a generated file, a check of the build.

Our example is one shape: one blog with categories, two locales, tags and authors in fields of those names. More than twenty findings of the reviews of December 2026 were true on that site and false on another that the configuration allows. Take the lines that can reach the code you change, one row of the test's table for each. A line that cannot reach it is left out, not tested for form.

## Shapes

| Shape | What it broke here |
| --- | --- |
| Two blogs, one feed | the second blog's authors announced a feed that answered 404, or held the first blog's posts |
| A blog without categories, its posts at its root | the link to the posts of two authors fell back to the first author's page |
| A listing without page size or index | links carried `?authors=ada` to a page that cannot filter |
| A term used by another collection only, by drafts only, by `noindex` posts only | a page announced a feed that is missing or empty |
| Two fields that refer to one taxonomy (`authors`, `reviewers`) | the page listed the posts of both, its feed those of one |
| A name the user chooses that the code already uses: a taxonomy `class` or `url`, a field `page` or `sort` | generated code that does not parse, a feed that answered 500 |
| A renamed field beside another that has the default name (`labels` for tags, and a `tags`) | one silently replaced the other |
| A collection inside another's folder, or at the project's root | files given to the first folder that matched, not to the longest |
| Folders whose names start alike (`content/page`, `content/pages`) | a change in one read, or removed, a file of the other |
| Drafts, scheduled entries, excluded files, folder pages nobody wrote | a page taken for missing, a redirect refused, a file left behind by a migration that reported success |
| A site in a folder of its repository, that folder with an accent, `--config` in another folder | dates lost, two bases for the paths of one report |
| `basePath` | the address the browser shows is not the one the router gives |

An entry that this build leaves out still exists: say "missing" only after looking among the drafts, the scheduled, the excluded and the generated pages.

## Journeys

A test that mounts a page at its final address never walks to it. These paths did what no such test saw:

- land on `/page/2`, then filter: the page number of the landing stayed;
- untick the last filter: the page kept for the posts was read as a page of folders;
- scroll until two more batches load, then filter: the old batches showed for one render;
- filter, filter back, then resize: a scroll kept from an earlier Back was given again;
- change the locale from the end of a page: the layout is mounted again, and what a ref held is gone;
- come back with Back, then Forward; follow a link to an anchor;
- the same without scripts, on a phone: what only a script answers must not show.

Set the state by the action a reader makes, never by writing the address by hand: the test of the filters set it to an empty query, and never ran the code that computes it.
