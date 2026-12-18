// Run with Node 24 after changing source artwork. Commit the static WebPs
// alongside their originals so standalone builds need no image service.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { sectors, panorama } from "../lib/industry-pages.ts";
import { directoryImage, directoryWidths } from "../lib/directory-images.ts";

await mkdir("public/assets/industry/directory", { recursive: true });
async function generate(slug, kind, input) {
  if (kind === "landscape") {
    // The article and industry hub preserve the original 3:1 panorama.
    await sharp(input).resize({width: 768, withoutEnlargement: true})
      .webp({quality: 84, effort: 6})
      .toFile(`public/assets/industry/${slug}-compact.webp`);
  }
  for (const width of directoryWidths[kind]) {
    // Preserve the same center crop as .landscape's object-fit: cover.
    const height = kind === "landscape" ? Math.round(width / 2.34) : width;
    await sharp(input).resize({ width, height, fit: "cover", position: "centre" })
      .webp({ quality: kind === "landscape" ? 78 : 84, effort: 6 })
      .toFile("public" + directoryImage(slug, kind, width));
  }
}

await generate("freight-brokerage", "landscape", "app/use-cases/freight-brokerage/sierra.webp");
for (const {slug} of sectors) {
  await generate(slug, "landscape", "public" + panorama(slug).url);
  await generate(slug, "model", `public/assets/industry/${slug}-model.webp`);
}
