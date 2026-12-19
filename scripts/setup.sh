#!/bin/sh
# Generates the sources into every case and installs each case on its own, so `typescript` resolves only where a case installs it.
set -eu
cd "$(dirname "$0")/.."
for dir in cases/*/; do
  node scripts/generate.mjs "${dir}src"
  (cd "$dir" && pnpm install --frozen-lockfile)
done
