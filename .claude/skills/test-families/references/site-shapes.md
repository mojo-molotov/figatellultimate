# Shapes of site, values and journeys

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

## Values and options

A hunt with decision tables, in December 2026, found fourteen faults in functions whose tests all passed: each test held the values its author had in mind. Write the table of the values the type allows, and take these rows first.

| Row | What it broke here |
| --- | --- |
| A text left out, `''`, then made of spaces | a blank title became the page's title, a blank image the address of the home page |
| A list or an item with each optional field missing, then with all of them | an RSS item without a title or a description, which the format refuses |
| One flag on top of a default that says several things | `noindex: false` dropped `max-image-preview` with the `noindex` |
| The same thing used twice, in both orders | a message's argument typed by its first use, a date there and a number further on |
| Two outputs that answer one question | `X-Frame-Options: SAMEORIGIN` beside `frame-ancestors 'none'`: browsers read the second alone |
| A name the standard reads in any case, written in another one | `Default-Src` added after the default, which browsers keep |
| Each character that separates in the format written, not only the one thought of | `;` was refused in a policy's source, `,` cut the policy in two |
| A parameter nobody here writes in the address (`fbclid`, `utm_source`) | a shared `/page/3` opened page 1 |
| A text with something inside it: code, emphasis, a link, a line break | a callout's title stopped at its first `code`, and the rest of the line fell into the body. Reading the whole line then took in emphasis that went on over the next one, and a footnote's mark whose link was lost: have each inner element hold the break, a code span written over two lines (its break is already a space: only the source's position shows it), a link, and a link something else points to. For each kind of element, ask what is lost once only its words are kept |
| What a plugin adds by itself, that nobody wrote | GFM's hidden "Footnotes" heading, in English in the table of contents of a French page |
| The same folder reached through a link | git gives the real path, the command the other: every modification date was lost, without a word |
| A tool called with someone else's settings | `log.showSignature` in a git configuration: its text came before the dates, and the renames were empty |
| A number outside the values its format defines | an EXIF orientation of 9 read as a quarter turn, the photo's sides swapped |
| A second run after an upgrade, the cache kept | pages compiled by the previous version's plugins were served again |
| Each value the type allows, tried in what reads it at the other end | `fr` as an Open Graph locale, which wants a territory |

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
