function renderCheckoutShippingForm(country) {
  return `
          <section class="surface checkout-panel">
            <h2>${words("模擬配送","Demo delivery","配送デモ")}</h2>
            <p>${words("僅試算運費，不收集姓名或地址，也不會寄出商品。","Estimate shipping without a name or address. No order will ship.","送料の試算のみです。氏名や住所の入力は不要で、発送もありません。")}</p>
            <form id="checkoutForm">
              <label class="field-label" for="checkoutCountry">${words("配送地區","Destination","配送先")}</label>
              <select class="form-select" id="checkoutCountry">
                ${["日本","台灣","其他地區"].map(key => `<option value="${key}" ${country === key ? "selected" : ""}>${t(key)}</option>`).join("")}
              </select>
            </form>
          </section>`;
}

function renderCheckoutPaymentSection() {
  return `
          <section class="surface checkout-panel">
            <h2>付款方式</h2>

            <label class="radio-card">
              <input
                type="radio"
                name="checkoutPayment"
                checked
              >
              <span>
                <strong>
                  <i class="bi bi-credit-card me-2"></i>
                  信用卡（模擬）
                </strong>
                <small>
                  本原型不會要求輸入或保存真實卡號。
                </small>
              </span>
            </label>

            <div class="alert alert-warning small mt-3">
              客製化印刷商品不提供一般退貨；訂單進入製作流程後即不得取消。
              此為原型政策假設，正式營運前須依法確認。
            </div>
          </section>
  `;
}
