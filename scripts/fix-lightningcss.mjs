import { existsSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";

const source = join(
  process.cwd(),
  "node_modules",
  "lightningcss-darwin-arm64",
  "lightningcss.darwin-arm64.node",
);

const target = join(
  process.cwd(),
  "node_modules",
  "@pandacss",
  "plugin-lightningcss",
  "node_modules",
  "lightningcss",
  "lightningcss.darwin-arm64.node",
);

if (!existsSync(source)) {
  console.warn("Skipping lightningcss fix: source binary not found.");
  process.exit(0);
}

mkdirSync(dirname(target), { recursive: true });
rmSync(target, { force: true });
symlinkSync(source, target);
console.log("Linked Panda lightningcss native binary.");
