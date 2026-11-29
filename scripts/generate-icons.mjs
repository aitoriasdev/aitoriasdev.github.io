// Generates the PNG and ICO icons in public/ from public/favicon.svg.
// Run with `yarn icons` after changing the SVG, and commit the output.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const publicDir = new URL("../public/", import.meta.url);
const svg = await readFile(new URL("favicon.svg", publicDir), "utf8");

// iOS and Android mask icons themselves, so those get a full-bleed square.
// The glyph already sits inside the 80% safe zone of a maskable icon.
const fullBleed = svg.replace(/ rx="[\d.]+"/, "");

const png = (source, size) =>
  sharp(Buffer.from(source), { density: (72 * size) / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

/** ICO container with PNG entries (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry); // width
    header.writeUInt8(size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });

  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const outputs = {
  "favicon.ico": ico(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({ size, data: await png(svg, size) })),
    ),
  ),
  "apple-touch-icon.png": await png(fullBleed, 180),
  "icon-192.png": await png(svg, 192),
  "icon-512.png": await png(svg, 512),
  "icon-maskable-512.png": await png(fullBleed, 512),
};

await Promise.all(
  Object.entries(outputs).map(([name, data]) =>
    writeFile(new URL(name, publicDir), data),
  ),
);
process.stdout.write(`Wrote ${Object.keys(outputs).join(", ")} to public/\n`);
