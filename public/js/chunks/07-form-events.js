
document.addEventListener("input", (event) => {
  if (event.target.id === "postcardText") {
    const card = getSelectedPostcards()[state.editorIndex];
    if (card) {
      rememberCard(card, true);
      card.text = event.target.value;
      const note = document.querySelector(".editor-note");
      if (note) note.textContent = event.target.value;
      scheduleSave();
    }
  }
  if (event.target.id === "coverTitle") {
    state.coverTitle = event.target.value;
    const preview = document.querySelector("#coverPreviewTitle");
    if (preview) preview.textContent = state.coverTitle;
    const draft = currentDraft();
    if (draft) draft.coverTitle = state.coverTitle;
    scheduleSave();
  }
  if (event.target.id === "coverSubtitle") {
    state.coverSubtitle = event.target.value;
    const preview = document.querySelector("#coverPreviewSubtitle");
    if (preview) preview.textContent = state.coverSubtitle;
    const draft = currentDraft();
    if (draft) draft.coverSubtitle = state.coverSubtitle;
    scheduleSave();
  }
  if (event.target.id === "authorName") {
    state.authorName = event.target.value;
    const draft = currentDraft();
    if (draft) draft.authorName = state.authorName;
    scheduleSave();
  }
  if (event.target.id === "completedDate") {
    state.completedDate = event.target.value;
    const draft = currentDraft();
    if (draft) draft.completedDate = state.completedDate;
    scheduleSave();
  }
  if (event.target.id === "printDate") {
    state.printDate = event.target.value;
    const draft = currentDraft();
    if (draft) draft.printDate = state.printDate;
    scheduleSave();
  }
  if (event.target.id === "giftMessage") {
    state.giftMessage = event.target.value;
    scheduleSave();
  }
});
document.addEventListener("change", async (event) => {
  if (event.target.id === "coverImageUpload") {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) {
      toast(words("請選擇 12 MB 以下的 JPG、PNG 或 WebP。","Choose a JPG, PNG or WebP up to 12 MB.","12 MB 以下の JPG、PNG、WebP を選んでください。"));
      return;
    }

    try {
      const draft = currentDraft();
      const image = await cropCover(file);
      if (!image) return;
      if (!draft || draft !== currentDraft() || !event.target.isConnected ||
          event.target.files?.[0] !== file) return;
      state.coverImage = image;
      syncDraft();
      render();
    } catch (error) {
      console.warn("Cover processing failed.");
      toast(words("照片未儲存，請確認格式與瀏覽器空間。","Photo not saved. Check the format and browser storage.","保存できません。形式と空き容量をご確認ください。"));
    } finally {
      event.target.value = "";
    }
    return;
  }

  if (event.target.id === "locationFilter") {
    state.locationFilter = event.target.value;
    render();
  }
  if (event.target.id === "continentFilter") {
    state.locationContinent = event.target.value;
    state.locationRegion = "all";
    state.locationFilter = "all";
    render();
  }
  if (event.target.id === "regionFilter") {
    state.locationRegion = event.target.value;
    state.locationFilter = "all";
    render();
  }
  if (event.target.id === "methodFilter") {
    state.methodFilter = event.target.value;
    render();
  }
  if (event.target.id === "dateFilter") {
    state.dateFilter = event.target.value;
    render();
  }
  if (event.target.id === "includeDate") {
    const card = getSelectedPostcards()[state.editorIndex];
    if (card) {
      rememberCard(card);
      card.includeDate = event.target.checked;
      document.querySelector(".postcard-message-overlay .date-label")
        ?.classList.toggle("d-none", !card.includeDate);
      saveLocal();
    }
  }
  if (event.target.name === "gift") {
    state.gift = event.target.value === "gift";
    render();
  }
  if (event.target.id === "giftWrap") {
    state.giftWrap = event.target.checked;
    saveLocal();
    render();
  }
  if (event.target.id === "ribbon") {
    state.ribbon = event.target.checked;
    saveLocal();
    render();
  }
  if (event.target.id === "checkoutCountry") {
    state.checkoutCountry = event.target.value;

    saveLocal();

    render();
  }
  if (event.target.id === "checkoutGift") {
    state.gift = event.target.checked;
    saveLocal();
    render();
  }
  if (event.target.matches("[data-addon-select]")) {
    const id = event.target.dataset.addonSelect;
    state.addOnIds = event.target.checked
      ? [...new Set([...state.addOnIds, id])]
      : state.addOnIds.filter((item) => item !== id);
    saveLocal();
    render();
  }
});
document.addEventListener("submit", (event) => {
  if (event.target.id === "checkoutForm") {
    event.preventDefault();
    toast("配送資料已完成，請在右側確認訂單後模擬付款。");
  }

});

