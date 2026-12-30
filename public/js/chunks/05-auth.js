// A demo workspace is not an identity or an authorization boundary.
function dataControls() {
  return `<div class="my-3 d-flex flex-wrap gap-2">
    <button class="btn btn-outline-secondary" data-end-demo>${words("清除此分頁的展示資料","Clear this tab’s demo","このタブのデータを消去")}</button>
    <button class="btn btn-outline-danger" data-clear-legacy>${words("清除舊版儲存資料","Erase older saved data","旧版の保存データを削除")}</button>
  </div>`;
}

function renderAuth() {
  return `<div class="page-container">
    <section class="surface auth-layout">
      <span class="eyebrow">BLOOM MEMORIES · DEMO</span>
      <h1 class="mt-2">${words("展示工作區","Demo workspace","デモスペース")}</h1>
      <p>${words("不用註冊。草稿與模擬訂單只供本分頁使用。請勿輸入真實個資或上傳私人照片。","No registration. Drafts and simulated orders stay in this tab. Use sample data and non-private photos only.","登録は不要です。下書きと模擬注文はこのタブ専用です。個人情報や私的な写真は使わないでください。")}</p>
      <button class="btn btn-primary" id="enterDemo">${words("繼續體驗","Continue demo","デモを続ける")}</button>
      ${dataControls()}
    </section></div>`;
}

function endDemo() {
  if (!confirm(words("永久清除此分頁的草稿、照片、訂單與設定？", "Erase this tab’s drafts, photos, orders and settings?", "このタブの下書き、写真、注文と設定を消去しますか？"))) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    alert(words("清除失敗，請在瀏覽器清除本站資料。","Clear this site's data in your browser.","ブラウザからサイトデータを削除してください。"));
    return;
  }
  // Prevent a pagehide flush from recreating the removed snapshot.
  endingDemo = true;
  main.replaceChildren();
  history.replaceState(null, "", location.pathname);
  location.reload();
}

async function eraseLegacy() {
  if (!confirm(words("這會刪除此瀏覽器舊版的所有草稿、封面、聯絡資料和訂單，無法復原。請先關閉其他舊版分頁。繼續？","Permanently erase older drafts, photos, contacts and orders in this browser? Close older tabs first.","旧版の下書き、写真、連絡先、注文を完全に削除しますか？旧版のタブを先に閉じてください。"))) return;
  try {
    localStorage.removeItem("postcardBookConcept");
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase("bloom-cover-photos");
      request.onsuccess = resolve;
      request.onerror = request.onblocked = reject;
    });
    toast(words("舊版資料已清除。","Older data erased.","旧版のデータを削除しました。"));
  } catch {
    alert(words("無法確認已完整清除。請關閉其他分頁並清除本站資料。","Close other tabs and clear this site's data to finish.","他のタブを閉じ、サイトデータを削除してください。"));
  }
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-end-demo]")) return endDemo();
  if (event.target.closest("[data-clear-legacy]")) return eraseLegacy();
  if (!event.target.closest("#enterDemo")) return;
  state.demoActive = true;
  for (const draft of state.drafts) delete draft.guest;
  state.route = state.returnTo === "checkout" ? "checkout" : "account";
  state.returnTo = null;
  saveLocal();
  render();
});
