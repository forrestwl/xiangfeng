/* ═══════════════════════════════════════════════════════════════════════
   handout.js · 物理实验室 A4 一页打印讲义（F8）
   —— 共享一份，只暴露 window.Handout
   —— 内容全部取自页面现有数组：KNOWLEDGE（知识要点 / 公式）+ QUIZ（前 3 题）
   —— 不修改五步学习、答题、错题本、学习报告、家长视图的任何逻辑
   —— 用法：Handout.init({ chapter:'06', section:'ch1', name:'压强' })
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 章节名（只用于页眉 / 页脚贴名字，不产生学习数据） ── */
  var CHAPTER_NAMES = {
    '01': '声现象',
    '02': '物态变化',
    '03': '光现象',
    '04': '质量与密度',
    '05': '运动和力',
    '06': '压强',
    '07': '浮力',
    '08': '简单机械',
    '09': '功和机械能',
    '10': '内能',
    '11': '电流和电路',
    '12': '电功率',
    '13': '电与磁'
  };

  var SHEET_ID = 'handoutSheet';
  var cfg = null;

  /* ─────────────────────────────────────────────────────────────
     基础工具
     ───────────────────────────────────────────────────────────── */
  function pad2(n) {
    n = String(n == null ? '' : n).replace(/[^0-9]/g, '');
    if (!n) return '';
    return n.length < 2 ? '0' + n : n;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function decodeEntities(s) {
    return String(s == null ? '' : s)
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'");
  }

  /* 把页面知识面板里的 HTML 片段转成纸面可用的纯文本 */
  function plain(html) {
    var s = String(html == null ? '' : html);
    s = s.replace(/<br\s*\/?>/gi, ' ');
    s = s.replace(/<\/?(em|b|strong|i|u|span|small|sup|sub)[^>]*>/gi, '');
    s = decodeEntities(s);
    return s.replace(/\s+/g, ' ').trim();
  }

  function clampText(s, max) {
    s = String(s == null ? '' : s).trim();
    if (s.length <= max) return s;
    return s.slice(0, Math.max(0, max - 1)).replace(/[，、；：\s]+$/, '') + '…';
  }

  /* 公式里常见 <br> / | / 全角空格分隔，拆成独立行，纸面更清楚 */
  function formulaLines(html) {
    var s = String(html == null ? '' : html);
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<\/?(em|b|strong|i|u|span|small|sup|sub)[^>]*>/gi, '');
    s = decodeEntities(s);
    return s.split(/\n+|\s*[|｜]\s*|　+|\s{2,}/)
      .map(function (x) { return x.replace(/\s+/g, ' ').trim(); })
      .filter(Boolean);
  }

  function firstSentence(s, max) {
    var t = plain(s);
    var m = t.match(/^[\s\S]*?[。！？!?]/);
    var out = m ? m[0] : t;
    if (out.length > max) out = clampText(out, max);
    return out;
  }

  function todayText() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /* ─────────────────────────────────────────────────────────────
     读取页面现有数据
     ───────────────────────────────────────────────────────────── */
  function readArray(name) {
    var v = null;
    try {
      if (name === 'KNOWLEDGE' && typeof KNOWLEDGE !== 'undefined') v = KNOWLEDGE;
      if (name === 'QUIZ' && typeof QUIZ !== 'undefined') v = QUIZ;
    } catch (e) {}
    if (!Array.isArray(v) && Array.isArray(window[name])) v = window[name];
    return Array.isArray(v) ? v : [];
  }

  function isQuizMeta(item) {
    var s = String((item && item.label || '') + (item && item.title || ''));
    return /测一测|测验|检测|小测|test/i.test(s);
  }

  /* 知识要点：过滤掉「测一测」这类非知识条目，最多 5 条 */
  function pickPoints() {
    var all = readArray('KNOWLEDGE').filter(function (k) {
      return k && (k.body || k.title || k.label);
    });
    var points = all.filter(function (k) { return !isQuizMeta(k); });
    if (points.length < 3) points = all.slice(0, 4);
    return points.slice(0, 5);
  }

  /* 公式：从 KNOWLEDGE 里取非空公式，按分隔符拆行、去重，最多 6 行 */
  function pickFormulas() {
    var all = readArray('KNOWLEDGE');
    var out = [];
    var seen = {};
    all.forEach(function (k) {
      formulaLines(k && k.formula).forEach(function (f) {
        var key = f.replace(/\s+/g, '');
        if (!key || seen[key]) return;
        seen[key] = true;
        out.push(f);
      });
    });
    return out.slice(0, 6);
  }

  /* 示例题：QUIZ 前 3 道；题库未接入时 QUIZ 就是页面内联题 */
  function pickQuestions() {
    return readArray('QUIZ').filter(function (q) {
      return q && typeof q.q === 'string';
    }).slice(0, 3);
  }

  function letter(i) {
    return String.fromCharCode(65 + i);
  }

  function optionText(opt) {
    return plain(opt).replace(/^\s*[A-Da-d]\s*[.、．:：]\s*/, '');
  }

  /* ─────────────────────────────────────────────────────────────
     配置
     ───────────────────────────────────────────────────────────── */
  function resolveConfig(options) {
    var c = options || cfg || {};
    var chapter = pad2(c.chapter);
    var section = String(c.section || '').trim();
    var name = plain(c.name || '');

    if (!name) {
      var h = document.querySelector('.top-bar h1');
      name = h ? plain(h.textContent).replace(/^[^\w一-龥]+/, '').trim() : '';
    }

    var chapterName = CHAPTER_NAMES[chapter] || '';
    var secLabel = section ? section.replace(/^ch/i, '第') + (/^ch/i.test(section) ? '节' : '') : '';

    return {
      chapter: chapter,
      chapterName: chapterName,
      section: section,
      secLabel: secLabel,
      name: name || chapterName || '学习讲义'
    };
  }

  /* ─────────────────────────────────────────────────────────────
     生成讲义 HTML
     ───────────────────────────────────────────────────────────── */
  function buildMarkup(conf) {
    var points = pickPoints();
    var formulas = pickFormulas();
    var questions = pickQuestions();

    if (!points.length && !questions.length) return '';

    var eyebrow = '物理实验室';
    if (conf.chapter) {
      eyebrow += ' · 第 ' + conf.chapter + ' 章' + (conf.chapterName ? ' ' + conf.chapterName : '');
    }

    var pointsHtml = points.map(function (k) {
      var title = plain(k.title || k.label || '知识要点');
      var body = clampText(plain(k.body), 175);
      return '<li><span class="ho-point-title">' + esc(title) + '：</span>' +
        (body ? '<span class="ho-point-body">' + esc(body) + '</span>' : '') + '</li>';
    }).join('');

    var formulaHtml = formulas.length
      ? formulas.map(function (f) {
          return '<div class="ho-formula-item">' + esc(f) + '</div>';
        }).join('')
      : '<div class="ho-formula-empty">本节以概念与规律为主，无固定公式。</div>';

    var questionsHtml = questions.length
      ? questions.map(function (q, qi) {
          var opts = Array.isArray(q.opts) ? q.opts : [];
          var ans = (typeof q.ans === 'number' && q.ans >= 0 && q.ans < opts.length) ? q.ans : -1;

          var optsHtml = opts.map(function (o, oi) {
            return '<div class="ho-opt"><span class="ho-opt-key">' + letter(oi) + '.</span>' +
              esc(optionText(o)) + '</div>';
          }).join('');

          var ansHtml = '—';
          if (ans >= 0) {
            var aText = clampText(optionText(opts[ans]), 42);
            ansHtml = letter(ans) + (aText ? '（' + esc(aText) + '）' : '');
          }

          var explain = firstSentence(q.explain, 96);
          return '<div class="ho-q">' +
            '<div class="ho-q-head"><span class="ho-q-no">' + (qi + 1) + '.</span>' +
              '<span class="ho-q-text">' + esc(plain(q.q)) + '</span></div>' +
            '<div class="ho-opts">' + optsHtml + '</div>' +
            '<div class="ho-answer"><b>答案：' + esc(ansHtml) + '</b>' +
              (explain ? ' <span class="ho-explain">解析：' + esc(explain) + '</span>' : '') +
            '</div>' +
          '</div>';
        }).join('')
      : '<div class="ho-formula-empty">本节暂无示例题。</div>';

    var footLeft = '';
    if (conf.chapter) {
      footLeft = '第' + conf.chapter + '章' + (conf.chapterName ? ' ' + conf.chapterName : '');
      if (conf.secLabel) footLeft += ' · ' + conf.secLabel;
    } else {
      footLeft = conf.name;
    }

    return '' +
      '<header class="ho-head">' +
        '<div class="ho-eyebrow">' + esc(eyebrow) + '</div>' +
        '<h1 class="ho-title">' + esc(conf.name) + ' · 学习讲义</h1>' +
        '<div class="ho-subtitle">A4 一页纸 · 知识要点 · 公式 · 3 道示例题（含答案与解析）</div>' +
      '</header>' +
      '<section class="ho-section">' +
        '<h2 class="ho-h2">知识要点</h2>' +
        '<ol class="ho-points">' + pointsHtml + '</ol>' +
      '</section>' +
      '<section class="ho-section">' +
        '<h2 class="ho-h2">公式</h2>' +
        '<div class="ho-formula-box">' + formulaHtml + '</div>' +
      '</section>' +
      '<section class="ho-section">' +
        '<h2 class="ho-h2">示例题</h2>' +
        questionsHtml +
      '</section>' +
      '<footer class="ho-foot">' +
        '<span>' + esc(footLeft) + '</span>' +
        '<span>' + esc(todayText()) + ' · 物理实验室</span>' +
      '</footer>';
  }

  /* 内容超过一页时按比例缩小字号，保证一页装下 */
  function fitToSheet(el) {
    var basePt = 10.5;
    var scale = 1;
    el.style.fontSize = basePt + 'pt';
    void el.offsetHeight;

    var guard = 0;
    while (el.scrollHeight > el.clientHeight + 1 && scale > 0.72 && guard < 20) {
      scale = Math.max(0.72, scale - 0.02);
      el.style.fontSize = (basePt * scale).toFixed(3) + 'pt';
      void el.offsetHeight;
      guard++;
    }
    el.setAttribute('data-fit-scale', scale.toFixed(2));
  }

  function removeSheet() {
    var old = document.getElementById(SHEET_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function notify(msg) {
    var t = document.createElement('div');
    t.className = 'ho-toast';
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:30px;transform:translateX(-50%);' +
      'z-index:99999;background:rgba(20,24,40,.94);color:#fff;padding:10px 16px;' +
      'border-radius:10px;font:13px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:86vw;text-align:center;';
    document.body.appendChild(t);
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, 2600);
  }

  /* iOS 判定（含 iPadOS 桌面 UA） */
  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  /* iOS 兜底：把 A4 讲义缩小显示出来 + 给出「分享 → 打印」路径
     （2026-12-03 林叔反馈「打印机没反应」：iOS Safari 调 window.print() 无效） */
  function showShareHint(cleanup, sheet) {
    var oldBar = document.querySelector('.ho-ios-hint');
    if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);
    var oldBack = document.querySelector('.ho-ios-backdrop');
    if (oldBack && oldBack.parentNode) oldBack.parentNode.removeChild(oldBack);

    function close() {
      var b = document.querySelector('.ho-ios-hint');
      if (b && b.parentNode) b.parentNode.removeChild(b);
      var k = document.querySelector('.ho-ios-backdrop');
      if (k && k.parentNode) k.parentNode.removeChild(k);
      if (sheet) {
        sheet.style.left = '';
        sheet.style.top = '';
        sheet.style.transform = '';
        sheet.style.transformOrigin = '';
        sheet.style.zIndex = '';
        sheet.style.boxShadow = '';
      }
      if (typeof cleanup === 'function') cleanup();
    }

    /* 遮罩 + 讲义预览 */
    if (sheet) {
      var back = document.createElement('div');
      back.className = 'ho-ios-backdrop';
      back.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(8,10,18,.92);' +
        'overflow:auto;-webkit-overflow-scrolling:touch;';
      back.addEventListener('click', function (ev) { if (ev.target === back) close(); });
      document.body.appendChild(back);

      var vw = Math.min(window.innerWidth, 620) - 20;
      var w = sheet.offsetWidth || 794;
      var k = Math.min(1, vw / w);
      sheet.style.left = '50%';
      sheet.style.top = '14px';
      sheet.style.transformOrigin = 'top center';
      sheet.style.transform = 'translateX(-50%) scale(' + k + ')';
      sheet.style.zIndex = '99998';
      sheet.style.boxShadow = '0 12px 44px rgba(0,0,0,.55)';
    }

    var bar = document.createElement('div');
    bar.className = 'ho-ios-hint';
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100000;' +
      'background:rgba(18,22,36,.98);color:#fff;padding:12px 14px 16px;' +
      'box-shadow:0 -8px 28px rgba(0,0,0,.45);' +
      'font:13px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;';
    bar.innerHTML =
      '<div style="display:flex;align-items:flex-start;gap:10px;">' +
        '<div style="flex:1;">' +
          '<div style="font-weight:600;margin-bottom:4px;">讲义已生成（上面白纸就是）</div>' +
          '<div style="color:rgba(255,255,255,.78);">点浏览器的“分享”按钮 → 选“打印”，即可出纸质版或 PDF。</div>' +
        '</div>' +
        '<button type="button" class="ho-ios-close" style="flex:none;border:1px solid rgba(255,255,255,.25);' +
          'background:transparent;color:#fff;border-radius:8px;padding:6px 12px;font-size:13px;">关闭</button>' +
      '</div>';

    bar.querySelector('.ho-ios-close').addEventListener('click', close);
    document.body.appendChild(bar);
  }

  /* ─────────────────────────────────────────────────────────────
     对外：build / print / init
     ───────────────────────────────────────────────────────────── */
  function build(options) {
    var conf = resolveConfig(options);
    var html = buildMarkup(conf);
    if (!html) return null;

    removeSheet();

    var el = document.createElement('div');
    el.id = SHEET_ID;
    el.className = 'handout-sheet';
    el.setAttribute('role', 'document');
    el.setAttribute('aria-label', conf.name + ' A4 打印讲义');
    el.innerHTML = html;
    document.body.appendChild(el);
    fitToSheet(el);
    return el;
  }

  function printHandout(options) {
    var el = build(options);
    if (!el) {
      notify('本节暂无可用讲义内容');
      return;
    }

    var cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    if ('onafterprint' in window) {
      window.addEventListener('afterprint', cleanup);
    }

    /* iOS Safari 不支持 window.print()：调了不报错也不弹框 → 用户看到「没反应」
       （2026-12-03 林叔反馈）改为保留讲义 + 明确指引用户走「分享 → 打印」 */
    if (isIOS() || typeof window.print !== 'function') {
      showShareHint(cleanup, el);
      return;
    }

    /* build 里已强制排版完成，这里同步唤起打印，保留用户手势（移动端更稳） */
    try {
      window.print();
    } catch (e) {
      showShareHint(cleanup, el);
    }

    /* 兜底：部分浏览器不触发 afterprint */
    setTimeout(cleanup, 60000);
  }

  var injectTries = 0;
  function injectButton() {
    var bar = document.querySelector('.top-bar');
    if (!bar) {
      if (injectTries++ < 20) setTimeout(injectButton, 150);
      return;
    }

    var tools = bar.querySelector('.feat-tools');
    if (!tools) {
      tools = document.createElement('div');
      tools.className = 'feat-tools';
      tools.style.cssText = 'display:flex;align-items:center;gap:5px;flex-shrink:0;margin-left:2px;';
      bar.appendChild(tools);
    }
    if (tools.querySelector('.ho-btn')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ho-btn';
    btn.textContent = '🖨';
    btn.title = '打印 A4 讲义';
    btn.setAttribute('aria-label', '打印 A4 一页讲义');
    btn.addEventListener('click', function () { printHandout(); });
    tools.appendChild(btn);
  }

  function init(options) {
    cfg = options || {};
    injectButton();
  }

  window.Handout = {
    init: init,
    build: build,
    print: printHandout,
    close: removeSheet
  };
})();
