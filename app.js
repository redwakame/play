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

  var shareButtons = Array.prototype.slice.call(document.querySelectorAll(".share"));
  var shareToast = document.getElementById("share-toast");
  var shareTimer = 0;
  var SHARE_TEXT = {
    zh: "阿斌的 AI 實驗工廠｜四款免費小遊戲開玩：https://play.muse-ai.cv/ ｜感謝試玩，有問題或想法歡迎在 X 標記 @adarobot666 交流！",
    en: "Play 4 free mini-games at https://play.muse-ai.cv/ · Thanks for playing — feedback & chat welcome on X @adarobot666!"
  };
  var SHARE_UI = {
    zh: { idle: "分享", copied: "已複製", toast: "已複製分享連結", label: "複製分享連結", fail: "請長按複製連結" },
    en: { idle: "Share", copied: "Copied!", toast: "Copied!", label: "Copy share link", fail: "Press and hold to copy the link" }
  };

  function currentLang() {
    return document.documentElement.lang === "en" ? "en" : "zh";
  }

  function shareCopy() {
    return SHARE_UI[currentLang()];
  }

  function setShareIdle() {
    var ui = shareCopy();
    shareButtons.forEach(function (btn) {
      var label = btn.querySelector(".share-label");
      btn.classList.remove("is-copied");
      btn.setAttribute("aria-label", ui.label);
      if (label) label.textContent = ui.idle;
    });
  }

  function showShareFeedback(ok) {
    if (!shareButtons.length || !shareToast) return;
    var ui = shareCopy();
    var message = ok ? ui.toast : ui.fail;
    shareButtons.forEach(function (btn) {
      var label = btn.querySelector(".share-label");
      btn.classList.toggle("is-copied", ok);
      btn.setAttribute("aria-label", message);
      if (label) label.textContent = ok ? (btn.classList.contains("share-footer") ? ui.toast : ui.copied) : ui.idle;
    });
    shareToast.hidden = false;
    shareToast.textContent = message;
    shareToast.classList.add("is-visible");
    window.clearTimeout(shareTimer);
    shareTimer = window.setTimeout(function () {
      shareToast.classList.remove("is-visible");
      shareToast.hidden = true;
      setShareIdle();
    }, 2400);
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.setAttribute("aria-hidden", "true");
    area.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyShareText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function maybeNativeShare(text) {
    if (!navigator.share) return Promise.resolve(false);
    var coarse = false;
    try { coarse = window.matchMedia("(pointer: coarse)").matches; } catch (e) {}
    if (!coarse) return Promise.resolve(false);
    return navigator.share({ text: text, url: "https://play.muse-ai.cv/" }).then(function () {
      return true;
    }).catch(function () { return false; });
  }

  if (shareButtons.length) {
    setShareIdle();
    shareButtons.forEach(function (shareBtn) {
      shareBtn.addEventListener("click", function () {
        var text = SHARE_TEXT[currentLang()];
        copyShareText(text).then(function (ok) {
          if (ok) {
            showShareFeedback(true);
            return;
          }
          return maybeNativeShare(text).then(function (shared) {
            showShareFeedback(shared);
          });
        });
      });
    });
    document.querySelectorAll(".languages button").forEach(function (b) {
      b.addEventListener("click", function () {
        window.clearTimeout(shareTimer);
        if (shareToast) {
          shareToast.classList.remove("is-visible");
          shareToast.hidden = true;
        }
        setShareIdle();
      });
    });
  }
})();
