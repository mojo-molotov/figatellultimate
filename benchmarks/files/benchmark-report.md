# Benchmark: 2500 generated posts per locale

- **Sequential mean duration**: 591.28 s
- **Repetitions per step**: 3 – 5
- **Runner (next-attribution)**: AMD EPYC 9V74 (4 cores, 15.6 GiB RAM)
- **Runner (pipeline)**: Intel Xeon 6975P-C (4 cores, 15.3 GiB RAM)
- **Runner (profiles)**: AMD EPYC 9V74 (4 cores, 15.6 GiB RAM)
- **V8 profiles**: 10 CPU, 10 heap

- [Overview chart and interactive flame graphs](report)
- [Raw measurements](files/benchmark.json)

## Measurements

| Step | Runs | Mean | Stddev (CV) | Median | IQR | Min – max | Peak memory | Metric | Per-run RSS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| figatellultimate build | 5 | 28.82 s | 1.07 s (3.7%) | 28.77 s | 1.15 s | 27.50 s – 30.28 s | 1881.2 MiB | PSS | 1756.0 MiB ± 43.7 MiB |
| figatellultimate build (--no-workers) | 5 | 39.22 s | 0.71 s (1.8%) | 39.09 s | 0.69 s | 38.46 s – 40.31 s | 1590.0 MiB | PSS | 1566.0 MiB ± 37.1 MiB |
| figatellultimate build (warm, no-op) | 5 | 5.03 s | 0.06 s (1.1%) | 5.02 s | 0.09 s | 4.97 s – 5.10 s | 778.1 MiB | PSS | 786.1 MiB ± 4.3 MiB |
| figatellultimate build (warm, 1-file edit) | 5 | 5.08 s | 0.03 s (0.6%) | 5.07 s | 0.00 s | 5.06 s – 5.13 s | 785.3 MiB | PSS | 801.1 MiB ± 2.5 MiB |
| figatellultimate build (warm, 1 post added) | 5 | 4.92 s | 0.03 s (0.7%) | 4.93 s | 0.04 s | 4.88 s – 4.96 s | 771.6 MiB | PSS | 790.9 MiB ± 12.3 MiB |
| figatellultimate build (warm, 1 component edited) | 5 | 6.85 s | 0.10 s (1.5%) | 6.84 s | 0.14 s | 6.72 s – 6.96 s | 1507.9 MiB | PSS | 1510.6 MiB ± 16.7 MiB |
| figatellultimate build (caches restored, no output) | 5 | 5.59 s | 0.09 s (1.5%) | 5.61 s | 0.11 s | 5.49 s – 5.70 s | 967.9 MiB | PSS | 737.8 MiB ± 22.6 MiB |
| figatellultimate build (without the compiled pages) | 5 | 21.89 s | 0.21 s (1.0%) | 21.88 s | 0.38 s | 21.64 s – 22.10 s | 1970.8 MiB | PSS | 1751.5 MiB ± 70.6 MiB |
| figatellultimate build (without the build cache) | 5 | 10.32 s | 0.11 s (1.1%) | 10.33 s | 0.19 s | 10.18 s – 10.43 s | 1315.4 MiB | PSS | 1337.1 MiB ± 3.2 MiB |
| next typegen | 5 | 5.55 s | 0.80 s (14.4%) | 5.20 s | 0.11 s | 5.12 s – 6.97 s | 1517.8 MiB | PSS | 839.6 MiB ± 314.6 MiB |
| typecheck (tsc) | 5 | 4.81 s | 0.05 s (1.0%) | 4.79 s | 0.06 s | 4.76 s – 4.87 s | 633.8 MiB | PSS | 657.3 MiB ± 1.0 MiB |
| typecheck (tsc, incremental) | 5 | 1.87 s | 0.02 s (0.8%) | 1.87 s | 0.01 s | 1.84 s – 1.89 s | 484.8 MiB | PSS | 506.6 MiB ± 0.6 MiB |
| next build | 5 | 244.24 s | 7.58 s (3.1%) | 244.03 s | 5.06 s | 234.74 s – 255.44 s | 8212.1 MiB | PSS | 6037.4 MiB ± 112.2 MiB |
| next build (warm, no-op) | 3 | 190.09 s | 8.53 s (4.5%) | 191.26 s | 8.47 s | 181.04 s – 197.98 s | 3468.3 MiB | PSS | 1882.6 MiB ± 526.0 MiB |
| figatellultimate search | 5 | 16.99 s | 0.09 s (0.5%) | 17.00 s | 0.11 s | 16.85 s – 17.08 s | 1704.0 MiB | PSS | 723.7 MiB ± 27.4 MiB |

