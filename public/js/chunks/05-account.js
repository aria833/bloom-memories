function renderAccount() {
  if (!state.demoActive) return renderAuth();
  const tabs = [
    { id: "drafts", label: "草稿相冊", icon: "bi-journal" },
    { id: "orders", label: "訂單紀錄", icon: "bi-receipt" },
    { id: "wishlist", label: "商品願望清單", icon: "bi-heart" },
  ];
  let content = "";
  const activeDrafts = state.drafts.filter(
    (draft) => draft.status !== "submitted",
  );
  if (state.accountTab === "drafts")
    content = activeDrafts.length
      ? `<div class="draft-list">${activeDrafts.map((draft) => `<article class="surface draft-card"><div class="product-image"><i class="bi bi-journal-richtext"></i></div><h3>${escapeHTML(draft.title)}</h3><p>上次修改：${new Date(draft.updatedAt).toLocaleDateString(state.language === "en" ? "en-US" : state.language === "ja" ? "ja-JP" : "zh-TW")} · ${draft.postcardIds.length} 張明信片</p><div class="d-flex gap-2"><button class="btn btn-sm btn-primary" data-resume-draft="${draft.id}">繼續編輯</button><button class="btn btn-sm btn-outline-primary" data-delete-draft="${draft.id}">刪除</button></div></article>`).join("")}</div><button class="btn btn-outline-primary mt-3" id="newDraft" ${activeDrafts.length >= MAX_DRAFTS ? "disabled" : ""}>建立新相冊 ${activeDrafts.length >= MAX_DRAFTS ? `（${state.language === "en" ? `limit reached: ${MAX_DRAFTS}` : state.language === "ja" ? `上限 ${MAX_DRAFTS}件に達しました` : `已達 ${MAX_DRAFTS} 本上限`}）` : ""}</button>`
      : `<div class="empty-state"><i class="bi bi-journal-plus"></i><h3>還沒有相冊草稿</h3><p>從選取明信片開始，把遊戲中的收藏變成實體回憶。</p><button class="btn btn-primary" id="newDraft">建立第一本相冊</button></div>`;
  if (state.accountTab === "submitted" || state.accountTab === "orders") {
    const allOrders = state.orders || (state.order ? [state.order] : []);
    const orders =
      state.accountTab === "submitted"
        ? allOrders.filter((order) => order.type === "album")
        : allOrders;
    content = orders.length
      ? `
    <div class="order-history-list">
      ${orders
        .map((order) => {
          // 訂單狀態翻譯
          const statusKey = {
            待付款: "order_status_pending_payment",
            待確認: "order_status_pending",
            製作中: "order_status_producing",
            已完成: "order_status_completed",
            已出貨: "order_status_shipped",
            已取消: "order_status_cancelled",
          }[order.status];

          const translatedStatus = statusKey ? t(statusKey) : order.status;

          return `
            <article class="surface p-3 mb-3">
              <div class="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                <div>
                  <strong>
                    ${t("order_label")} ${escapeHTML(order.id)}
                  </strong>

                  <p class="small text-secondary mt-1 mb-1">
                    ${escapeHTML(order.title)}
                  </p>

                  <small class="text-secondary">
                    ${t("order_created_at")}
                    ${new Date(order.createdAt).toLocaleString(
                      state.language === "zh-TW"
                        ? "zh-TW"
                        : state.language === "ja"
                          ? "ja-JP"
                          : "en-US",
                    )}
                  </small>
                </div>

                <span class="badge text-bg-light border d-flex align-items-center justify-content-center">
                  ${escapeHTML(translatedStatus)}
                </span>
              </div>

              <div class="d-flex gap-2 flex-wrap mt-3">
                <button
                  class="btn btn-sm btn-primary"
                  data-view-order="${escapeHTML(order.id)}"
                >
                  ${t("order_view_status")}
                </button>

                ${
                  order.type === "album"
                    ? `
                      <button
                        class="btn btn-sm btn-outline-primary"
                        data-view-submitted-book="${escapeHTML(order.id)}"
                      >
                        ${t("order_view_album")}
                      </button>

                      <button
                        class="btn btn-sm btn-outline-primary"
                        data-reorder-id="${escapeHTML(order.id)}"
                      >
                        ${t("order_reorder")}
                      </button>
                    `
                    : ""
                }
              </div>
            </article>
          `;
        })
        .join("")}
    </div>
  `
      : `
    <div class="empty-state">
      <i class="bi bi-box-seam"></i>
      <h3>${t("order_empty_title")}</h3>
      <p>${t("order_empty_description")}</p>
      <button class="btn btn-primary" data-route="studio">
        ${t("order_start_creating")}
      </button>
    </div>
  `;
  }
  if (state.accountTab === "wishlist") {
    const items = products.filter((product) =>
      state.wishlist.includes(product.id),
    );
    content = items.length
      ? `<div class="product-grid">${items
          .map(
            (
              product,
            ) => `<article class="surface product-card"><div class="product-image">
  <img
    class="product-card-image"
    src="${product.images?.[0] || ""}"
    alt="${escapeHTML(getProductText(product, "name"))}"
    loading="lazy"
  >
</div><h3>${escapeHTML(getProductText(product, "name"))}</h3><p>${money(product.price)}</p><button class="btn btn-sm btn-outline-primary" data-product-detail="${product.id}">查看商品</button></article>`,
          )
          .join("")}</div>`
      : `<div class="empty-state"><i class="bi bi-heart"></i><h3>願望清單還是空的</h3><p>${words("把喜歡的商品先收藏起來。","Save your favorite items here.","お気に入りの商品を保存しましょう。")}</p><button class="btn btn-primary" data-route="shop">瀏覽商品</button></div>`;
  }
  return `<div class="page-container"><section class="page-intro"><span class="eyebrow">YOUR SPACE</span><h1 class="mt-2">${words("展示工作區","Demo workspace","デモスペース")}</h1><p>管理草稿相冊、已提交的訂單與商品願望清單。</p></section><div class="account-layout"><aside class="surface account-menu">${tabs.map((tab) => `<button class="${state.accountTab === tab.id ? "active" : ""}" data-account-tab="${tab.id}"><i class="bi ${tab.icon}"></i>${tab.label}</button>`).join("")}${dataControls()}</aside><section class="surface account-main"><h2>${tabs.find((tab) => tab.id === state.accountTab)?.label || t("展示工作區")}</h2>${content}</section></div></div>`;
}
