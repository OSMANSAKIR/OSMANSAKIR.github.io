// Builds the standalone game for itch.io into dist/itch/ (index.html, game.js,
// style.css, fonts) and zips it as dist/cosmic-hazelnut-itch.zip: upload that
// zip as an HTML game ("This file will be played in the browser").
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, statSync } from "node:fs";

const out = "dist/itch";
const zip = "dist/cosmic-hazelnut-itch.zip";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
  entryPoints: ["itch/main.tsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  outfile: `${out}/game.js`,
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { "next/font/google": "./itch/next-font.ts" },
  logLevel: "warning",
});
execFileSync("node_modules/.bin/tailwindcss", ["-c", "itch/tailwind.config.cjs", "-i", "itch/style.css", "-o", `${out}/style.css`, "--minify"], { stdio: "inherit" });
cpSync("itch/index.html", `${out}/index.html`);
cpSync("itch/fonts", `${out}/fonts`, { recursive: true });

rmSync(zip, { force: true });
execFileSync("zip", ["-rq", "../cosmic-hazelnut-itch.zip", "."], { cwd: out });
console.log(`${zip}: ${(statSync(zip).size / 1024).toFixed(0)} KB`);
