# Reports site storage

Measured January 2, 2027. The published reports occupy **579.6 MB** of the [900 MB assembly budget](../../.github/actions/reports-publish/assemble.sh). The new Ocarina dashboard accounts for 64.8 MB of the 79.3 MB increase since December 26.

## When would the site reach its limit?

| Scenario | MB per week | 900 MB budget | [GitHub Pages limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) (1 GB) |
| --- | ---: | --- | --- |
| The full increase repeats | 82.14 | January 29, 2027 | February 7, 2027 |
| Ocarina stays at 64.8 MB and other changes repeat | 15.02 | May 31, 2027 | July 17, 2027 |

The first scenario repeats the cost of adding a dashboard. [December 30](https://github.com/mojo-molotov/figatellultimate/actions/runs/52866156657) had no Ocarina directory. [January 1](https://github.com/mojo-molotov/figatellultimate/actions/runs/53203781777) and January 2 both showed 64.8 MB. Those two readings give too little history to estimate its recurring growth. Both scenarios assume Lighthouse continues to shrink at the observed rate, so use the dates only as short-term estimates. Retention and report changes can shift them substantially.

## Change by report

The **Assembled Pages site budget** in the [December 26 run](https://github.com/mojo-molotov/figatellultimate/actions/runs/51955641374) and [January 2 run](https://github.com/mojo-molotov/figatellultimate/actions/runs/53268361282) gives uncompressed decimal MB. The readings at 13:39:45 and 07:51:19 UTC are 0.965433 weeks apart. The published tree includes shared history once. Root files showed no change at the displayed precision; the Total row comes directly from the budget log, where root files and 0.1 MB rounding account for the 0.1 MB difference from summing the directory rows.

| Directory | Dec 26 MB | Jan 2 MB | MB per week | Share of net growth |
| --- | ---: | ---: | ---: | ---: |
| `ocarina` | 0.0 | 64.8 | 67.12 | 81.7% |
| `ci` | 195.8 | 215.8 | 20.72 | 25.2% |
| `macos` | 73.2 | 78.8 | 5.80 | 7.1% |
| `example` | 2.6 | 4.2 | 1.66 | 2.0% |
| `browsers` | 25.8 | 26.5 | 0.73 | 0.9% |
| `gitflow` | 1.3 | 1.9 | 0.62 | 0.8% |
| `security` | 6.4 | 6.8 | 0.41 | 0.5% |
| `arch-graphs` | 3.1 | 3.2 | 0.10 | 0.1% |
| `packages` | 0.9 | 1.0 | 0.10 | 0.1% |
| `scaffolding` | 5.8 | 5.9 | 0.10 | 0.1% |
| `benchmarks` | 42.5 | 42.5 | 0.00 | 0.0% |
| `conformance` | 2.9 | 2.9 | 0.00 | 0.0% |
| `load` | 0.7 | 0.7 | 0.00 | 0.0% |
| `roadmap` | 0.1 | 0.1 | 0.00 | 0.0% |
| `watch-lab` | 3.0 | 3.0 | 0.00 | 0.0% |
| `lighthouse` | 131.3 | 116.3 | -15.54 | -18.9% |
| `_history` | 4.8 | 5.1 | 0.31 | 0.4% |
| **Total** | 500.3 | 579.6 | 82.14 | 100.0% |

Divide each change by the elapsed weeks for the weekly rate and by 79.3 MB for its share. A negative share offsets growth elsewhere. Zero means no visible change at 0.1 MB precision. For each date, add the remaining capacity divided by the unrounded weekly rate to the January 2 reading, in weeks. The second scenario keeps the entire current site and uses only 14.5 MB of growth over the interval.

To refresh the estimate, compare two successful [reports site runs](../../.github/workflows/reports-site.yml) after the latest change to retention or report membership. Use the assembly logs while available. Each report branch replaces its previous snapshot, and the compressed deployment archive measures a different quantity.
