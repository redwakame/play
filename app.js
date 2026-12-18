// 繁中／英文切換。只在這台瀏覽器記住語言選擇，不收集、不上傳任何資料。
(function () {
  var KEY = "portal-lang";
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-en]"));
  nodes.forEach(function (el) { el.setAttribute("data-zh", el.textContent); });
  var labelled = Array.prototype.slice.call(document.querySelectorAll("[data-label-en]"));
  labelled.forEach(function (el) { el.setAttribute("data-label-zh", el.getAttribute("aria-label") || ""); });
  var titles = { zh: "阿斌的 AI 實驗工廠｜小遊戲", en: "A-Bin’s AI Experiment Factory · Mini games" };

  function setLang(lang) {
    lang = lang === "en" ? "en" : "zh";
    document.documentElement.lang = lang === "en" ? "en" : "zh-Hant-TW";
    nodes.forEach(function (el) { el.textContent = el.getAttribute(lang === "en" ? "data-en" : "data-zh"); });
    labelled.forEach(function (el) { el.setAttribute("aria-label", el.getAttribute(lang === "en" ? "data-label-en" : "data-label-zh")); });
    document.title = titles[lang];
    document.querySelectorAll(".languages button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  document.querySelectorAll(".languages button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });

  var games = document.querySelectorAll(".game[href]");
  var shuffle = document.getElementById("shuffle");
  if (games.length) {
    shuffle.hidden = false;
    shuffle.addEventListener("click", function () {
      var choice = games[Math.floor(Math.random() * games.length)];
      window.location.assign(choice.href);
    });
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (!saved && /^en\b/i.test(navigator.language || "")) saved = "en";
  setLang(saved || "zh");
})();
