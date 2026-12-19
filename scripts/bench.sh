#!/bin/sh
# Times the whole `vp pack` for each declaration generator. `base` builds without declarations.
set -eu
cd "$(dirname "$0")/.."
set --
for name in base oxc tsrs tsgo-7.1.1-rc tsgo-7.1.2 tsc-6.0.3; do
  set -- "$@" -n "$name" "cd cases/$name && ./node_modules/.bin/vp pack"
done
nix shell nixpkgs#hyperfine -c hyperfine --shell=sh --warmup 2 --runs 10 --export-json results/hyperfine.json "$@"
node scripts/summary.mjs results/hyperfine.json > results/summary.md
cat results/summary.md
