# vp pack declaration generator benchmark

This repository times `vp pack` in `vite-plus@1.11.1` (tsdown 0.23.10) with each declaration generator it can select: Oxc, tsrs, TypeScript Go (tsgo), and the classic TypeScript compiler (tsc). The sources are the `thousand-functions` project of [Gugustinette/bundler-benchmark](https://github.com/Gugustinette/bundler-benchmark) (1,000 files, each with an interface of 50 optional properties and one exported function). [`scripts/generate.mjs`](./scripts/generate.mjs) writes the same files as its `src/generate.ts` at `fd57519e01`.

## Cases

Each case in [`cases/`](./cases) is a separate pnpm project, so `typescript` resolves only where the case installs it.

| Case | tsconfig `isolatedDeclarations` | `typescript` | `pack.dts` | Generator |
| --- | --- | --- | --- | --- |
| base | not set | not installed | `false` | none |
| oxc | `true` | not installed | `true` | Oxc |
| tsrs | not set | not installed | `true` | tsrs 7.1.0-rc.5, selected by Vite+ |
| tsrs-explicit | not set | 7.1.2 | `{ generator: "tsrs" }` | tsrs 7.1.0-rc.5 |
| tsgo-7.1.1-rc | not set | 7.1.1-rc | `true` | tsgo |
| tsgo-7.1.2 | not set | 7.1.2 | `true` | tsgo |
| tsc-6.0.3 | not set | 6.0.3 | `true` | tsc |

[`scripts/verify.sh`](./scripts/verify.sh) records the generator from the `rolldown-plugin-dts:options` debug log, the notice that Vite+ prints, and a hash of `dist/index.d.mts` in [`results/verify.tsv`](./results/verify.tsv). Every generator emitted the same `index.d.mts`.

tsrs 7.1.0-rc.5 is a port of TypeScript 7.1.1-rc, so `tsgo-7.1.1-rc` compares the same TypeScript version and `tsgo-7.1.2` shows the release that `npm i typescript` installs today.

## Latest result

Measured on 2026-12-19 on Apple M4, macOS 27.0.1, Node v26.15.1, with hyperfine 2.0.0 (2 warmups, 10 runs) by [`scripts/bench.sh`](./scripts/bench.sh). Time is the median with min–max of the whole `vp pack`, including Node startup, config loading, and the JavaScript bundle. "Minus base" is the median minus the median of `base`:

| Case | Median | Min–max | Minus base |
| --- | ---: | ---: | ---: |
| base | 177 ms | 174–191 ms | — |
| oxc | 573 ms | 563–583 ms | +396 ms |
| tsrs | 728 ms | 692–824 ms | +552 ms |
| tsgo-7.1.1-rc | 796 ms | 774–811 ms | +619 ms |
| tsgo-7.1.2 | 809 ms | 791–874 ms | +633 ms |
| tsc-6.0.3 | 1271 ms | 1262–1301 ms | +1094 ms |

The raw measurements are in [`results/hyperfine.json`](./results/hyperfine.json).

## Notes

- "Minus base" also includes bundling the 1,000 declaration files into one, which every generator shares. Compare the generators by the difference in milliseconds, not by ratios.
- Every exported function has explicit types, so no generator needs to infer types. This is light work for tsrs, tsgo, and tsc, and the identical output does not show that the generators always emit the same declarations.
- Memory is not reported. tsgo and tsrs run as separate native processes, and hyperfine's peak RSS does not add them to the Node process.
- An earlier run in a scratch directory, with `isolatedDeclarations: false` written in the tsconfig of the non-Oxc cases, gave medians 4–90 ms higher (the most for Oxc) in the same order.

## Reproduce

Requires Node, pnpm, and Nix (`bench.sh` runs hyperfine with `nix shell nixpkgs#hyperfine`).

```sh
scripts/setup.sh
scripts/verify.sh
scripts/bench.sh
```
