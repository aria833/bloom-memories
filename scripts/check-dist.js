import { relative } from "node:path";
import { readFileSync, readdirSync } from "node:fs";
import { images } from "./public-assets.js";

const approved = new Set(["index.html", ...images.map(file => file.slice("public/".length))]);
for (const file of readdirSync("dist", { recursive: true, withFileTypes: true })) {
  if (file.isDirectory()) continue;
  const name = relative("dist", file.parentPath + "/" + file.name).replaceAll("\\", "/");
  if (!file.isFile() || (!approved.has(name) &&
      !/^assets\/[\w-]+\.(?:css|js|woff2?|svg)$/.test(name))) {
    throw new Error("Unexpected file in build output: " + name);
  }
}
const html = readFileSync("dist/index.html", "utf8");
if (/<script[^>]+src=["'](?:https?:)?\/\//i.test(html) ||
    !html.includes("Content-Security-Policy") || !html.includes("no-referrer")) {
  throw new Error("Production HTML violates the privacy policy");
}
