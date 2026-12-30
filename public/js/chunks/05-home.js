function renderHome() {
  return `
  <section class="folio-hero">
    <div class="page-container folio-grid">
      <div class="folio-intro">
        <span class="eyebrow">POSTCARD BOOKS &nbsp; / &nbsp; VOL. 01</span>
        <h1>${words("把旅途中的小小發現<br>收藏成一冊回憶", "Little discoveries,<br>bound in a book.", "旅の小さな発見を<br>一冊の思い出に。")}</h1>
        <p>${words("挑選 Pikmin Bloom 明信片，寫下沿途的故事。為自己留一冊，或送給一起出發的人。","Gather your Pikmin Bloom postcards and write the stories behind them. Keep a copy or give one to your travel companion.","Pikmin Bloom のポストカードに、旅の物語を添えて。自分のために、または一緒に旅した人へ。")}</p>
        <div class="folio-actions">
          <button class="btn btn-primary btn-lg" data-route="studio">${state.demoActive ? t("開始製作") : words("立即體驗","Try the studio","体験する")} <i class="bi bi-arrow-right"></i></button>
          <button class="folio-link" data-showcase="travel"><i class="bi bi-book"></i> ${t("翻閱範例")}</button>
        </div>
        <small>${words("草稿僅暫存在此分頁。請使用範例素材，勿填寫個資。","Drafts stay in this tab. Use sample data only.","下書きはこのタブ専用です。サンプル素材をお使いください。")}</small>
      </div>
      <button class="folio-still" data-showcase="travel">
        <span class="visually-hidden">${words("翻閱山形旅行相冊","Read the Yamagata album","山形のアルバムを開く")}</span>
        <svg aria-hidden="true" class="folio-trail" viewBox="0 0 600 480" fill="none" stroke="currentColor" stroke-width="1.6">
          <path stroke-dasharray="4 6" d="M4 363C-20 85 173 19 369 56S617 253 530 383Q392 521 73 410"/>
          <path d="M56 163l-32-13 62-22-26 55-4-20 30-35-45 28"/>
        </svg>
        <span class="folio-book"><img fetchpriority="high" width="1023" height="684" src="/images/album_2.webp" alt=""></span>
        <span class="folio-slip"><img src="/images/sample-yamagata/yamagata_1.webp" alt="" width="1023" height="684"><span>Yamagata, Japan</span></span>
        <span class="folio-seal">BLOOM<br><i class="bi bi-flower1"></i><br>POST • 25</span>
        <span class="folio-index">01 &nbsp; / &nbsp; 03 &nbsp; — &nbsp; YAMAGATA</span>
      </button>
    </div>
  </section>

  <!-- 步驟 -->
  <section class="section-block folio-steps">
    <div class="page-container">
      <div class="section-heading-row">
        <div>
          <span class="eyebrow">HOW IT WORKS</span>
          <h2 class="section-title mt-2">三個步驟，把回憶留在手邊</h2>
        </div>
        <p class="body-copy mb-0">不需要自己設計每一個版面，簡單編輯就能完成專屬相冊。</p>
      </div>
      <div class="steps-grid">
        <article class="surface step-card">
          <div class="step-number"><i class="bi bi-postcard"></i> 01</div>
          <h3>挑選明信片</h3>
          <p>從收藏中選出最想留住的片段。</p>
        </article>
        <article class="surface step-card">
          <div class="step-number"><i class="bi bi-pen"></i> 02</div>
          <h3>編輯專屬內容</h3>
          <p>加上一句回憶、日期或小小裝飾。</p>
        </article>
        <article class="surface step-card">
          <div class="step-number"><i class="bi bi-journal-bookmark"></i> 03</div>
          <h3>確認並印製</h3>
          <p>預覽整本相冊，選擇自用或贈禮，再確認訂單。</p>
        </article>
      </div>
    </div>
  </section>
          
  <!-- 範例 -->        
  <section class="section-block">
    <div class="page-container">
      <div class="section-heading-row">
        <div>
          <span class="eyebrow">ALBUM SHOWCASE</span>
          <h2 class="section-title mt-2">每一本，都有自己的旅程</h2>
        </div>
        <button class="btn btn-outline-primary" data-route="studio">製作我的相冊 <i class="bi bi-arrow-right ms-1"></i></button>
      </div>
      <div class="showcase-grid">
        <button class="surface showcase-card showcase-button" data-showcase="self">
          <div class="showcase-image">
            <div class="showcase-cover-photo"><img loading="lazy" src="/images/album_1.webp" alt="旅行相冊範例照片"><span class="showcase-photo-sticker">✿</span></div>
          </div>
          <span class="eyebrow">FOR MYSELF</span>
          <h3>致勇敢的自己</h3>
          <p>收藏異國生活裡、獨自前行的日常與成長。</p>
          <span class="showcase-cta">翻閱範例 <i class="bi bi-arrow-up-right"></i></span>
        </button>
        <button class="surface showcase-card showcase-button" data-showcase="travel">
          <div class="showcase-image">
            <div class="showcase-cover-photo"><img loading="lazy" src="/images/album_2.webp" alt="山形旅行相冊範例照片"><span class="showcase-photo-sticker">✦</span></div>
          </div>
          <span class="eyebrow">FOR US</span>
          <h3>我們的第一次海外旅行</h3>
          <p>${words("從桃園飛往仙台，一路走進山形的冬天。","From Taoyuan to Sendai, then into winter in Yamagata.","桃園から仙台へ。ふたりで山形の冬を歩く。")}</p>
          <span class="showcase-cta">翻閱範例 <i class="bi bi-arrow-up-right"></i></span>
        </button>
        <button class="surface showcase-card showcase-button" data-showcase="family">
          <div class="showcase-image">
            <div class="showcase-cover-photo"><img loading="lazy" src="/images/album_3.webp" alt="成長日記相冊範例照片"><span class="showcase-photo-sticker">♡</span></div>
          </div>
          <span class="eyebrow">FOR FAMILY</span>
          <h3>成長日記</h3>
          <p>把和家人的溫馨日常裝訂起來。</p>
          <span class="showcase-cta">翻閱範例 <i class="bi bi-arrow-up-right"></i></span>
        </button>
      </div>
    </div>
  </section>
            
  <!-- 送禮 -->        
  <section class="section-block">
    <div class="page-container">
      <div class="gift-panel">
        <div class="gift-illustration">
          <img loading="lazy" src="/images/album_gift.webp" alt="禮物範例" class="cover-photo">
        </div>
        <div>
        <span class="eyebrow">A GIFT OF MEMORIES</span>
        <h2 class="section-title mt-2">把一起走過的回憶，送給重要的人</h2>
        <p class="body-copy mt-3">加上禮物包裝與一張卡片，讓這本相冊成為一份帶著共同回憶的禮物。</p>
        <button class="btn btn-primary mt-2" data-route="studio">開始製作 <i class="bi bi-arrow-right ms-1"></i></button>
        </div>
      </div>
    </div>
  </section>
          
  <!-- 選購其他商品 -->        
  <section class="section-block">
    <div class="page-container">
      <div class="section-heading-row">
        <div>
          <span class="eyebrow">LITTLE EXTRAS</span>
          <h2 class="section-title mt-2">為回憶準備的小物</h2>
        </div>
        <button class="btn btn-outline-primary" data-route="shop">前往商店 <i class="bi bi-arrow-right ms-1"></i>
        </button>
      </div>
    <div class="product-grid keepsake-products">
  ${products
    .filter((product) => product.type === "general")
    .slice(0, 3)
    .map(
      (product) => `
        <button
          class="surface product-card product-card-button"
          data-product-detail="${product.id}"
        >
          <div class="product-image">
            <img
              class="product-card-image"
              src="${product.images?.[0] || ""}"
              alt="${escapeHTML(getProductText(product, "name"))}"
              loading="lazy"
            >
          </div>

          <h3>${escapeHTML(getProductText(product, "name"))}</h3>
          <p>${escapeHTML(getProductText(product, "desc"))}</p>
          <span class="price">${money(product.price)}</span>
        </button>
      `,
    )
    .join("")}
</div>
    </div>
  </section>`;
}
