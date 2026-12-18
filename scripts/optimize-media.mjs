// Run when source artwork changes. Keep tablet and desktop originals intact.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
for (const [name,width] of [["port",1200],["guides",1120],["models",820],["studio",1080]]) {
  const path = "public/assets/" + name;
  await sharp(path+".webp").resize({width,withoutEnlargement:true})
    .webp({quality:85, effort:6}).toFile(path+"-compact.webp");
}
// CRM and Looking Glass have separately framed mobile films and posters.
for (const name of ["financial-ops", "brain-hero", "margins-hero", "industry-hero"]) {
  const path = "public/assets/" + name;
  await sharp(path+".webp").resize({width:960,withoutEnlargement:true})
    .webp({quality:84, effort:6}).toFile(path+"-compact.webp");
  execFileSync("ffmpeg", [
    "-v","error","-y","-i",path+".mp4","-vf","scale=800:-2:flags=lanczos",
    "-an","-c:v","libx264","-crf","24","-preset","slow","-pix_fmt","yuv420p",
    "-movflags","+faststart",path+"-compact.mp4",
  ]);
}
