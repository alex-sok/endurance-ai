// Run node scripts/generate-favicons.mjs after changing app/icon.svg.
// The SVG is the source of truth. Commit the generated files alongside it.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const write = (path, contents) => writeFile(new URL(path, root), contents);
const icon = await readFile(new URL("app/icon.svg", root), "utf8");

// Draw above the target resolution so the small curves antialias cleanly.
function png(svg, size) {
  return sharp(Buffer.from(svg), { density: 72 * Math.max(4, size / 32) })
    .resize(size, size)
    .png()
    .toBuffer();
}

// An ICO has a six-byte header and a 16-byte directory entry per PNG.
function ico(frames) {
  const directory = Buffer.alloc(6 + 16 * frames.size);
  directory.writeUInt16LE(1, 2); // icon
  directory.writeUInt16LE(frames.size, 4);

  let entry = 6;
  let offset = directory.length;
  for (const [size, data] of frames) {
    directory[entry] = directory[entry + 1] = size;
    directory.writeUInt16LE(1, entry + 4); // planes
    directory.writeUInt16LE(32, entry + 6); // bits per pixel
    directory.writeUInt32LE(data.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += data.length;
    entry += 16;
  }
  return Buffer.concat([directory, ...frames.values()]);
}

// Next serves /favicon.ico from app/. Keep the existing public SVG URL too.
await write("public/favicon.svg", icon);
const frames = new Map();
for (const size of [16, 32, 48]) {
  const frame = await png(icon, size);
  frames.set(size, frame);
  await write(`public/favicon/favicon-${size}.png`, frame);
}
await write("app/favicon.ico", ico(frames));

for (const size of [192, 512]) {
  await write(`public/favicon/icon-${size}.png`, await png(icon, size));
}

// Apple and Android apply their own corner masks. Use an opaque square
// and keep the letter inside Android's central 80% safe circle.
const square = icon.replace(/ rx="[^"]+"/, "");
const apple = await png(square, 180);
await write("app/apple-icon.png", apple);
await write("public/apple-touch-icon.png", apple);
const maskable = square.replace("<path ", '<path transform="translate(4 4) scale(.875)" ');
await write("public/favicon/icon-maskable-512.png", await png(maskable, 512));

// Safari's pinned-tab mask takes just the letter in solid black.
const [letter] = icon.match(/<path\b[^>]+\/>/);
await write("public/safari-pinned-tab.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="7 7 50 50">
  ${letter.replace(/fill="[^"]+"/, 'fill="black"')}
</svg>
`);
