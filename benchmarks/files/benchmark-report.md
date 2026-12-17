# Benchmark: 2500 generated posts per locale

- **Sequential mean duration**: 608.08 s
- **Repetitions per step**: 3 – 5
- **Runner (next-attribution)**: AMD EPYC 9V74 (4 cores, 15.6 GiB RAM)
- **Runner (pipeline)**: AMD EPYC 7763 (4 cores, 15.6 GiB RAM)
- **Runner (profiles)**: Intel Xeon 6975P-C (4 cores, 15.3 GiB RAM)
- **V8 profiles**: 10 CPU · 10 heap

- [Overview chart and interactive flame graphs](report)
- [Raw measurements](files/benchmark.json)

## Measurements

| Step | Runs | Mean | Stddev (CV) | Median | IQR | Min – max | Peak memory | Metric | Per-run RSS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| figatellultimate build | 5 | 46.28 s | 0.73 s (1.6%) | 46.04 s | 0.63 s | 45.72 s – 47.49 s | 1795.2 MiB | PSS | 1692.7 MiB ± 32.5 MiB |
| figatellultimate build (--no-workers) | 5 | 59.92 s | 0.75 s (1.2%) | 59.71 s | 0.17 s | 59.27 s – 61.21 s | 1605.6 MiB | PSS | 1519.0 MiB ± 42.3 MiB |
| figatellultimate build (warm, no-op) | 5 | 7.97 s | 0.05 s (0.6%) | 7.99 s | 0.03 s | 7.89 s – 8.01 s | 753.2 MiB | PSS | 769.4 MiB ± 5.1 MiB |
| figatellultimate build (warm, 1-file edit) | 5 | 8.23 s | 0.06 s (0.7%) | 8.21 s | 0.07 s | 8.17 s – 8.32 s | 770.1 MiB | PSS | 789.1 MiB ± 9.7 MiB |
| figatellultimate build (warm, 1 post added) | 5 | 8.05 s | 0.11 s (1.4%) | 8.04 s | 0.09 s | 7.96 s – 8.23 s | 759.1 MiB | PSS | 751.2 MiB ± 13.4 MiB |
| figatellultimate build (warm, 1 component edited) | 5 | 10.98 s | 0.16 s (1.5%) | 10.91 s | 0.27 s | 10.82 s – 11.18 s | 1377.1 MiB | PSS | 1376.1 MiB ± 14.3 MiB |
| figatellultimate build (caches restored, no output) | 5 | 9.72 s | 0.11 s (1.1%) | 9.68 s | 0.08 s | 9.60 s – 9.88 s | 929.2 MiB | PSS | 733.5 MiB ± 20.8 MiB |
| figatellultimate build (without the compiled pages) | 5 | 37.07 s | 0.70 s (1.9%) | 36.91 s | 1.07 s | 36.36 s – 37.98 s | 1850.8 MiB | PSS | 1701.7 MiB ± 24.3 MiB |
| figatellultimate build (without the build cache) | 5 | 16.24 s | 0.07 s (0.4%) | 16.22 s | 0.01 s | 16.17 s – 16.36 s | 1254.3 MiB | PSS | 1278.5 MiB ± 3.7 MiB |
| next typegen | 5 | 9.03 s | 1.24 s (13.7%) | 8.50 s | 0.05 s | 8.43 s – 11.24 s | 1382.8 MiB | PSS | 809.3 MiB ± 265.9 MiB |
| typecheck (tsc) | 5 | 6.56 s | 0.08 s (1.2%) | 6.56 s | 0.05 s | 6.45 s – 6.66 s | 576.4 MiB | PSS | 600.2 MiB ± 1.3 MiB |
| typecheck (tsc, incremental) | 5 | 2.73 s | 0.06 s (2.1%) | 2.72 s | 0.11 s | 2.68 s – 2.80 s | 442.6 MiB | PSS | 466.7 MiB ± 9.3 MiB |
| next build | 5 | 214.66 s | 9.26 s (4.3%) | 214.78 s | 11.31 s | 204.21 s – 227.57 s | 8071.1 MiB | PSS | 6147.1 MiB ± 351.5 MiB |
| next build (warm, no-op) | 3 | 154.12 s | 4.62 s (3.0%) | 153.08 s | 4.53 s | 150.12 s – 159.18 s | 3204.4 MiB | PSS | 2065.9 MiB ± 608.1 MiB |
| figatellultimate search | 5 | 16.51 s | 0.13 s (0.8%) | 16.50 s | 0.10 s | 16.35 s – 16.70 s | 1684.0 MiB | PSS | 724.3 MiB ± 6.3 MiB |

