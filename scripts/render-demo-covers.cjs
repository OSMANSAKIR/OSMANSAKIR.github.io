// Renders each demo game's scene to a static 16:9 SVG cover (center crop).
// Re-run after changing a room or the characters:
//   node scripts/render-demo-covers.cjs
const path = require("path");
const Module = require("module");
const root = path.join(__dirname, "..");
const req = Module.createRequire(path.join(root, "package.json"));
const { transform } = req("sucrase");
req("pirates").addHook(
  (code, file) => transform(code, { transforms: ["typescript", "jsx", "imports"], jsxRuntime: "automatic", production: true, filePath: file }).code,
  { exts: [".ts", ".tsx"] }
);
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith("@/")) request = path.join(root, request.slice(2));
  return origResolve.call(this, request, ...rest);
};
const React = req("react");
const { renderToStaticMarkup } = req("react-dom/server");
const COVERS = [
  {
    scene: "components/demos/pd/Scene.tsx",
    props: { youMood: "idle", oppMood: "idle", tally: 0 },
    out: "public/demos/mahkumun-ikilemi-cover.svg",
  },
  {
    scene: "components/demos/pg/Scene.tsx",
    props: { moods: ["idle", "idle", "idle", "idle"], wallets: [120, 160, 200, 140], pot: 45, still: true },
    out: "public/demos/kamu-mali-oyunu-cover.svg",
  },
];

for (const c of COVERS) {
  const Scene = req(path.join(root, c.scene)).default;
  let svg = renderToStaticMarkup(React.createElement(Scene, c.props));
  svg = svg
    .replace(/ style="[^"]*"/g, "")
    .replace(/ class="[^"]*"/g, "")
    .replace(/ aria-hidden="true"/, "")
    .replace(/ preserveAspectRatio="[^"]*"/, "")
    .replace('viewBox="0 0 1600 612"', 'xmlns="http://www.w3.org/2000/svg" viewBox="256 0 1088 612" width="1920" height="1080"');
  const file = path.join(root, c.out);
  require("fs").writeFileSync(file, svg);
  console.log("wrote", c.out, svg.length, "bytes");
}
