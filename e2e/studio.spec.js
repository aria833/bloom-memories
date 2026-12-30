import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { resolve } from "node:path";

const requests = new WeakMap();
test.beforeEach(async ({ page, baseURL }) => {
  const external = new Set();
  requests.set(page, external);
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL || ["blob:", "data:"].includes(url.protocol)) return route.continue();
    external.add(url.origin);
    return route.abort();
  });
  await page.addInitScript(() => {
    window.policyErrors = [];
    document.addEventListener("securitypolicyviolation", event => {
      window.policyErrors.push(event.violatedDirective);
    });
  });
  await page.goto("/");
  await expect(page.locator(".folio-still")).toBeVisible();
});
test.afterEach(async ({ page }) => {
  expect([...requests.get(page)]).toEqual([]);
  expect(await page.evaluate(() => window.policyErrors)).toEqual([]);
  expect((await page.pageErrors()).map(e => e.message)).toEqual([]);
});

test("guest creates an album, edits, reloads and checks out", async ({ page }) => {
  const click = selector => page.locator(selector).first().click();
  await click(".folio-actions [data-route=studio]");
  await click("[data-select-postcard='1']");
  await click("[data-select-postcard='2']");
  await click("#continueSelection");
  await page.fill("#postcardText", "Snow day");
  await click("#undoCard");
  await expect(page.locator("#postcardText")).toHaveValue("");
  await click("#redoCard");
  await expect(page.locator("#postcardText")).toHaveValue("Snow day");
  await click("[data-decoration]");
  await expect(page.locator("#activePostcardCanvas .postcard-decoration")).toHaveCount(1);
  await click("#finishEditing");
  await click('[data-studio-step="5"]');
  await page.setInputFiles("#coverImageUpload", "public/images/album_2.webp");
  await click(".photo-crop button[value=apply]");
  await expect(page.locator("#removeCoverImage")).toBeVisible();
  await page.reload();
  await expect(page.locator(".cover-book__postcard")).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  await click('[data-studio-step="6"]');
  await click("#previewNext");
  await expect(page.locator(".editor-note")).toHaveText("Snow day");
  await click("#goConfirmPrintBottom");
  await click("#continueAlbumCheckout");
  await expect(page.locator('input[type="password"], input[type="email"]')).toHaveCount(0);
  await click("#enterDemo");
  await expect(page.locator("#checkoutForm input")).toHaveCount(0);
  await page.selectOption("#checkoutCountry", "台灣");
  await expect(page.locator("#checkoutCountry")).toHaveValue("台灣");
  await click("#checkoutPlaceOrder");
  await expect(page).toHaveURL(/#\/order$/);
  await click('main [data-route="account"]');
  await click('[data-account-tab="orders"]');
  await click("[data-view-submitted-book]");
  await click("#showcaseNext");
  await expect(page.locator(".showcase-caption p")).toHaveText("Snow day");
  await expect(page.locator("#showcaseBookPages .postcard-decoration")).toHaveCount(1);
});

test("mobile keyboard, page navigation, locale and zoom", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.click(".folio-still");
  await expect(page.locator("#closeShowcase")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".reader-text")).toBeVisible();
  await page.click("#readLarge");
  await expect(page.locator("#showcaseModal")).toHaveClass(/large-print/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".folio-still")).toBeFocused();
  for (const language of ["en", "ja", "zh-Hant"]) {
    if (!await page.locator("#languageSelect").isVisible()) await page.click("#mobileMenuButton");
    await page.selectOption("#languageSelect",language);
    await expect(page.locator("html")).toHaveAttribute("lang",language);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await page.click(".folio-actions [data-route=studio]");
  await expect(page).toHaveURL(/studio\/select/);
  await page.goBack();
  await expect(page.locator(".folio-still")).toBeVisible();
});

test("shop, bag and navigation history", async ({page}) => {
  await page.click(".desktop-nav [data-route=shop]");
  await page.locator("[data-product-detail]").first().click();
  await page.click("[data-add-cart]");
  await expect(page.locator("#cartCount")).toHaveText("1");
  await page.click(".cart-button");
  await expect(page.locator("#cartCheckout")).toBeVisible();
  await page.goBack();
  await expect(page.locator("[data-add-cart]").first()).toBeVisible();
});

test("accessibility audit", async ({page}) => {
  await page.evaluate(await readFile(resolve("node_modules/axe-core/axe.min.js"), "utf8"));
  for (const target of ["home", ".folio-still", ".folio-actions [data-route=studio]"]) {
    if (target !== "home") await page.click(target);
    await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations === 1).map(a=>a.finished.catch(()=>{}))));
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes.slice(0,6).map(n => [n.target,n.failureSummary])]));
    console.log(target, JSON.stringify(violations));
    if (target === ".folio-still") await page.keyboard.press("Escape");
    expect.soft(violations.filter(v => ["critical", "serious"].includes(v[1]))).toEqual([]);
  }
});

test("demo data is tab scoped and legacy cleanup is explicit", async ({ page, context }) => {
  const load = await page.request.get("/");
  expect(load.headers()["x-frame-options"]).toBe("DENY");
  expect(load.headers()["permissions-policy"]).toContain("geolocation=()");
  expect(load.headers()["referrer-policy"]).toBe("no-referrer");
  await page.evaluate(() => {
    localStorage.setItem("unrelated", "keep");
    localStorage.setItem("postcardBookConcept", JSON.stringify({ loggedIn: true, drafts: [
      { id: "old", title: "Legacy private draft", postcardIds: [1] },
    ] }));
    sessionStorage.setItem("unrelated", "keep");
  });
  await page.reload();
  await page.click(".folio-actions [data-route=studio]");
  const key = "bloom:demo:v2";
  const snapshot = await page.evaluate(k => sessionStorage.getItem(k), key);
  expect(snapshot).not.toContain("Legacy private draft");
  expect(snapshot).not.toMatch(/"(password|email|user|addresses|phone|recipient|token)":/);
  const tab = await context.newPage();
  await tab.goto("/");
  await expect(tab.locator(".folio-still")).toBeVisible();
  expect(await tab.evaluate(k => sessionStorage.getItem(k), key)).toBeNull();
  await tab.close();
  page.once("dialog", d => d.accept());
  await page.click("#clearDemo");
  await expect(page.locator(".folio-still")).toBeVisible();
  expect(await page.evaluate(k => sessionStorage.getItem(k), key)).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem("unrelated"))).toBe("keep");
  await page.click("footer [data-route=privacy]");
  page.once("dialog", d => d.dismiss());
  await page.click("[data-clear-legacy]");
  expect(await page.evaluate(() => localStorage.getItem("postcardBookConcept"))).toContain("Legacy private draft");
  page.once("dialog", d => d.accept());
  await page.click("[data-clear-legacy]");
  await expect(page.locator("#toastContainer")).toContainText("舊版資料已清除");
  expect(await page.evaluate(() => localStorage.getItem("postcardBookConcept"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("unrelated"))).toBe("keep");
});
