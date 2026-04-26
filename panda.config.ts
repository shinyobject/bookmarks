import { defineConfig } from "@pandacss/dev";
import presetPanda from "@pandacss/preset-panda";

export default defineConfig({
  include: ["./client/src/**/*.{ts,tsx,js,jsx}"],
  exclude: [],
  outdir: "styled-system",
  jsxFramework: "react",
  presets: [presetPanda],
});
