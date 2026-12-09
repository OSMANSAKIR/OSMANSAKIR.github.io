// Builds the standalone game for itch.io into dist/itch/ (index.html, game.js,
// style.css, fonts) and zips it as dist/cosmic-hazelnut-itch.zip: upload that
// zip as an HTML game ("This file will be played in the browser"). Also packs the
// GamePix build (same game plus GamePix's SDK) as dist/cosmic-hazelnut-gamepix.zip.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";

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

// The GamePix build: the same files plus GamePix's SDK, loaded before the game.
const gp = "dist/gamepix";
const gpZip = "dist/cosmic-hazelnut-gamepix.zip";
rmSync(gp, { recursive: true, force: true });
cpSync(out, gp, { recursive: true });
const html = readFileSync(`${gp}/index.html`, "utf8").replace('<script src="game.js">', '<script src="https://integration.gamepix.com/sdk/v3/gamepix.sdk.js"></script>\n    <script src="game.js">');
if (!html.includes("gamepix.sdk.js")) throw new Error("GamePix SDK tag not added");
writeFileSync(`${gp}/index.html`, html);
rmSync(gpZip, { force: true });
execFileSync("zip", ["-rq", "../cosmic-hazelnut-gamepix.zip", "."], { cwd: gp });
console.log(`${gpZip}: ${(statSync(gpZip).size / 1024).toFixed(0)} KB`);
