import { readFileSync, realpathSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { tmpdir } from "node:os";

// Only these reviewed images may enter the static directory. Vite must never
// recursively copy public/ (including local scripts and hidden files).
export const images = readFileSync(new URL("./public-images.txt", import.meta.url), "utf8")
  .trim().split(/\r?\n/).map(file => {
    if (!/^public\/images\/(?:[\w-]+\/)*[\w-]+\.webp$/.test(file) &&
        file !== "public/images/bloom-memories-mark.svg") {
      throw new Error("Invalid image manifest entry");
    }
    return file;
  });

export function stagePublicImages() {
  const dir = mkdtempSync(resolve(tmpdir(), "bloom-static-"));
  process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
  for (const file of images) {
    const source = resolve(file);
    if (realpathSync(source) !== source) throw new Error("Image symlinks are not allowed");
    const dest = resolve(dir, file.slice("public/".length));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(source, dest);
  }
  return dir;
}
