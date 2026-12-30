/** Return a product field in the currently selected language. */
function getProductText(product, key) {
  if (!product) return "";
  const language = state.language || "zh-Hant";
  const translations = product.translations || {};
  const localized =
    translations[language] ||
    translations[language.replace("-", "_")] ||
    translations[language.split("-")[0]] ||
    {};
  return localized[key] ?? product[key] ?? "";
}

function escapeHTML(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

function money(value) {
  const currency = getCurrency();
  const rates = { JPY: 1, TWD: 0.215, USD: 0.0067 };
  const amount = Number(value) * rates[currency];

  // 台幣無條件捨去小數部分
  const displayAmount = currency === "TWD" ? Math.floor(amount) : amount;

  const locale =
    getLocale() === "ja" ? "ja-JP" : getLocale() === "en" ? "en-US" : "zh-TW";

  const formattedAmount = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === "JPY" || currency === "TWD" ? 0 : 2,
  }).format(displayAmount);

  const currencySymbols = {
    JPY: "¥",
    TWD: "NT$",
    USD: "$",
  };

  const symbol = currencySymbols[currency] ?? "¥";

  return `${symbol}${formattedAmount}`;
}

function currentDraft() {
  return (
    state.drafts.find(
      (draft) =>
        draft.id === state.currentDraftId && (state.demoActive || draft.guest) && draft.status !== "submitted",
    ) || null
  );
}

function toast(message, title = "提醒") {
  const container = document.querySelector("#toastContainer");
  const element = document.createElement("div");
  element.className = "toast show surface border-0 feedback-toast";
  element.setAttribute("role", "status");
  // Translate both fixed and interpolated messages through the same phrase matcher.
  const translatedTitle = localizeHTML(escapeHTML(title));
  const translatedMessage = localizeHTML(escapeHTML(message));
  const closeLabel =
    getLocale() === "en" ? "Close" : getLocale() === "ja" ? "閉じる" : "關閉";
  element.innerHTML = `<div class="d-flex"><div class="toast-body"><strong class="d-block mb-1">${translatedTitle}</strong>${translatedMessage}</div><button type="button" class="btn-close me-3 m-auto" aria-label="${closeLabel}"></button></div>`;
  container.append(element);
  element
    .querySelector(".btn-close")
    .addEventListener("click", () => element.remove());
  window.setTimeout(() => element.remove(), 4000);
}

function setRoute(route) {
  if (
    ["account", "checkout"].includes(route) &&
    !state.demoActive
  ) {
    state.returnTo = route;
    state.route = "auth";
  } else {
    state.route = route;
  }
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setStep(step) {
  state.step = Math.max(1, Math.min(7, step));
  if (state.step === 6) state.previewDirection = "none";
  const draft = currentDraft();
  if (draft) draft.lastStep = state.step;
  saveLocal();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const DEMO_KEY = "bloom:demo:v2";
let endingDemo = false;
let saveTimer;
let saveFailed = false;

function saveStatusHTML() {
  if (saveFailed) return t("儲存失敗，請檢查瀏覽器儲存空間後重試。");
  if (saveTimer) return t("儲存中…");
  return '<i class="bi bi-check-circle-fill"></i> ' + t("已儲存");
}

function scheduleSave() {
  const pending = Boolean(saveTimer);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveLocal, 300);
  if (!pending) updateSaveLabel();
}

function flushSave() {
  if (saveTimer) saveLocal();
}

window.addEventListener("pagehide", flushSave);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flushSave();
});

function saveLocal() {
  if (endingDemo) return false;
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    const snapshot = {
      drafts: state.drafts,
      checkoutKind: state.checkoutKind,
      checkoutCountry: state.checkoutCountry,
      currentDraftId: state.currentDraftId,
      cart: state.cart,
      wishlist: state.wishlist,
      demoActive: state.demoActive,
      order: state.order,
      orders: state.orders || [],
      language: state.language,
      currency: state.currency,
      gift: state.gift,
      giftWrap: state.giftWrap,
      ribbon: state.ribbon,
      giftMessage: state.giftMessage,
      albumPrintQty: state.albumPrintQty,
      authorName: state.authorName,
      coverImage: state.coverImage || "",
      completedDate: state.completedDate,
      printDate: state.printDate,
      addOnIds: state.addOnIds,
    };
    // Store identical JPEG data once across drafts, orders and active state.
    const covers = [];
    const json = JSON.stringify({ ...snapshot, covers }, (key, value) => {
      if (key !== "coverImage" || !value) return value;
      const index = covers.indexOf(value);
      return index < 0 ? covers.push(value) - 1 : index;
    });
    sessionStorage.setItem(DEMO_KEY, json);
    saveFailed = false;
  } catch (error) {
    if (!saveFailed) toast(t("儲存失敗，請檢查瀏覽器儲存空間後重試。"));
    saveFailed = true;
    console.warn("Tab storage unavailable.");
  }
  updateSaveLabel();
  return !saveFailed;
}

