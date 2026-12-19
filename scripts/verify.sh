#!/bin/sh
# Runs `vp pack` once per case and records the generator, the Vite+ notice, and a hash of the emitted declarations.
set -eu
cd "$(dirname "$0")/.."
printf 'case\tgenerator\tindex.d.mts sha256\tVite+ notice\n' > results/verify.tsv
for dir in cases/*/; do
  name=$(basename "$dir")
  log=$(cd "$dir" && DEBUG='rolldown-plugin-dts:options' ./node_modules/.bin/vp pack 2>&1)
  generator=$(printf '%s\n' "$log" | grep -oE "generator: '[a-z]+'" | head -n 1 | cut -d "'" -f 2)
  notice=$(printf '%s\n' "$log" | grep -oE 'Generating declarations.*' || true)
  sha=-
  [ -f "${dir}dist/index.d.mts" ] && sha=$(shasum -a 256 "${dir}dist/index.d.mts" | cut -c 1-16)
  printf '%s\t%s\t%s\t%s\n' "$name" "${generator:--}" "$sha" "${notice:--}" >> results/verify.tsv
done
cat results/verify.tsv
