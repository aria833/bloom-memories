function renderOrder() {
  if (!state.order)
    return `<div class="page-container"><div class="success-layout surface"><div class="success-mark"><i class="bi bi-box-seam"></i></div><h1>還沒有訂單</h1><p>完成相冊製作或購買商品後，這裡就會顯示訂單狀態。</p><button class="btn btn-primary" data-route="studio">開始製作相冊</button></div></div>`;
  const status = state.order.status || "訂單已建立";
  const statuses = ["訂單已建立", "印刷製作中", "已出貨", "已送達"];
  const current = Math.max(0, statuses.indexOf(status));
  return `<div class="page-container"><section class="success-layout surface"><div class="success-mark"><i class="bi bi-check-lg"></i></div><span class="eyebrow">ORDER CONFIRMED</span><h1 class="mt-2">訂單已建立！</h1><p>謝謝你把這段回憶交給我們。這是一筆模擬訂單，沒有實際付款或印刷作業。</p><div class="surface p-3 text-start mt-4"><div class="d-flex justify-content-between gap-3"><span class="small text-secondary">訂單編號</span><strong>${escapeHTML(state.order.id)}</strong></div><div class="d-flex justify-content-between gap-3 mt-3"><span class="small text-secondary">相冊名稱</span><strong>${escapeHTML(state.order.title)}</strong></div><div class="d-flex justify-content-between gap-3 mt-3"><span class="small text-secondary">訂單成立時間</span><strong>${new Date(state.order.createdAt).toLocaleString(state.language === "ja" ? "ja-JP" : state.language === "en" ? "en-US" : "zh-TW")}</strong></div><div class="d-flex justify-content-between gap-3 mt-3"><span class="small text-secondary">印刷本數</span><strong>${state.order.printQty || 0}</strong></div><div class="d-flex justify-content-between gap-3 mt-3"><span class="small text-secondary">訂單小計</span><strong>${money(state.order.total)}</strong></div></div><div class="status-timeline">${statuses.map((item, index) => `<div class="status-row ${index <= current ? "done" : ""}"><div class="status-dot"><i class="bi bi-check-lg"></i></div><div><h3>${item}</h3><p>${["訂單資料已建立。", "等待製作安排。", "出貨資訊將於後續更新。", "送達後完成此次旅程。"][index]}</p></div></div>`).join("")}</div><div class="d-flex gap-2 justify-content-center flex-wrap"><button class="btn btn-outline-primary" data-route="account">${t("展示工作區")}</button><button class="btn btn-outline-primary" data-route="home">返回首頁</button></div></section></div>`;
}
function renderInfo() {
  if (["faq", "shipping"].includes(state.infoPage)) {
    const panel = state.infoPage === "shipping" ? "shipping" : "faq";
    const faqItems = [
      [
        "相冊最多可以放幾張明信片？",
        `第一版原型每本最多 24 張，實際上限需要依印刷規格驗證。`,
      ],
      [
        "我可以中途離開再回來嗎？",
        words("重新整理同一分頁可以繼續。關閉分頁後草稿可能消失，並不會同步到其他裝置。", "You can reload this tab. Closing it may remove drafts. There is no cloud sync.", "同じタブで再読み込みできます。閉じると下書きが消えることがあります。クラウド同期はありません。"),
      ],
      [
        "已提交的相冊可以修改嗎？",
        "已提交的印刷內容不能直接編輯，但可以瀏覽完成品並再次下單。",
      ],
      [
        "可以一次印很多本嗎？",
        "可以在印刷確認時選擇數量，原型先提供 1–20 本的選擇。",
      ],
      [
        "限定加購商品可以單獨購買嗎？",
        "不可以。限定加購商品只能在製作相冊或相冊結帳流程中加入。",
      ],
      [
        "付款方式有哪些？",
        "此概念流程僅設計信用卡付款；原型不會收取真實款項或保存卡號。",
      ],
      [
        "客製化商品可以退貨或取消嗎？",
        "原型假設客製化商品不接受一般退貨，進入製作流程後不得取消；實際政策仍需依法確認。",
      ],
    ];

    //常見問題
    const faq = `<div class="accordion info-accordion " id="faqAccordion">${faqItems
      .map(
        (item, i) => `
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button ${i ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#faq${i}" aria-expanded="${i === 0}">${item[0]}</button>
    </h2>
    <div id="faq${i}" class="accordion-collapse collapse ${i === 0 ? "show" : ""}" data-bs-parent="#faqAccordion">
      <div class="accordion-body">${item[1]}</div>
    </div>
  </div>`,
      )
      .join("")}</div>`;

    //配送資訊
    const shipping = `
  <h3 class="h5 mt-4">${t("shipping_region_title")}</h3>
  <ul>
    <li>${t("shipping_japan_domestic")}</li>
    <li>${t("shipping_taiwan")}</li>
    <li>${t("shipping_other_asia")}</li>
    <li>${t("shipping_europe_north_america")}</li>
  </ul>

  <h3 class="h5 mt-4">${t("shipping_fee_title")}</h3>
  <ul>
    <li>${t("shipping_fee_japan")}</li>
    <li>${t("shipping_fee_taiwan")}</li>
    <li>${t("shipping_fee_other")}</li>
  </ul>

  <h3 class="h5 mt-4">${t("shipping_time_title")}</h3>
  <ul>
    <li>${t("shipping_production_time")}</li>
    <li>${t("shipping_japan_delivery_time")}</li>
    <li>${t("shipping_international_delivery_time")}</li>
  </ul>

  <h3 class="h5 mt-4">${t("shipping_tracking_title")}</h3>
  <p>${t("shipping_tracking_description")}</p>

  <h3 class="h5 mt-4">${t("shipping_customs_title")}</h3>
  <p>${t("shipping_customs_description")}</p>

  <h3 class="h5 mt-4">${t("shipping_returns_title")}</h3>
  <p>${t("shipping_returns_description")}</p>
`;

    return `
  <div class="page-container">
    <section class="page-intro">
      <span class="eyebrow">FAQ & DELIVERY</span>
      <h1 class="mt-2">常見 QA</h1>
      <p>本原型僅用於展示概念。所有地區、費用、時間與政策均為假設示意。</p>
    </section>

    <section class="help-layout py-4">

      <!-- 上方分類頁籤 -->
      <ul
        class="nav nav-tabs help-tabs"
        id="infoTabs"
        role="tablist"
        aria-label="資訊分類"
      >
        <li class="nav-item" role="presentation">
          <button
            class="nav-link ${panel === "faq" ? "active" : ""}"
            id="faq-tab"
            data-bs-toggle="tab"
            data-bs-target="#faq-pane"
            type="button"
            role="tab"
            aria-controls="faq-pane"
            aria-selected="${panel === "faq"}"
          >
            <i class="bi bi-question-circle me-2"></i>
            常見問題
          </button>
        </li>

        <li class="nav-item" role="presentation">
          <button
            class="nav-link ${panel === "shipping" ? "active" : ""}"
            id="shipping-tab"
            data-bs-toggle="tab"
            data-bs-target="#shipping-pane"
            type="button"
            role="tab"
            aria-controls="shipping-pane"
            aria-selected="${panel === "shipping"}"
          >
            <i class="bi bi-truck me-2"></i>
            配送資訊
          </button>
        </li>
      </ul>

      <!-- 下方切換內容 -->
      <div class="tab-content help-tab-content">

        <div
          class="tab-pane fade ${panel === "faq" ? "show active" : ""}"
          id="faq-pane"
          role="tabpanel"
          aria-labelledby="faq-tab"
          tabindex="0"
        >
          <div class="surface p-4 p-md-5 info-content help-panel">
            ${faq}
          </div>
        </div>

        <div
          class="tab-pane fade ${panel === "shipping" ? "show active" : ""}"
          id="shipping-pane"
          role="tabpanel"
          aria-labelledby="shipping-tab"
          tabindex="0"
        >
          <div class="surface p-4 p-md-5 info-content help-panel">
            ${shipping}
          </div>
        </div>

      </div>
    </section>
  </div>
`;
  }
  if (state.infoPage === "privacy" || state.infoPage === "contact") {
    const contact = state.infoPage === "contact";
    return `<div class="page-container"><section class="page-intro">
      <h1>${contact ? t("聯絡我們") : t("隱私權政策")}</h1>
      <p>${contact ? words("此展示網站不接收訊息。請勿提供聯絡方式或個人資訊。","This demo does not accept messages or contact details.","このデモではメッセージや連絡先を受け付けません。") :
        words("此原型不使用分析追蹤、真實登入、付款或配送。載入網站會向代管服務請求檔案，開啟作品集會前往外部網站。草稿、文字、照片與模擬訂單暫存在分頁的 sessionStorage，瀏覽器復原分頁時也可能還原資料。請勿使用私人素材。離開共用裝置前請清除本分頁的展示資料。舊版 localStorage 與 IndexedDB 資料不會自動讀取，需另行清除。",
        "No analytics, real accounts, payment or delivery. The host serves site files. Opening the portfolio visits another site. Drafts, text, photos and mock orders use tab sessionStorage and may return with restored tabs. Use sample data. Clear this tab before leaving a shared device. Legacy localStorage and IndexedDB data is not read and must be cleared separately.",
        "解析、実際のログイン、決済、配送はありません。ファイルはホストから読み込み、作品集は外部サイトに移動します。下書き、文章、写真、模擬注文はタブの sessionStorage に保存され、タブの復元時に戻る場合があります。私的な素材は使わず、共有端末では消去してください。旧版の localStorage と IndexedDB は読み込まれません。別途消去してください。")}</p>
      ${dataControls()}
    </section></div>`;
  }

  // 關於服務
  const content = {
    about: [
      "關於這項服務",
      "這是一個探索遊戲數位明信片如何轉化為實體相冊的獨立概念專案。使用者可以挑選明信片、添加文字與裝飾、調整順序，確認印刷樣式，模擬下單。",
      "本專案僅供個人作品集，並非官方服務，也沒有與 Scopely Explore 或 Pikmin Bloom 開發團隊合作。",
    ],
  }[state.infoPage] || ["服務資訊", "這是非官方概念專案。"];
  return `
    <div class="page-container">
      <section class="page-intro">
        <span class="eyebrow">INFORMATION</span>
        <h1 class="mt-2">${content[0]}</h1>
      </section>
      <article class="surface p-4 p-md-5 info-content">
        ${content
          .slice(1)
          .map((text) => `<p>${text}</p>`)
          .join("")}
        ${
          state.infoPage === "about"
            ? `
            <div class="info-portfolio-link d-flex justify-content-center">
              <a
                href="https://portfolio.aria-carrotlab.com/projects/bloom-memories/"
                class="btn btn-outline-success"
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore the Story Behind
                <i class="bi bi-arrow-up-right ms-1"></i>
              </a>
            </div>
          `
            : ""
        }
      </article>
    </div>`;
}

// 首頁
