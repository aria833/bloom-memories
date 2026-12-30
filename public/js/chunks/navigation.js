const studioSteps = ["", "start", "select", "edit", "arrange", "cover", "preview", "print"];
const destinations = new Set(["home", "shop", "cart", "account", "auth", "product",
  "faq", "shipping", "contact", "privacy", "about", "studio", "checkout", "order"]);
let previousPath = "";
let navigating = false;

function words(zh, en, ja) {
  return ({ en, ja })[state.language] || zh;
}

function startGuestAlbum() {
  const existing = state.drafts.find((draft) => draft.guest && draft.status !== "submitted");
  if (existing) return restoreDraft(existing);
  const title = words("我的旅行相冊", "My travel album", "私の旅アルバム");
  const draft = {
    id: `draft-${Date.now()}`, guest: true, title, coverTitle: title, coverStyle: "white",
    postcardIds: [], lastStep: 2, updatedAt: new Date().toISOString(),
  };
  state.drafts.unshift(draft);
  restoreDraft(draft);
  saveLocal();
}

function readLocation() {
  navigating = true;
  if (document.querySelector("#showcaseModal.show")) closeShowcaseModal();
  const [route, detail] = location.hash.slice(2).split("/");
  state.route = destinations.has(route) ? route : "home";
  if (state.route === "studio") {
    if (!state.demoActive && !currentDraft()) startGuestAlbum();
    const step = studioSteps.indexOf(detail);
    state.step = !currentDraft() ? 1 : step > 0 ? step : currentDraft().lastStep || 2;
    if (state.step > 2 && !state.selectedIds.length) state.step = 2;
  } else if (state.route === "product") {
    const product = products.find((p) => String(p.id) === detail);
    if (product) state.currentProductId = product.id;
    else state.route = "shop";
  } else if (["account", "order", "checkout"].includes(state.route) && !state.demoActive) {
    state.returnTo = state.route === "order" ? "account" : state.route;
    state.route = "auth";
  } else if (state.route === "order" && !state.order) state.route = "account";
  if (state.route === "checkout") {
    if (state.checkoutKind === "album" && !currentDraft()?.postcardIds?.length) {
      state.route = state.order ? "order" : "home";
    } else if (state.checkoutKind !== "album" && !state.cart.length) state.route = "cart";
  }
  if (["shipping", "faq"].includes(route)) state.infoPage = route;
  render();
  navigating = false;
}

function syncLocation() {
  const path = state.route === "studio" ? "studio/" + studioSteps[state.step]
    : state.route === "product" ? "product/" + state.currentProductId
    : state.route === "faq" && state.infoPage === "shipping" ? "shipping" : state.route;
  const hash = path === "home" ? "" : "#/" + path;
  if (location.hash !== hash) {
    history[navigating ? "replaceState" : "pushState"]({}, "", location.pathname + location.search + hash);
  }
  const changed = path !== previousPath;
  previousPath = path;
  main.dataset.page = state.route;
  main.dataset.step = state.route === "studio" ? state.step : "";
  return changed;
}

function finishNavigation(changed) {
  if (!changed) return;
  if (mobileMenuButton.getAttribute("aria-expanded") === "true") {
    mobileNav.classList.add("d-none");
    mobileMenuButton.setAttribute("aria-expanded", "false");
    mobileMenuButton.dataset.i18n = "開啟導覽選單";
    mobileMenuButton.ariaLabel = t("開啟導覽選單");
    mobileMenuButton.innerHTML = '<i class="bi bi-list"></i>';
  }
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    main.animate([{ opacity: 0.5, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
      { duration: 240, easing: "ease-out" });
  }
}
window.addEventListener("hashchange", readLocation);

let showcaseTrigger;
function bindReader(modal) {
  const stage = modal.querySelector(".showcase-book-stage");
  const controls = modal.querySelector(".showcase-modal-controls");
  controls.insertAdjacentHTML("beforebegin", `
    <div class="reader-tools">
      <input type="range" min="0" step="1" id="jumpPage">
      <button type="button" class="icon-button" id="readLarge" aria-pressed="false"><i class="bi bi-zoom-in"></i></button>
      ${modal.requestFullscreen ? '<button class="icon-button" id="expandBook"><i class="bi bi-fullscreen"></i></button>' : ""}
    </div>`);
  modal.querySelector("#jumpPage").oninput = (e) =>
    turnShowcasePage(Number(e.target.value) - state.albumShowcaseIndex);
  modal.querySelector("#readLarge").onclick = (e) => {
    const active = modal.classList.toggle("large-print");
    e.currentTarget.setAttribute("aria-pressed", String(active));
  };
  const expand = modal.querySelector("#expandBook");
  if (expand) expand.onclick = async () => {
    try {
      if (document.fullscreenElement === modal) await document.exitFullscreen();
      else await modal.requestFullscreen();
    } catch { expand.hidden = true; }
  };
  modal.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const items = [...modal.querySelectorAll("button:enabled, input")].filter((el) => el.offsetWidth);
    const first = items[0], last = items.at(-1);
    if (event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
  bindSwipe(stage, turnShowcasePage);
}

function bindSwipe(stage, turn) {
  let start;
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest("button")) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (e.pointerId !== start?.id || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const delta = Math.max(-18, Math.min(18, (e.clientX - start.x) / 9));
    stage.style.transform = `perspective(1000px) rotateY(${delta}deg)`;
  };
  stage.onpointercancel = () => { start = null; stage.style.transform = ""; };
  stage.onpointerup = (e) => {
    if (start?.id !== e.pointerId) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    stage.onpointercancel();
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.3)) turn(dx < 0 ? 1 : -1);
  };
}

function updateReader(modal, idx, max) {
  applyI18n(modal);
  const range = modal.querySelector("#jumpPage");
  range.max = max;
  range.value = idx;
  range.setAttribute("aria-label", words("跳至頁面", "Jump to page", "ページ移動"));
  range.setAttribute("aria-valuetext", `${idx + 1} / ${max + 1}`);
  modal.querySelector("#closeShowcase").ariaLabel = words("關閉","Close","閉じる");
  modal.querySelector("#readLarge").ariaLabel = words("放大閱讀","Large print","拡大表示");
  const expand = modal.querySelector("#expandBook");
  if (expand) expand.ariaLabel = words("全螢幕","Full screen","全画面");
  if (!modal.contains(document.activeElement) || document.activeElement.disabled)
    modal.querySelector("#closeShowcase").focus({preventScroll: true});
}

main.addEventListener("pointermove", (e) => {
  const still = e.target.closest(".folio-still");
  if (!still || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = still.getBoundingClientRect();
  still.style.setProperty("--tilt", ((e.clientX - rect.left) / rect.width - .5) * 12 + "deg");
  still.style.setProperty("--lift", ((e.clientY - rect.top) / rect.height - .5) * -12 + "deg");
});

function readingCopy(card, sample = false) {
  if (!card) return "";
  const copy = sample ? getShowcasePostcardText(card, "note") : getMemoryText(card);
  const place = getPostcardFieldText(card, "place");
  return `<div class="reader-text"><strong>${escapeHTML(place)}</strong>${card.includeDate === false ? "" : `<small>${escapeHTML(card.date)}</small>`}${copy ? `<p>${escapeHTML(copy)}</p>` : ""}</div>`;
}
