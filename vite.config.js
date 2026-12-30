import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import { stagePublicImages } from "./scripts/public-assets.js";

const appChunks = [
  "01-data-postcards-01.js",
  "01-data-postcards-02.js",
  "01-data-postcards-03.js",
  "postcard-translations.js",
  "01-data.js",
  "01-data-products.js",
  "02-core.js",
  "03-postcards.js",
  "04-studio-views.js",
  "04-studio-editor.js",
  "04-studio-later.js",
  "05-auth.js",
  "05-product-detail.js",
  "05-related-products.js",
  "05-account.js",
  "05-checkout-forms.js",
  "05-checkout.js",
  "05-order-info.js",
  "05-home.js",
  "05-render-router.js",
  "09-shop-cart-views.js",
  "cover-photos.js",
  "studio-tools.js",
  "navigation.js",
  "06-click-events.js",
  "06-shop-account-events.js",
  "06-studio-events.js",
  "07-form-events.js",
  "07-decoration-events.js",
  "07-header-events.js",
  "08-showcase.js",
  "08-showcase-postcards.js",
  "08-showcase-pages.js",
];

// These legacy scripts share one scope and must initialize in dependency order.
const headers = {
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
};

export default defineConfig({
  publicDir: stagePublicImages(),
  server: {
    host: "127.0.0.1",
    headers,
    fs: {
      deny: ["**/.env", "**/.env.*", "**/*.{pem,crt,p12,pfx,key,jks,log,env}", "**/.git/**",
        "**/.private-originals/**", "**/.npmrc", "**/.ssh/**", "**/.aws/**",
        "**/credentials*.json", "**/secrets*.{json,yml,yaml}", "**/public/**"],
    },
  },
  preview: { host: "127.0.0.1", headers },
  base: "/",
  plugins: [{
    name: "album-app",
    resolveId(id) {
      if (id === "virtual:album-app") return "\0" + id;
    },
    load(id) {
      if (id !== "\0virtual:album-app") return;
      return appChunks.map((name) => {
        const file = resolve("public/js/chunks", name);
        this.addWatchFile(file);
        return readFileSync(file, "utf8");
      }).join("\n;\n");
    },
  }],
});