Memory measurement: Linux PSS from smaps_rollup (procfs), process tree; shared pages are proportional.

## What the workers bring

The same cold build, pages compiled by worker threads, then on the main thread only (`--no-workers`). Medians, on the same machine; CPU time adds up every thread. A build that finds its pages in the cache starts no worker.

| Measurement | Without workers | With workers | Difference |
| --- | ---: | ---: | ---: |
| Duration | 39.09 s | 28.77 s | −10.32 s (−26.4%) |
| Speed | 1.0× | 1.4× | +35.9% |
| CPU time | 53.63 s | 62.54 s | +8.91 s (+16.6%) |
| Cores busy on average | 1.4 | 2.2 | n/a |
| Peak memory | 1590.0 MiB | 1881.2 MiB | +291.1 MiB (+18.3%) |

## What the caches save

A cold build starts without any cache; every other row keeps them all but what it names. Medians, each row against the cold step of the same machine.

| Situation | Cold | With the caches | Difference | Speedup | Peak memory |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nothing changed | 28.77 s | 5.02 s | −23.76 s | 5.7× | 1881.2 MiB → 778.1 MiB |
| One post edited | 28.77 s | 5.07 s | −23.70 s | 5.7× | 1881.2 MiB → 785.3 MiB |
| One post added, or removed | 28.77 s | 4.93 s | −23.84 s | 5.8× | 1881.2 MiB → 771.6 MiB |
| One component of the app edited | 28.77 s | 6.84 s | −21.93 s | 4.2× | 1881.2 MiB → 1507.9 MiB |
| A CI that restores the caches, nothing generated yet | 28.77 s | 5.61 s | −23.16 s | 5.1× | 1881.2 MiB → 967.9 MiB |
| Without `.content-collections` | 28.77 s | 21.88 s | −6.89 s | 1.3× | 1881.2 MiB → 1970.8 MiB |
| Without `node_modules/.cache/figatellultimate` | 28.77 s | 10.33 s | −18.44 s | 2.8× | 1881.2 MiB → 1315.4 MiB |
| Typecheck, nothing changed | 4.79 s | 1.87 s | −2.92 s | 2.6× | 633.8 MiB → 484.8 MiB |
| Next build, nothing changed | 244.03 s | 191.26 s | −52.77 s | 1.3× | 8212.1 MiB → 3468.3 MiB |

| Cache | Folder | Size | Files | Time it saves alone |
| --- | ---: | ---: | ---: | ---: |
| Compiled pages | `.content-collections` | 111.7 MiB | 6540 | 16.86 s |
| Reading times and message keys | `node_modules/.cache/figatellultimate` | 1.0 MiB | 2 | 5.32 s |

## Attribution to figatellultimate

Both `next build` and `next build (baseline)` start from a clean `.next/` per run over the same prebuilt `.figatellultimate/`.

| Measurement | With figatellultimate | Baseline | Difference |
| --- | ---: | ---: | ---: |
| Next build duration (median) | 244.03 s | 257.57 s | −13.54 s |
| Next build duration (mean) | 244.24 s | 253.18 s | −8.95 s |
| Standalone cold build + wrapper (median) | 272.80 s | 257.57 s | +15.23 s |
| Next build peak memory | 8212.1 MiB | 7841.2 MiB | +371.0 MiB |

> This run does not tell figatellultimate’s share: the difference is no larger than the two builds’ spread (± 21.24 s).
