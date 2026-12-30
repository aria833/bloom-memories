// Only JPEGs re-encoded by the crop tool live in this tab's snapshot.
function coverURL(value) {
  return typeof value === "string" && value.startsWith("data:image/jpeg;base64,") ? value : "";
}

async function cropCover(file) {
  const bitmap = await createImageBitmap(file);
  const dialog = document.createElement("dialog");
  dialog.className = "photo-crop";
  dialog.setAttribute("aria-labelledby","cropHeading");
  dialog.innerHTML = `<form method="dialog">
    <h2 id="cropHeading">${words("調整封面照片","Crop cover photo","表紙写真の調整")}</h2>
    <canvas width="1200" height="800"></canvas>
    <label>${words("縮放","Zoom","拡大")}<input type="range" min="100" max="300" value="100"></label>
    <label>${words("水平","Horizontal","横位置")}<input type="range" value="50"></label>
    <label>${words("垂直","Vertical","縦位置")}<input type="range" value="50"></label>
    <div class="d-flex justify-content-end gap-2">
      <button class="btn btn-outline-primary" value="cancel">${words("取消","Cancel","キャンセル")}</button>
      <button class="btn btn-primary" value="apply">${words("使用照片","Use photo","写真を使う")}</button>
    </div></form>`;
  document.body.append(dialog);
  const canvas = dialog.querySelector("canvas");
  const [zoom,x,y] = dialog.querySelectorAll("input");
  function draw() {
    const scale = Math.max(1200 / bitmap.width, 800 / bitmap.height) * zoom.value / 100;
    const w = bitmap.width * scale, h = bitmap.height * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1200, 800);
    ctx.drawImage(bitmap, (1200-w)*x.value/100, (800-h)*y.value/100, w, h);
  }
  try {
    dialog.oninput = draw;
    draw();
    dialog.showModal();
    await new Promise(resolve => { dialog.onclose = resolve; });
    if (dialog.returnValue !== "apply") return;
    return canvas.toDataURL("image/jpeg", .82);
  } finally {
    bitmap.close();
    dialog.remove();
  }
}