Memory measurement: Linux PSS from smaps_rollup (procfs), process tree; shared pages are proportional.

## What the workers bring

The same cold build, pages compiled by worker threads, then on the main thread only (`--no-workers`). Medians, on the same machine; CPU time adds up every thread. A build that finds its pages in the cache starts no worker.

| Measurement | Without workers | With workers | Difference |
| --- | ---: | ---: | ---: |
| Duration | 59.71 s | 46.04 s | −13.67 s (−22.9%) |
| Speed | 1.0× | 1.3× | +29.7% |
| CPU time | 77.37 s | 96.92 s | +19.55 s (+25.3%) |
| Cores busy on average | 1.3 | 2.1 | — |
| Peak memory | 1605.6 MiB | 1795.2 MiB | +189.6 MiB (+11.8%) |

## What the caches save

A cold build starts without any cache; every other row keeps them all but what it names. Medians, each row against the cold step of the same machine.

| Situation | Cold | With the caches | Difference | Speedup | Peak memory |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nothing changed | 46.04 s | 7.99 s | −38.05 s | 5.8× | 1795.2 MiB → 753.2 MiB |
| One post edited | 46.04 s | 8.21 s | −37.83 s | 5.6× | 1795.2 MiB → 770.1 MiB |
| One post added, or removed | 46.04 s | 8.04 s | −38.00 s | 5.7× | 1795.2 MiB → 759.1 MiB |
| One component of the app edited | 46.04 s | 10.91 s | −35.13 s | 4.2× | 1795.2 MiB → 1377.1 MiB |
| A CI that restores the caches, nothing generated yet | 46.04 s | 9.68 s | −36.36 s | 4.8× | 1795.2 MiB → 929.2 MiB |
| Without `.content-collections` | 46.04 s | 36.91 s | −9.12 s | 1.2× | 1795.2 MiB → 1850.8 MiB |
| Without `node_modules/.cache/figatellultimate` | 46.04 s | 16.22 s | −29.81 s | 2.8× | 1795.2 MiB → 1254.3 MiB |
| Typecheck, nothing changed | 6.56 s | 2.72 s | −3.85 s | 2.4× | 576.4 MiB → 442.6 MiB |
| Next build, nothing changed | 214.78 s | 153.08 s | −61.71 s | 1.4× | 8071.1 MiB → 3204.4 MiB |

| Cache | Folder | Size | Files | Time it saves alone |
| --- | ---: | ---: | ---: | ---: |
| Compiled pages | `.content-collections` | 111.4 MiB | 6540 | 28.93 s |
| Reading times and message keys | `node_modules/.cache/figatellultimate` | 1.0 MiB | 2 | 8.24 s |

## Attribution to figatellultimate

Both `next build` and `next build (baseline)` start from a clean `.next/` per run over the same prebuilt `.figatellultimate/`.

| Measurement | With figatellultimate | Baseline | Difference |
| --- | ---: | ---: | ---: |
| Next build duration (median) | 214.78 s | 207.77 s | +7.01 s |
| Next build duration (mean) | 214.66 s | 208.82 s | +5.84 s |
| Standalone cold build + wrapper (median) | 260.82 s | 207.77 s | +53.05 s |
| Next build peak memory | 8071.1 MiB | 7712.8 MiB | +358.3 MiB |

> This run does not tell figatellultimate’s share: the difference is no larger than the two builds’ spread (± 13.43 s).
