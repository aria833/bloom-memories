function getSelectedPostcards() {
  const draft = currentDraft();
  if (!draft) return state.selectedIds.map(getPostcardById).filter(Boolean);

  // Inherit immutable catalog fields. Only own edits are serialized.
  draft.postcardEdits ??= {};
  return draft.postcardIds.map((id) => {
    const card = getPostcardById(id);
    if (!card) return null;
    const edit = draft.postcardEdits[id];
    if (edit && Object.getPrototypeOf(edit) === card) return edit;
    return draft.postcardEdits[id] = Object.assign(Object.create(card), edit);
  }).filter(Boolean);
}

function getPostcardById(id) {
  return postcards.find((card) => card.id === id);
}

function getMemoryText(card) {
  if (card.layout === "original" || !Object.hasOwn(card, "text")) return "";
  return card.text ?? "";
}

function sceneHTML(card, extraClass = "") {
  const image = card?.image
    ? `<img class="postcard-photo" src="${escapeHTML(card.image.replace(/^\.\.\/\.\.\//, "/"))}" alt="${escapeHTML(getPostcardFieldText(card, "place") || "旅行明信片")}" loading="lazy">`
    : "";
  return `<div class="postcard-scene ${escapeHTML(card?.scene || "scene-1")} ${card?.image ? "has-photo" : ""} ${extraClass}">${image}</div>`;
}

const decorationOptions = [
  { id: "redP", label: "redPikmin", image: "/images/Red_Pikmin.webp" },
  { id: "blueP", label: "bluePikmin", image: "/images/Blue_Pikmin.webp" },
  { id: "yellowP", label: "yellowPikmin", image: "/images/Yellow_Pikmin.webp" },
  { id: "whiteP", label: "whitePikmin", image: "/images/White_Pikmin.webp" },
  { id: "wingedP", label: "wingedPikmin", image: "/images/Winged_Pikmin.webp" },
  {
    id: "purpleP",
    label: "purplePikmin",
    image: "/images/Purple_Pikimin.webp",
  },
  { id: "rockP", label: "rockPikmin", image: "/images/Rock_Pikmin.webp" },
  { id: "iceP", label: "icePikmin", image: "/images/Ice_Pikmin.webp" },
];

function decorationHTML(card, { interactive = true } = {}) {
  return (card.decorations || [])

    .map((item) => {
      const option =
        decorationOptions.find((option) => option.id === item.type) ||
        decorationOptions[0];

      const selected = interactive && state.selectedDecorationId === item.id;
      const size = Math.max(24, Math.min(160, Number(item.size) || 48));
      return `
  <button
    type="button"
    class="postcard-decoration decor-${option.id} ${selected ? "is-selected" : ""}"
    ${interactive ? `data-move-decoration="${escapeHTML(item.id)}"` : 'disabled aria-hidden="true"'}
    aria-label="選取或移動${option.label}"
    aria-pressed="${selected}"
    style="left:${item.x}%;top:${item.y}%;width:${size}px;height:${size}px"
  >
    <img
      src="${option.image}"
      alt=""
      class="postcard-decoration__image"
      draggable="false"
    >
    ${selected ? '<span class="decoration-resize-handle" data-resize-decoration aria-label="調整大小"></span><span class="decoration-delete-button" data-delete-decoration="' + item.id + '" role="button" tabindex="0" aria-label="刪除此裝飾"><i class="bi bi-x-lg"></i></span>' : ""}
  </button>
`;
    })

    .join("");
}

function postcardCardHTML(card) {
  const selected = state.selectedIds.includes(card.id);
  const disabled = !selected && state.selectedIds.length >= MAX_POSTCARDS;

  return `<button class="postcard-card ${selected ? "selected" : ""}" data-select-postcard="${card.id}" aria-pressed="${selected}" ${disabled ? "disabled" : ""}>
    <span class="postcard-check"><i class="bi bi-check-lg"></i></span>
    ${sceneHTML(card)}
    <span class="postcard-meta">
      <strong>${escapeHTML(getPostcardFieldText(card, "place"))}</strong>
      <span class="postcard-meta__date">${escapeHTML(card.date)}</span>
      <span class="postcard-meta__method">${escapeHTML(getPostcardFieldText(card, "method"))}</span>
    </span>
  </button>`;
}

function visiblePostcards() {
  return postcards
    .filter((card) => {
      if (state.filter === "favorites" && !card.favorite) return false;
      if (state.locationFilter !== "all" && card.place !== state.locationFilter)
        return false;
      if (
        state.locationContinent !== "all" &&
        (card.continent || "亞洲") !== state.locationContinent
      )
        return false;
      if (
        state.locationRegion !== "all" &&
        (card.region || "東亞") !== state.locationRegion
      )
        return false;
      if (state.methodFilter !== "all" && card.method !== state.methodFilter)
        return false;
      if (state.dateFilter === "2026" && !card.date.startsWith("2026"))
        return false;
      if (state.dateFilter === "2025" && !card.date.startsWith("2025"))
        return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function formatPageLabel(pageNumber) {
  if (getLocale() === "en") return `Page ${pageNumber}`;
  if (getLocale() === "ja") return `${pageNumber}ページ`;
  return `第 ${pageNumber} 頁`;
}

function stepperHTML() {
  const current = Math.max(1, Math.min(STEPS.length, Number(state.step) || 1));
  const percent = Math.round(((current - 1) / (STEPS.length - 1)) * 100);
  return `
    <div class="stepper-summary" aria-live="polite">
      <span class="stepper-summary__label">相冊製作進度</span>
      <strong>${getLocale() === "en" ? `Step ${current} of ${STEPS.length}` : getLocale() === "ja" ? `全${STEPS.length}ステップ中 ${current}ステップ目` : `第 ${current} 步／共 ${STEPS.length} 步`}</strong>
      <span class="stepper-summary__name">${escapeHTML(STEPS[current - 1])}</span>
    </div>
      <div class="stepper-progress-track" role="progressbar" aria-label="相簿製作進度" data-i18n="相簿製作進度" data-i18n-attr="aria-label" aria-valuemin="1" aria-valuemax="${STEPS.length}" aria-valuenow="${current}">
    <span style="width:${Math.max(0, percent)}%"></span>
  </div>
 

  <div class="stepper" aria-label="相簿製作步驟" data-i18n="相簿製作步驟" data-i18n-attr="aria-label">${STEPS.map(
    (label, index) => {
      const number = index + 1;
      const status =
        number === current ? "active" : number < current ? "completed" : "";
      return `<div class="stepper-item ${status}" ${number === current ? 'aria-current="step"' : ""}><div class="stepper-circle">${number < current ? '<i class="bi bi-check-lg"></i>' : number}</div><div class="stepper-label">${label}</div></div>`;
    },
  ).join("")}</div>`;
}
