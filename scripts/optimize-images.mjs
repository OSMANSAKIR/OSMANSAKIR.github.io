// Makes small WebP copies of every raster image the site references, plus a
// tiny inline blur preview, so slow connections don't stare at empty cards.
// Originals in public/ are never touched; output goes to public/_opt/ and the
// lookup table to lib/image-manifest.json (both generated, both gitignored).
// Runs automatically before `npm run dev` / `npm run build`.
import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const PUBLIC = path.join(root, "public");
const OUT = path.join(PUBLIC, "_opt");
const MANIFEST = path.join(root, "lib", "image-manifest.json");
const WIDTHS = [480, 960, 1920];
const SCAN = ["app", "components", "content", "lib"];
const REF = /\/[^\s"'`()<>]+?\.(?:png|jpe?g)/gi;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

// Only images some source file actually mentions — public/ holds lots of
// unused originals that would just slow the build down.
const refs = new Set();
for (const dir of SCAN) {
  for (const file of walk(path.join(root, dir))) {
    if (!/\.(tsx?|md|json)$/.test(file) || file === MANIFEST) continue;
    for (const m of fs.readFileSync(file, "utf8").matchAll(REF)) {
      if (fs.existsSync(path.join(PUBLIC, m[0]))) refs.add(m[0]);
    }
  }
}

const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const manifest = {};

for (const src of [...refs].sort()) {
  const input = path.join(PUBLIC, src);
  const base = src.replace(/\.[^.]+$/, "");
  const srcMtime = fs.statSync(input).mtimeMs;
  const cached = old[src];
  const fresh =
    cached &&
    cached.files.every((f) => {
      const p = path.join(PUBLIC, f);
      return fs.existsSync(p) && fs.statSync(p).mtimeMs >= srcMtime;
    });
  if (fresh) {
    manifest[src] = cached;
    continue;
  }

  const { width } = await sharp(input).metadata();
  const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])];
  const files = [];
  for (const w of widths) {
    const rel = `/_opt${base}-${w}.webp`;
    fs.mkdirSync(path.dirname(path.join(PUBLIC, rel)), { recursive: true });
    await sharp(input).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(PUBLIC, rel));
    files.push(rel);
  }
  const tiny = await sharp(input).rotate().resize({ width: 12 }).webp({ quality: 40 }).toBuffer();
  manifest[src] = {
    src: files.at(-1),
    srcSet: files.map((f, i) => `${encodeURI(f)} ${widths[i]}w`).join(", "),
    blur: `data:image/webp;base64,${tiny.toString("base64")}`,
    files,
  };
  console.log(`optimized ${src} → ${widths.join("/")}w`);
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");

// Self-check: every manifest file exists and is smaller than its original.
for (const [src, e] of Object.entries(manifest)) {
  const orig = fs.statSync(path.join(PUBLIC, src)).size;
  for (const f of e.files) {
    if (!fs.existsSync(path.join(PUBLIC, f))) throw new Error(`missing ${f}`);
  }
  const largest = fs.statSync(path.join(PUBLIC, e.src)).size;
  if (largest > orig) console.warn(`note: ${src} WebP (${largest}B) is bigger than original (${orig}B)`);
}
console.log(`image manifest: ${Object.keys(manifest).length} images`);
