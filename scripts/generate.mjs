// Writes the same sources as `thousand-functions` in Gugustinette/bundler-benchmark@fd57519e01 (src/generate.ts).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const dir = process.argv[2];
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const exports = [];
for (let i = 1; i <= 1000; i++) {
  const props = Array.from({ length: 50 }, (_, j) => `  prop${j + 1}?: string;\n`).join("");
  writeFileSync(
    `${dir}/function${i}.ts`,
    `interface Options${i} {\n${props}}\n\nexport const myFunction${i} = (options?: Options${i}): void => {\n  console.log('Hello from function ${i}!', options);\n};\n`,
  );
  exports.push(`export * from './function${i}';`);
}
writeFileSync(`${dir}/index.ts`, `${exports.join("\n")}\n`);
