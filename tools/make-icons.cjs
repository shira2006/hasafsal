// Regenerates public/icons/* (PWA icons, favicon, Apple icon): the cat looking over the bench, as in Logo.tsx.
// Usage (from the repo root):  npm install --no-save sharp  &&  node tools/make-icons.cjs .
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const repo = process.argv[2];
const out = path.join(repo, "public", "icons");
fs.mkdirSync(out, { recursive: true });

const { cream: CREAM, ink: INK, leaf: LEAF } = JSON.parse(fs.readFileSync(path.join(repo, "src", "theme", "palette.json"), "utf8"));

// The cat and the bench, drawn in a 64x64 square
const DRAWING = `
  <path d="M15 44c-1-16 3-23 8-27L21 5.500l8.500 6.500c2.500-.8 6.500-.8 9 0L47 5.500 45 17c5 4 9 11 8 27Z" fill="${INK}" transform="translate(-2 1)"/>
  <ellipse cx="26" cy="26" rx="4" ry="4.400" fill="#e3b22f"/><ellipse cx="38" cy="26" rx="4" ry="4.400" fill="#e3b22f"/>
  <ellipse cx="26.500" cy="26" rx="1.400" ry="3.500" fill="${INK}"/><ellipse cx="38.500" cy="26" rx="1.400" ry="3.500" fill="${INK}"/>
  <path d="M5 44h54v7H5ZM12 51h7l-1.500 8h-7ZM45 51h7l1.500 8h-7Z" fill="${LEAF}"/>`;

/** `scale` = how much of the square the drawing fills; `radius` = rounded corners, out of 64. */
const icon = (scale, radius) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${radius}" fill="${CREAM}"/>
  <g transform="translate(${32 * (1 - scale)} ${32 * (1 - scale)}) scale(${scale})">${DRAWING}</g>
</svg>`;

async function png(svg, size, file) {
  await sharp(Buffer.from(svg), { density: (72 * size) / 64 }).resize(size, size).png().toFile(path.join(out, file));
  console.log("wrote", file);
}

(async () => {
  await png(icon(0.82, 11), 512, "icon-512.png");
  await png(icon(0.82, 11), 192, "icon-192.png");
  await png(icon(0.62, 0), 512, "icon-maskable-512.png"); // no rounded corners: the system cuts it, and the drawing stays in the safe area
  await png(icon(0.8, 0), 180, "apple-touch-icon.png"); // iOS rounds the corners itself
  fs.writeFileSync(path.join(out, "favicon.svg"), icon(0.94, 12));
  await png(icon(0.94, 12), 32, "favicon-32.png");
  await png(icon(0.94, 12), 48, "favicon-48.png");
})();
