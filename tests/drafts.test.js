import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

function studio() {
  const events = {};
  const label = {};
  const storage = {
    value: JSON.stringify({
      demoActive: true,
      drafts: ["a", "b"].map((id) => ({
        id, title: id, postcardIds: [1], coverImage: "same-image",
      })),
      postcardEdits: [{ id: 1, text: "legacy", decorations: [{ x: 1 }] }],
    }),
    getItem() { return this.value; },
    setItem(key, value) { this.value = value; },
  };
  const app = vm.createContext({
    state: {},
    postcards: [{ id: 1, note: "sample" }],
    document: {
      querySelector: (selector) => selector === "#saveStatus" ? label : null,
      addEventListener() {},
    },
    window: { addEventListener(name, listener) { events[name] = listener; } },
    t: (key) => key,
    sessionStorage: storage,
    structuredClone, setTimeout, clearTimeout,
  });
  for (const file of ["02-core", "03-postcards"]) {
    vm.runInContext(readFileSync(`public/js/chunks/${file}.js`, "utf8"), app);
  }
  app.toast = () => {};
  app.loadLocal();
  return { app, events, label, storage };
}

test("legacy edits remain independent across drafts and reloads", () => {
  const { app, storage } = studio();
  const [first] = app.getSelectedPostcards();
  first.text = "edited";
  first.decorations[0].x = 3;
  app.restoreDraft(app.state.drafts[1]);
  app.saveLocal();
  assert.deepEqual(JSON.parse(storage.value).covers, ["same-image"]);
  app.loadLocal();
  assert.equal(app.state.currentDraftId, "b");
  assert.equal(app.state.coverImage, "same-image");
  const [second] = app.getSelectedPostcards();
  assert.equal(second.text, "legacy");
  assert.equal(second.decorations[0].x, 1);
  app.restoreDraft(app.state.drafts[0]);
  assert.equal(app.getSelectedPostcards()[0].text, "edited");
});

test("pagehide flushes pending writes and a successful retry clears the error", () => {
  const { app, storage, events, label } = studio();
  const write = storage.setItem;
  storage.setItem = () => { throw new Error("quota"); };
  app.scheduleSave();
  assert.match(label.innerHTML, /儲存中/);
  events.pagehide();
  assert.match(label.innerHTML, /儲存失敗/);
  storage.setItem = write;
  app.saveLocal();
  assert.match(label.innerHTML, /已儲存/);
});

test("reordering copies album edits without changing the order", () => {
  const { app } = studio();
  app.MAX_DRAFTS = 3;
  app.render = () => {};
  const order = {
    title: "Trip", postcardIds: [1],
    postcardEdits: { 1: { text: "printed", decorations: [{ x: 2 }] } },
  };
  app.reorderAlbum(order);
  const [card] = app.getSelectedPostcards();
  assert.equal(app.getMemoryText(card), "printed");
  card.decorations[0].x = 4;
  assert.equal(order.postcardEdits[1].decorations[0].x, 2);
  app.reorderAlbum(order);
  assert.equal(app.state.drafts.length, 3);
});

test("signed-out studio cannot resume an account draft", () => {
  const { app } = studio();
  app.state.demoActive = false;
  assert.equal(app.currentDraft(), null);
  app.state.drafts[0].guest = true;
  assert.equal(app.currentDraft().id, "a");
});
