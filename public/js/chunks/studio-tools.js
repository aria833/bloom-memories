// Store only editable fields. Catalog photos and translations stay on the prototype.
const editHistory = new WeakMap();
function historyFor(card) {
  if (!editHistory.has(card)) editHistory.set(card, { undo: [], redo: [] });
  return editHistory.get(card);
}

function rememberCard(card, typing = false) {
  const stack = historyFor(card);
  const now = performance.now();
  if (!typing || !stack.typed || now - stack.typed > 600) {
    stack.undo.push(structuredClone(card));
    if (stack.undo.length > 50) stack.undo.shift();
  }
  stack.typed = typing ? now : 0;
  stack.redo.length = 0;
  const undo = document.querySelector("#undoCard");
  if (undo) {
    undo.disabled = false;
    document.querySelector("#redoCard").disabled = true;
  }
}

function rewindCard(direction) {
  const card = getSelectedPostcards()[state.editorIndex];
  if (!card) return;
  const stack = historyFor(card);
  if (!stack[direction].length) return;
  stack.typed = 0;
  stack[direction === "undo" ? "redo" : "undo"].push(structuredClone(card));
  for (const key of Object.keys(card)) delete card[key];
  Object.assign(card, stack[direction].pop());
  state.selectedDecorationId = null;
  saveLocal();
  render();
}

function editorTools(card) {
  const stack = historyFor(card);
  return `<div class="editing-tools">
    <button id="undoCard" ${stack.undo.length ? "" : "disabled"}><i class="bi bi-arrow-counterclockwise"></i> ${words("復原","Undo","元に戻す")}</button>
    <button id="redoCard" ${stack.redo.length ? "" : "disabled"}><i class="bi bi-arrow-clockwise"></i> ${words("重做","Redo","やり直す")}</button>
    <button id="safeArea" aria-pressed="false"><i class="bi bi-bounding-box"></i> ${words("安全線","Guides","ガイド")}</button>
    <button id="originalPhoto" aria-pressed="false"><i class="bi bi-eye"></i> ${words("原圖","Original","原画")}</button>
  </div>`;
}

document.addEventListener("click", (e) => {
  const button = e.target.closest(".editing-tools button");
  if (!button) return;
  if (button.id === "undoCard") return rewindCard("undo");
  if (button.id === "redoCard") return rewindCard("redo");
  const canvas = document.querySelector("#activePostcardCanvas");
  const on = canvas.classList.toggle(button.id === "safeArea" ? "with-guides" : "compare");
  button.setAttribute("aria-pressed", String(on));
});

document.addEventListener("keydown", (e) => {
  if (state.route !== "studio" || e.isComposing || document.querySelector("dialog[open]")) return;
  const inField = e.target.matches("input,textarea,select");
  if (state.step === 6 && !inField && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    document.querySelector(e.key === "ArrowLeft" ? "#previewPrevious" : "#previewNext")?.click();
    return;
  }
  if (state.step !== 3 || inField) return;
  if ((e.metaKey || e.ctrlKey) && ["z","y"].includes(e.key.toLowerCase())) {
    e.preventDefault();
    rewindCard(e.shiftKey || e.key.toLowerCase() === "y" ? "redo" : "undo");
    return;
  }
  const button = e.target.closest("[data-move-decoration]");
  if (!button) return;
  const card = getSelectedPostcards()[state.editorIndex];
  const item = card.decorations.find((x) => x.id === button.dataset.moveDecoration);
  const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key];
  if (!item || (!delta && !["Delete", "Backspace"].includes(e.key))) return;
  e.preventDefault();
  rememberCard(card);
  if (!delta) {
    card.decorations = card.decorations.filter((x) => x !== item);
    render();
  } else {
    item.x = Math.min(97, Math.max(3, item.x + delta[0]));
    item.y = Math.min(97, Math.max(3, item.y + delta[1]));
    button.style.left = item.x + "%";
    button.style.top = item.y + "%";
  }
  scheduleSave();
});

function dragPosition(event, drag) {
  const rect = drag.canvas.getBoundingClientRect();
  const snap = (value) => Math.abs(value - 50) < 2 ? 50 : Math.max(3, Math.min(97, value));
  return {
    x: snap(drag.x + (event.clientX - drag.startX) / rect.width * 100),
    y: snap(drag.y + (event.clientY - drag.startY) / rect.height * 100),
  };
}
