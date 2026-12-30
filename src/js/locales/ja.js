// Japanese dictionary for the Bloom Memories interface. Keep source phrases as data-i18n keys.
import phraseBatch1 from "./ja-phrases-01.js";
import phraseBatch2 from "./ja-phrases-02.js";
import phraseBatch3 from "./ja-phrases-03.js";
import phraseBatch4 from "./ja-phrases-04.js";
import phraseBatch5 from "./ja-phrases-05.js";
import phraseBatch6 from "./ja-phrases-06.js";
import phraseBatch7 from "./ja-phrases-07.js";
import phraseBatch8 from "./ja-phrases-08.js";
export default {
  settings: "設定",
  languageChanged: "言語を切り替えました。",
  currencyChanged: "通貨を切り替えました。",
  "儲存中…": "保存中…",
  "儲存失敗，請檢查瀏覽器儲存空間後重試。": "保存できませんでした。ブラウザーの保存容量を確認し、もう一度お試しください。",
  "展示工作區": "デモスペース",
  phrases: {
  ...phraseBatch1,
  ...phraseBatch2,
  ...phraseBatch3,
  ...phraseBatch4,
  ...phraseBatch5,
  ...phraseBatch6,
  ...phraseBatch7,
  ...phraseBatch8,
},
};
