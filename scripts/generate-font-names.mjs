// Regenerates src/fontNames.json from the .flf files in public/fonts.
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fontsDir = join(root, "public", "fonts");

const names = readdirSync(fontsDir)
  .filter((f) => f.endsWith(".flf"))
  .map((f) => f.slice(0, -4))
  .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

writeFileSync(
  join(root, "src", "fontNames.json"),
  JSON.stringify(names, null, 2) + "\n"
);

console.log(`Wrote ${names.length} font names to src/fontNames.json`);
