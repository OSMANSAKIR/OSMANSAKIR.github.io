/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for GitHub Pages: `next build` writes plain HTML/CSS/JS to
  // `out/`, no Node server needed. The contact form posts straight to
  // Web3Forms from the browser, so nothing server-side is lost.
  output: "export",
  // Emit `blog/index.html` instead of `blog.html`. GitHub Pages can't serve
  // `blog.html` at /blog when a `blog/` folder (the posts) also exists.
  trailingSlash: true,
  // Lets a local test build write somewhere other than `.next`, so it never
  // clobbers a running `next dev`. CI leaves this unset.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};
export default nextConfig;
