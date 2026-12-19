// Turns hyperfine 2 JSON into a table of the median, the min–max, and the difference from `base`.
import { readFileSync } from "node:fs";

const { results } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const ms = (s) => Math.round(s * 1000);
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const rows = results.map(({ name, measurements }) => {
  if (measurements.some((m) => m.exit_code !== 0)) throw new Error(`${name} has a failed run`);
  const times = measurements.map((m) => m.time_wall_clock.value);
  return { name, median: median(times), min: Math.min(...times), max: Math.max(...times) };
});
const base = rows.find((r) => r.name === "base").median;

console.log("| Case | Median | Min–max | Minus base |");
console.log("| --- | ---: | ---: | ---: |");
for (const r of rows) {
  const diff = r.name === "base" ? "—" : `+${ms(r.median - base)} ms`;
  console.log(`| ${r.name} | ${ms(r.median)} ms | ${ms(r.min)}–${ms(r.max)} ms | ${diff} |`);
}
