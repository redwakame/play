// 繁中／英文切換。只在這台瀏覽器記住語言與音效選擇，不收集、不上傳任何資料。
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
    document.querySelector('.game.nightfall').search = '?lang=' + lang;
    document.querySelector('.game.paris').search = lang === 'en' ? '?lang=en' : '';
    document.querySelector('.game.pearl').search = lang === 'en' ? '?lang=en' : '?lang=zh-TW';
    document.querySelectorAll(".languages button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  document.querySelectorAll(".languages button").forEach(function (b) {
    b.addEventListener("click", function () { clearStatus(); setLang(b.getAttribute("data-lang")); });
  });

  document.getElementById('matchPrivacy').addEventListener('click', function () {
    document.getElementById('privacy-dialog').showModal();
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

  var lobby = 'https://play.muse-ai.cv/';
  var toast = document.getElementById('share-toast');
  var dialog = document.getElementById('share-dialog');
  var field = document.getElementById('share-value');
  var help = document.getElementById('share-help');
  var copyInvite = document.getElementById('copy-invite');
  var timer;

  function t(zh, en) {
    return document.documentElement.lang === 'en' ? en : zh;
  }

  function clearStatus() {
    window.clearTimeout(timer);
    toast.hidden = true;
    toast.textContent = '';
  }

  function notify(text) {
    toast.textContent = text;
    toast.hidden = false;
    timer = window.setTimeout(clearStatus, 2600);
  }

  // Keep the text on screen when clipboard access is unavailable, including in-app browsers.
  function offerText(value, manual) {
    field.value = value;
    help.textContent = manual
      ? t('無法自動複製。請長按或選取下方文字，手動複製。', 'Couldn’t copy automatically. Press and hold or select the text below to copy it.')
      : t('複製這段邀請，貼給朋友一起玩。', 'Copy this invitation and send it to a friend.');
    copyInvite.hidden = manual;
    if (!dialog.open) dialog.showModal();
    if (manual) {
      field.focus();
      field.select();
      field.setSelectionRange(0, value.length);
    }
  }

  async function copyText(value, confirmation) {
    clearStatus();
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      offerText(value, true);
      return;
    }
    if (dialog.open) dialog.close();
    notify(confirmation);
  }

  async function shareArcade() {
    clearStatus();
    var message = t(
      '一起來阿斌的 AI 實驗工廠玩！免登入就能玩。你想先挑戰哪一款？\nX @adarobot666',
      'Join me at A-Bin’s Arcade! Free games, no sign-in. Which one will you try first?\nX @adarobot666'
    );
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: message, url: lobby });
        notify(t('已分享遊戲大廳', 'Arcade shared!'));
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    offerText(message + '\n' + lobby, false);
  }

  document.querySelectorAll('[data-action="share"]').forEach(function (button) {
    button.addEventListener('click', shareArcade);
  });
  document.querySelectorAll('[data-action="copy"]').forEach(function (button) {
    button.addEventListener('click', function () {
      copyText(lobby, t('已複製大廳連結', 'Link copied!'));
    });
  });
  copyInvite.addEventListener('click', function () {
    copyText(field.value, t('已複製邀請文字', 'Invitation copied!'));
  });
  document.getElementById('close-share').addEventListener('click', function () {
    dialog.close();
  });
})();

// Short, locally synthesized cues. Leave navigation and native scrolling alone.
(function () {
  var Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  var toggle = document.getElementById("sound");
  var key = "portal-sound";
  var enabled = true;
  var context;
  var lastTick = -Infinity;
  try { enabled = localStorage.getItem(key) !== "off"; } catch (e) {}
  toggle.hidden = false;
  toggle.setAttribute("aria-pressed", String(enabled));

  function cue(press) {
    if (!enabled || document.hidden) return;
    var now = performance.now();
    if (!press && (now - lastTick < 150 || !context || context.state !== "running")) return;
    try {
      if (!context) context = new Audio();
      if (context.state !== "running") context.resume().catch(function () {});
      var start = context.currentTime;
      var end = start + (press ? 0.085 : 0.047);
      var tone = context.createOscillator();
      var gain = context.createGain();
      tone.frequency.setValueAtTime(press ? 465 : 780, start);
      tone.frequency.exponentialRampToValueAtTime(press ? 760 : 580, end);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(press ? 0.075 : 0.034, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      tone.connect(gain).connect(context.destination);
      tone.start(start);
      tone.stop(end);
      lastTick = now;
    } catch (e) { /* Audio is optional in embedded browsers. */ }
  }

  toggle.addEventListener("click", function () {
    enabled = !enabled;
    toggle.setAttribute("aria-pressed", String(enabled));
    try { localStorage.setItem(key, enabled ? "on" : "off"); } catch (e) {}
    if (enabled) cue(true);
  });

  // Start mouse feedback before navigation. Taps and keyboard use click so
  // scrolling on a phone never sounds like a selection.
  var pressed;
  document.addEventListener("pointerdown", function (event) {
    pressed = event.pointerType === "mouse" && event.button === 0 && event.target.closest("a, button");
    if (pressed && pressed !== toggle) cue(true);
  });
  document.addEventListener("click", function (event) {
    var control = event.target.closest("a, button");
    if (control && control !== toggle && (event.detail === 0 || control !== pressed)) cue(true);
    pressed = null;
  }, true);

  var slideStart;
  document.querySelectorAll(".game").forEach(function (card) {
    card.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "mouse") cue(false);
    });
    card.addEventListener("touchstart", function (event) {
      slideStart = event.touches.length === 1 ? event.touches[0].clientY : null;
    }, { passive: true });
    card.addEventListener("touchmove", function (event) {
      if (slideStart != null && Math.abs(event.touches[0].clientY - slideStart) >= 18) {
        cue(false);
        slideStart = null;
      }
    }, { passive: true });
  });
})();
