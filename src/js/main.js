import "bootstrap/js/dist/collapse";
import "bootstrap/js/dist/dropdown";
import "bootstrap/js/dist/tab";
import "../scss/main.scss";
import {
  setLocale,
  setCurrency,
  t,
  localizeHTML,
  applyI18n,
  getCurrency,
  getLocale,
} from "./i18n.js";

Object.assign(window, {
  setLocale,
  setCurrency,
  t,
  localizeHTML,
  applyI18n,
  getCurrency,
  getLocale,
});

import("virtual:album-app").catch((error) => {
  console.error(error);
  document.querySelector("#mainContent").innerHTML =
    '<p class="app-error">頁面載入失敗，請重新整理後再試一次。</p>';
});
