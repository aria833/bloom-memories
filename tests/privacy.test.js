import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { stagePublicImages } from "../scripts/public-assets.js";

test("only reviewed images enter the static staging directory", () => {
  const dir = stagePublicImages();
  const files = readdirSync(dir, { recursive: true });
  assert.ok(files.includes("images/sample-yamagata/yamagata_1.webp"));
  assert.ok(files.every(file => file.startsWith("images") && !file.includes("/.")));
  assert.ok(files.every(file => !file.endsWith(".js")));
});

test("no third-party scripts or inline event handlers in application templates", () => {
  const entry = readFileSync("index.html", "utf8");
  assert.match(entry, /script-src 'self'/);
  assert.match(entry, /form-action 'none'/);
  assert.doesNotMatch(entry, /googletagmanager|google-analytics|jsdelivr/);
  for (const file of readdirSync("public/js/chunks")) {
    const source = readFileSync(join("public/js/chunks", file), "utf8");
    assert.doesNotMatch(source, /\son(?:error|load|click|submit)=["']/i, file);
    assert.doesNotMatch(source, /localStorage\.(setItem|getItem)|indexedDB\.open|type="password"/, file);
  }
});
