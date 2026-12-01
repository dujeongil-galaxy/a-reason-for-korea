/* ============================================================
   哈韩，也要有一个理由 — interactions (4 languages)

   Page copy for every language is baked into that language's static
   HTML by scripts/build-i18n.mjs. This file only handles:
     - scroll reveal
     - the lamp counter
     - the "write your own reason" card
   Runtime strings come from window.SITE_I18N[body[data-lang]].js.

   No network calls. No tracking. User input goes through textContent.
   ============================================================ */
(function () {
  'use strict';

  var lang = document.body.getAttribute('data-lang') || 'zh';
  var all = window.SITE_I18N || {};
  var strings = (all[lang] && all[lang].js) || (all.zh && all.zh.js) || {};
  function t(key, fallback) {
    return Object.prototype.hasOwnProperty.call(strings, key) ? strings[key] : fallback;
  }

  /* 2026-12-01 站长指令：全站不做任何自动展开 / 自动显现。
     - 歌词 <details> 的初始态由 HTML 决定（无 open = 收起），脚本不再干预；
     - 滚动显现（reveal）整段移除，内容静态直显；
     - 折叠内容统一由页头「全部展开」开关手动控制。 */

  /* ---- a small lamp, stored only in this browser ---- */
  var STORE_KEY = 'a-reason-lamp-count';
  var lampArt = document.getElementById('lampArt');
  var lampButton = document.getElementById('lampButton');
  var lampButtonText = document.getElementById('lampButtonText');
  var lampCountEl = document.getElementById('lampCount');
  var lampOffText = lampButtonText ? lampButtonText.textContent : ''; /* already localised in HTML */
  var count = 0;

  try {
    var saved = window.localStorage.getItem(STORE_KEY);
    if (saved !== null) {
      var parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= 0) { count = parsed; }
    }
  } catch (e) {
    /* storage may be blocked; the button still works for this visit */
  }

  function renderLamp() {
    if (lampCountEl) { lampCountEl.textContent = String(count); }
    if (count > 0 && lampArt) { lampArt.classList.add('is-lit'); }
    if (count > 0 && lampButton) { lampButton.classList.add('is-on'); }
    if (lampButtonText) {
      lampButtonText.textContent = count > 0 ? t('lamp.on', '再留一盏灯') : lampOffText;
    }
  }

  renderLamp();

  if (lampButton) {
    lampButton.addEventListener('click', function () {
      count += 1;
      try { window.localStorage.setItem(STORE_KEY, String(count)); } catch (e) { /* ignore */ }
      renderLamp();
      if (lampArt) {
        lampArt.classList.remove('is-lit');
        /* restart the gentle blink animation */
        void lampArt.offsetWidth;
        lampArt.classList.add('is-lit');
      }
    });
  }

  /* ---- write your own reason ---- */
  var input = document.getElementById('myReason');
  var makeCard = document.getElementById('makeCard');
  var cardArea = document.getElementById('cardArea');
  var cardText = document.getElementById('cardText');
  var copyCard = document.getElementById('copyCard');
  var copyStatus = document.getElementById('copyStatus');
  var fallbackText = t('card.fallback', '我喜欢这里，因为它让善意有落脚的地方。');

  function buildCard() {
    if (!input || !cardText || !cardArea) { return; }
    var value = input.value.trim() || fallbackText;
    cardText.textContent = value;               /* textContent keeps user input inert */
    cardArea.hidden = false;
    if (copyStatus) { copyStatus.textContent = ''; }
  }

  if (makeCard) { makeCard.addEventListener('click', buildCard); }
  if (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); buildCard(); }
    });
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  if (copyCard) {
    copyCard.addEventListener('click', function () {
      var text = (cardText && cardText.textContent) || '';
      var full = text + t('copy.suffix', '\n—— 哈韩，也要有一个理由 · 这个世界不能没有小猫');
      copyToClipboard(full).then(function () {
        if (copyStatus) { copyStatus.textContent = t('copy.ok', '已复制，可以贴给朋友了。'); }
      }).catch(function () {
        if (copyStatus) { copyStatus.textContent = t('copy.fail', '复制没成功，可以直接选中卡片文字。'); }
      });
    });
  }

  /* ---- 手机端导航（2026-11-27 站长指令） ----
     一级 = 头部菜单键（语言切换 CN 左边）；二级 = 导航项；
     三级 = 站长推荐子项，面板从**左侧**展开（CSS translateX(-100%) → 0），不是从右边。
     纯本地逻辑，无网络请求。 */
  (function () {
    var toggle = document.querySelector('.nav-toggle');
    var panel = document.getElementById('mobile-nav');
    if (!toggle || !panel) { return; }
    var parentBtn = panel.querySelector('.mobile-nav-parent');
    var subPane = document.getElementById('mobile-nav-picks');
    var backBtn = panel.querySelector('.mobile-nav-back');
    var SUB_MS = 300;

    function isSubOpen() { return panel.classList.contains('is-sub-open'); }

    function closeSub() {
      if (!subPane) { return; }
      panel.classList.remove('is-sub-open');
      if (parentBtn) { parentBtn.setAttribute('aria-expanded', 'false'); }
      window.setTimeout(function () {
        if (!isSubOpen()) { subPane.hidden = true; }
      }, SUB_MS);
    }

    function openSub() {
      if (!subPane) { return; }
      subPane.hidden = false;
      void subPane.offsetWidth; /* 强制回流，让滑入从屏外开始 */
      panel.classList.add('is-sub-open');
      if (parentBtn) { parentBtn.setAttribute('aria-expanded', 'true'); }
    }

    function setPanel(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
      if (!open) { closeSub(); }
    }

    toggle.addEventListener('click', function () {
      setPanel(panel.hidden);
    });

    if (parentBtn) {
      parentBtn.addEventListener('click', function () {
        if (isSubOpen()) { closeSub(); } else { openSub(); }
      });
    }

    if (backBtn) { backBtn.addEventListener('click', closeSub); }

    panel.addEventListener('click', function (e) {
      var target = e.target;
      var link = target && target.closest ? target.closest('a[href^="#"]') : null;
      if (link) { setPanel(false); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if (isSubOpen()) { closeSub(); return; }
      if (!panel.hidden) { setPanel(false); toggle.focus(); }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 720 && !panel.hidden) { setPanel(false); }
    });
  })();

  /* ---- 分区搜索（看韩剧 / 听K-POP / 游戏）；中文支持拼音与首字母模糊 ---- */
  (function () {
    var PY = window.SXG_PINYIN || {};
    var isZh = (lang === 'zh');
    function pyOf(s) {
      var full = '', ini = '';
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i), p = PY[ch];
        if (p) { full += p; ini += p.charAt(0); }
        else { var lc = ch.toLowerCase(); if ((lc >= 'a' && lc <= 'z') || (lc >= '0' && lc <= '9')) { full += lc; ini += lc; } }
      }
      return { full: full, ini: ini };
    }
    var SCOPES = [
      { box: 'searchDrama', containers: ['picks-dramas'] },
      { box: 'searchKpop', containers: ['picks-kpop'] },
      { box: 'searchPC', containers: ['picks-pc-games'] },
      { box: 'searchMobile', containers: ['picks-mobile-games'] }
    ];
    SCOPES.forEach(function (sc) {
      var inp = document.getElementById(sc.box);
      if (!inp) return;
      var cards = [];
      sc.containers.forEach(function (id) {
        var c = document.getElementById(id);
        if (c) cards = cards.concat(Array.prototype.slice.call(c.querySelectorAll('.pick-card')));
      });
      var meta = cards.map(function (card) {
        var text = card.textContent || '';
        var raw = text.toLowerCase().replace(/\s+/g, '');
        var p = isZh ? pyOf(text) : null;
        return { card: card, raw: raw, full: p ? p.full : '', ini: p ? p.ini : '' };
      });
      inp.addEventListener('input', function () {
        var q = inp.value.trim().toLowerCase();
        var qn = q.replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
        meta.forEach(function (o) {
          var hit = !qn || o.raw.indexOf(qn) >= 0 || (isZh && (o.full.indexOf(qn) >= 0 || o.ini.indexOf(qn) >= 0));
          o.card.style.display = hit ? '' : 'none';
        });
      });
    });
  })();

  /* ---- 站长推荐下拉菜单：改为点击展开（2026-12-01 站长指令）----
     不再 hover / focus 自动弹出。点触发文字切换 is-open；点页面别处或 Esc 收起；
     点子项立即收起。CSS 的透明桥与 :hover/:focus-within 触发已一并移除。 */
  (function () {
    var dd = document.querySelector('.nav-dropdown');
    if (!dd) return;
    var trigger = dd.querySelector('a');
    function closeNow() { dd.classList.remove('is-open'); }
    if (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault(); /* 触发键不再跳 #picks，只负责展开/收起 */
        dd.classList.toggle('is-open');
      });
    }
    document.addEventListener('click', function (e) {
      if (dd.contains(e.target)) return;
      closeNow();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNow();
    });
    var links = dd.querySelectorAll('.nav-dropdown-menu a');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', closeNow);
    });
  })();

  /* ---- 全站展开/收起总开关（2026-12-01 站长指令）----
     手动控制两类折叠内容：歌词 <details> 与桌面端附页（.is-open）。
     页面加载时不自动展开任何内容；开关状态只由点击驱动。 */
  (function () {
    var btn = document.querySelector('.expand-all-toggle');
    if (!btn) return;
    var label = btn.querySelector('.expand-all-text');
    var icon = btn.querySelector('.expand-all-icon');
    var targets = [].slice.call(document.querySelectorAll('details.lyrics-block'))
      .concat([].slice.call(document.querySelectorAll('[id="1thek-note"], [id="film-note"]')));
    if (!targets.length) { btn.hidden = true; return; }

    function isOpen(node) {
      return node.tagName === 'DETAILS' ? node.open : node.classList.contains('is-open');
    }
    function setOpen(node, open) {
      if (node.tagName === 'DETAILS') {
        node.open = open;
      } else {
        node.classList.toggle('is-open', open);
        /* 附页链接的 aria-expanded 同步 */
        var link = document.querySelector('a[href="#' + node.id + '"]');
        if (link) link.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }
    function render() {
      var allOpen = targets.every(isOpen);
      btn.setAttribute('aria-pressed', allOpen ? 'true' : 'false');
      if (label) label.textContent = t(allOpen ? 'expandAll.collapse' : 'expandAll.expand',
        allOpen ? '\u5168\u90e8\u6536\u8d77' : '\u5168\u90e8\u5c55\u5f00');
      if (icon) icon.textContent = allOpen ? '\u25be' : '\u25b8';
    }
    btn.addEventListener('click', function () {
      var next = !targets.every(isOpen);
      targets.forEach(function (node) { setOpen(node, next); });
      render();
    });
    /* 用户手动点开/收起单个内容时，开关显示跟随实际状态 */
    targets.forEach(function (node) {
      if (node.tagName === 'DETAILS') {
        node.addEventListener('toggle', render);
      }
    });
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      if (a.getAttribute('href') === '#1thek-note' || a.getAttribute('href') === '#film-note') {
        window.setTimeout(render, 0);
      }
    });
    render();
  })();

  /* 附页（appendix）在桌面端默认收起（站长 2026-11-25 指令）：
     点击「附页：…」按钮才展开，再点一次收起；手机端不拦，保持原来的直接跳转。 */
  (function () {
    var desktop = window.matchMedia('(min-width: 721px)');
    var APPENDIX_IDS = ['1thek-note', 'film-note'];
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#' || href.length < 2) return;
      var panel = document.getElementById(href.slice(1));
      if (!panel || APPENDIX_IDS.indexOf(panel.id) < 0) return;
      if (!desktop.matches) return;
      e.preventDefault();
      var open = panel.classList.toggle('is-open');
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  })();
})();