function loadLocal() {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(DEMO_KEY) || "null",
    );
    if (saved) {
      state.drafts = saved.drafts || [];
      const legacy = new Map((saved.postcardEdits || []).map(({ id, ...edit }) => [id, edit]));
      for (const [id, edit] of legacy) {
        if (edit.text === getPostcardById(id)?.note) delete edit.text;
      }
      for (const item of [saved, ...state.drafts, ...(saved.orders || []), saved.order]) {
        if (!item) continue;
        if (typeof item.coverImage === "number") {
          item.coverImage = saved.covers?.[item.coverImage] ?? "";
        }
        if (legacy.size && item.postcardIds && !item.postcardEdits) {
          item.postcardEdits = Object.fromEntries(item.postcardIds
            .filter((id) => legacy.has(id))
            .map((id) => [id, structuredClone(legacy.get(id))]));
        }
      }
      state.cart = saved.cart || [];
      state.wishlist = saved.wishlist || [];
      state.demoActive = Boolean(saved.demoActive);
      state.checkoutKind = saved.checkoutKind || "general";
      state.checkoutCountry = saved.checkoutCountry || "日本";
      state.order = saved.order || null;
      state.orders = saved.orders || (saved.order ? [saved.order] : []);
      state.language = saved.language || state.language;
      state.currency = saved.currency || state.currency;
      state.gift = Boolean(saved.gift);
      state.giftWrap = Boolean(saved.giftWrap);
      state.ribbon = Boolean(saved.ribbon);
      state.giftMessage = saved.giftMessage || "";
      state.albumPrintQty = saved.albumPrintQty || 1;
      state.authorName = saved.authorName || "";
      state.coverImage = saved.coverImage || "";
      state.completedDate = saved.completedDate || state.completedDate;
      state.printDate = saved.printDate || "";
      state.addOnIds = saved.addOnIds || [];
      const active = state.drafts.filter((draft) => draft.status !== "submitted");
      const draft = active.find((item) => item.id === saved.currentDraftId) ?? active[0];
      if (draft && (state.demoActive || draft.guest)) restoreDraft(draft);
    }
  } catch (error) {
    console.warn("Could not restore demo data.");
  }
}

function restoreDraft(draft) {
  state.currentDraftId = draft.id;
  state.isCreatingDraft = false;
  state.selectedIds = [...draft.postcardIds];
  state.coverTitle = draft.coverTitle ?? draft.title;
  state.coverSubtitle = draft.coverSubtitle ?? "";
  state.coverStyle = draft.coverStyle ?? "white";
  state.coverImage = draft.coverImage ?? "";
  state.authorName = draft.authorName ?? "";
  state.completedDate = draft.completedDate ?? new Date().toISOString().slice(0, 10);
  state.printDate = draft.printDate ?? "";
  state.step = draft.lastStep || 2;
  state.editorIndex = 0;
  state.previewIndex = 0;
  state.selectedDecorationId = null;
}

function updateSaveLabel() {
  const label = document.querySelector("#saveStatus");
  if (label) label.innerHTML = saveStatusHTML();
  updateCartCount();
}

function updateCartCount(animate = false) {
  const count = document.querySelector("#cartCount");
  if (count) {
    const total = state.cart.reduce((sum, item) => sum + item.qty, 0);
    count.textContent = total;
    if (animate) {
      count.classList.remove("cart-pop");
      void count.offsetWidth;
      count.classList.add("cart-pop");
    }
  }
}

function syncDraft() {
  const draft = currentDraft();
  if (!draft) return;
  draft.postcardIds = [...state.selectedIds];
  draft.coverStyle = state.coverStyle;
  draft.coverTitle = state.coverTitle;
  draft.coverSubtitle = state.coverSubtitle;
  draft.coverImage = state.coverImage || "";
  draft.authorName = state.authorName;
  draft.completedDate = state.completedDate;
  draft.printDate = state.printDate;
  draft.lastStep = state.step;
  draft.updatedAt = new Date().toISOString();
  saveLocal();
}

function enterWorkspace(destination) {
  state.returnTo = destination;
  state.route = "auth";
  render();
}

function reorderAlbum(order) {
  if (!order?.postcardIds?.length || order.type === "general") {
    return toast("這筆訂單沒有相冊資料可供再次下單。");
  }
  if (state.drafts.filter((draft) => draft.status !== "submitted").length >= MAX_DRAFTS) {
    return toast("草稿數量已達上限");
  }
  state.order = order;
  state.drafts = state.drafts.filter((d) => d.status !== "submitted");
  const draft = {
    id: `draft-${Date.now()}`,
    title: `${order.title}（再次印製）`,
    postcardIds: [...order.postcardIds],
    postcardEdits: structuredClone(order.postcardEdits ?? {}),
    authorName: order.authorName,
    completedDate: order.completedDate,
    printDate: order.printDate,
    coverTitle: order.coverTitle || order.title,
    coverSubtitle: order.coverSubtitle || "",
    coverStyle: order.coverStyle || "white",
    coverImage: order.coverImage || "",
    lastStep: 6,
    updatedAt: new Date().toISOString(),
  };
  state.drafts.unshift(draft);
  restoreDraft(draft);
  saveLocal();
  state.route = "studio";
  render();
}
