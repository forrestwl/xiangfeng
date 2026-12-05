/* ═══════════════════════════════════════════════════════════════════════
   features.js · 物理实验室共享功能库
   F4 学习报告（canvas 生成 / 分享 / 保存）
   F5 家长视图（4 位 PIN · 本机数据汇总）
   —— 纯原生 JS，无框架、无构建、无外链；file:// 可直接运行
   —— 包在 IIFE 内，只暴露 window.Features
   —— 不修改各页面原有的五步 / 答题 / 错题本逻辑
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────────
     静态目录：章节 / 节 / 存储键
     仅用于给本机数据「贴名字」，不产生任何新学习数据
     ───────────────────────────────────────────────────────────── */
  var CHAPTERS = [
    { num: '01', name: '声现象', sections: [
      ['physics_sound_ch1', 'ch1', '声音的产生与传播'],
      ['physics_sound_ch2', 'ch2', '声音的特性'],
      ['physics_sound_ch3', 'ch3', '声的利用'],
      ['physics_sound_ch4', 'ch4', '噪声的危害和控制']
    ] },
    { num: '02', name: '物态变化', sections: [
      ['physics_temp_ch1', 'ch1', '温度'],
      ['physics_melt_ch2', 'ch2', '熔化和凝固'],
      ['physics_boil_ch3', 'ch3', '汽化和液化'],
      ['physics_subl_ch4', 'ch4', '升华和凝华']
    ] },
    { num: '03', name: '光现象', sections: [
      ['physics_light_ch1', 'ch1', '光的传播'],
      ['physics_reflect_ch2', 'ch2', '光的反射'],
      ['physics_refract_ch3', 'ch3', '光的折射'],
      ['physics_lens_ch4', 'ch4', '透镜'],
      ['physics_imaging_ch5', 'ch5', '凸透镜成像规律'],
      ['physics_dispersion_ch6', 'ch6', '光的色散']
    ] },
    { num: '04', name: '质量与密度', sections: [
      ['physics_zhi_liang_yu_mi_du_ch1', 'ch1', '质量'],
      ['physics_zhi_liang_yu_mi_du_ch2', 'ch2', '密度'],
      ['physics_zhi_liang_yu_mi_du_ch3', 'ch3', '测量密度'],
      ['physics_zhi_liang_yu_mi_du_ch4', 'ch4', '密度应用']
    ] },
    { num: '05', name: '运动和力', sections: [
      ['physics_05_ch1_v2', 'ch1', '牛顿第一定律'],
      ['physics_05_ch2_v2', 'ch2', '惯性'],
      ['physics_05_ch3_v2', 'ch3', '二力平衡'],
      ['physics_05_ch4_v2', 'ch4', '摩擦力']
    ] },
    { num: '06', name: '压强', sections: [
      ['physics_06_ch1_v2', 'ch1', '压强'],
      ['physics_06_ch2_v2', 'ch2', '液体压强'],
      ['physics_06_ch3_v2', 'ch3', '大气压强'],
      ['physics_06_ch4_v2', 'ch4', '流体压强与流速']
    ] },
    { num: '07', name: '浮力', sections: [
      ['physics_fu_li_ch1', 'ch1', '浮力'],
      ['physics_fu_li_ch2', 'ch2', '阿基米德原理'],
      ['physics_fu_li_ch3', 'ch3', '浮沉条件'],
      ['physics_fu_li_ch4', 'ch4', '浮力应用']
    ] },
    { num: '08', name: '简单机械', sections: [
      ['physics_jian_dan_ji_xie_ch1', 'ch1', '杠杆'],
      ['physics_jian_dan_ji_xie_ch2', 'ch2', '滑轮'],
      ['physics_jian_dan_ji_xie_ch3', 'ch3', '斜面'],
      ['physics_jian_dan_ji_xie_ch4', 'ch4', '机械效率']
    ] },
    { num: '09', name: '功和机械能', sections: [
      ['physics_gong_he_ji_xie_neng_ch1', 'ch1', '功'],
      ['physics_gong_he_ji_xie_neng_ch2', 'ch2', '功率'],
      ['physics_gong_he_ji_xie_neng_ch3', 'ch3', '动能和势能'],
      ['physics_gong_he_ji_xie_neng_ch4', 'ch4', '机械能守恒']
    ] },
    { num: '10', name: '内能', sections: [
      ['physics_nei_neng_ch1', 'ch1', '分子热运动'],
      ['physics_nei_neng_ch2', 'ch2', '内能和比热容'],
      ['physics_nei_neng_ch3', 'ch3', '热值'],
      ['physics_nei_neng_ch4', 'ch4', '热机']
    ] },
    { num: '11', name: '电流和电路', sections: [
      ['physics_dian_liu_he_dian_lu_ch1', 'ch1', '电荷和电路'],
      ['physics_dian_liu_he_dian_lu_ch2', 'ch2', '电流和电压'],
      ['physics_dian_liu_he_dian_lu_ch3', 'ch3', '电阻'],
      ['physics_dian_liu_he_dian_lu_ch4', 'ch4', '欧姆定律'],
      ['physics_dian_liu_he_dian_lu_ch5', 'ch5', '串并联电路'],
      ['physics_dian_liu_he_dian_lu_ch6', 'ch6', '伏安法测电阻']
    ] },
    { num: '12', name: '电功率', sections: [
      ['physics_dian_gong_lv_ch1', 'ch1', '电能'],
      ['physics_dian_gong_lv_ch2', 'ch2', '电功率'],
      ['physics_dian_gong_lv_ch3', 'ch3', '焦耳定律'],
      ['physics_dian_gong_lv_ch4', 'ch4', '家庭电路与安全用电']
    ] },
    { num: '13', name: '电与磁', sections: [
      ['physics_dian_yu_ci_ch1', 'ch1', '磁现象'],
      ['physics_dian_yu_ci_ch2', 'ch2', '电流的磁效应'],
      ['physics_dian_yu_ci_ch3', 'ch3', '电磁铁'],
      ['physics_dian_yu_ci_ch4', 'ch4', '电动机'],
      ['physics_dian_yu_ci_ch5', 'ch5', '磁生电']
    ] }
  ];

  var CHAPTER_BY_NUM = {};
  var SECTION_META = {};          // key -> meta
  var SECTION_META_BY_CH = {};    // '06' -> [meta...]

  CHAPTERS.forEach(function (ch) {
    CHAPTER_BY_NUM[ch.num] = ch;
    var num = parseInt(ch.num, 10);
    var stepsTotal = num <= 6 ? 5 : 4;   // 01–06 为五步 v2；07–13 为旧四步
    SECTION_META_BY_CH[ch.num] = [];
    ch.sections.forEach(function (s, i) {
      var meta = {
        key: s[0],
        chapter: ch.num,
        chapterName: ch.name,
        sec: s[1],
        secName: s[2],
        index: i + 1,
        stepsTotal: stepsTotal
      };
      SECTION_META[s[0]] = meta;
      SECTION_META_BY_CH[ch.num].push(meta);
    });
  });

  var PIN_KEY = 'physics_parent_pin';
  var WRONG_BOOK_KEY = 'physics_wrongbook';
  var REPORT_PREFIX = 'physics_report_';
  var DEFAULT_PIN = '0000';
  var STEP_NAMES = ['看演示', '试一试', '想一想', '练一练', '测一测'];
  var MAX_DURATION_MS = 6 * 60 * 60 * 1000;

  /* ─────────────────────────────────────────────────────────────
     模块状态
     ───────────────────────────────────────────────────────────── */
  var inited = false;
  var cfg = null;                 // { chapter, section, name }
  var sectionKey = '';
  var reportKey = '';
  var sectionMeta = null;
  var startedAt = 0;              // 本次学习起始时间（毫秒）
  var lastQuizDone = false;       // 用于识别「交卷」这一瞬间
  var pollTimer = null;
  var reportObserver = null;
  var pinFails = 0;
  var currentCanvas = null;
  var currentRecord = null;

  /* ─────────────────────────────────────────────────────────────
     工具函数
     ───────────────────────────────────────────────────────────── */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) { return false; }
  }

  function normalizeChapter(ch) {
    var s = String(ch == null ? '' : ch).replace(/\D/g, '');
    if (!s) return '';
    return s.length === 1 ? '0' + s : s;
  }

  function resolveSection(chapter, section) {
    var ch = normalizeChapter(chapter);
    var sec = String(section == null ? 'ch1' : section);
    var list = SECTION_META_BY_CH[ch] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].sec === sec) return list[i];
    }
    var num = parseInt(sec.replace(/\D/g, ''), 10) || 1;
    return {
      key: 'physics_' + ch + '_' + sec,
      chapter: ch,
      chapterName: (CHAPTER_BY_NUM[ch] && CHAPTER_BY_NUM[ch].name) || ('第 ' + ch + ' 章'),
      sec: sec,
      secName: '',
      index: num,
      stepsTotal: 5
    };
  }

  function fmtDuration(ms) {
    var sec = Math.max(0, Math.round((ms || 0) / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m > 0 ? m + ' 分 ' + s + ' 秒' : s + ' 秒';
  }

  function fmtDateTime(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function fmtTime(ts) {
    if (!ts || !isFinite(ts)) return '—';
    var d = new Date(ts);
    var now = new Date();
    var hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
    var md = (d.getMonth() + 1) + '-' + pad2(d.getDate());
    if (d.getFullYear() === now.getFullYear()) return md + ' ' + hm;
    return d.getFullYear() + '-' + md + ' ' + hm;
  }

  function readPin() {
    try {
      var v = localStorage.getItem(PIN_KEY);
      if (v && /^\d{4}$/.test(v)) return v;
    } catch (e) {}
    return DEFAULT_PIN;
  }

  function ensurePinDefault() {
    try {
      var v = localStorage.getItem(PIN_KEY);
      if (v == null) localStorage.setItem(PIN_KEY, DEFAULT_PIN);
    } catch (e) {}
  }

  function globalToast(msg) {
    var el = document.getElementById('featGlobalToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'featGlobalToast';
      el.className = 'feat-global-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._featTimer);
    el._featTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ─────────────────────────────────────────────────────────────
     初始化
     ───────────────────────────────────────────────────────────── */
  function init(options) {
    if (inited) return;
    inited = true;
    cfg = options || {};
    sectionMeta = resolveSection(cfg.chapter, cfg.section);
    sectionKey = sectionMeta.key;
    reportKey = REPORT_PREFIX + sectionMeta.chapter + '_' + sectionMeta.sec;

    ensurePinDefault();

    // 起始时间：若上一次报告是「未完成」状态则沿用；否则本次从打开页面算起
    var existing = readJSON(reportKey, null);
    if (existing && typeof existing.startedAt === 'number' && !existing.finishedAt) {
      startedAt = existing.startedAt;
    } else {
      startedAt = Date.now();
    }

    // 页面打开时已经完成过的，不重复自动弹报告
    var st = readJSON(sectionKey, {});
    lastQuizDone = !!(st && st.quizDone === true);

    injectTools();
    watchQuizState();
    bindEscape();
    bindSwipe();
    patchGoStep();
  }

  /* ─────────────────────────────────────────────────────────────
     切步时回到顶部（2026-12-03 林叔反馈「上面显示不全」）
     手机上读到一半往下滑，再切到下一步时新内容仍停在原滚动位置，
     顶部就被顶出去了。给各页的 goStep 包一层，先进顶再渲染。
     ───────────────────────────────────────────────────────────── */
  function patchGoStep() {
    var install = function () {
      try {
        var orig = window.goStep;
        if (typeof orig !== 'function' || orig.__ocScrollTop) return;
        var wrapped = function () {
          try {
            window.scrollTo(0, 0);
            var se = document.scrollingElement || document.documentElement;
            if (se) se.scrollTop = 0;
          } catch (e) {}
          return orig.apply(this, arguments);
        };
        wrapped.__ocScrollTop = true;
        window.goStep = wrapped;
      } catch (e) {}
    };
    install();
    // 页面脚本可能比 features.js 晚执行，再补一次
    if (document.readyState !== 'complete') {
      window.addEventListener('load', install);
    }
    setTimeout(install, 300);
  }

  /* ─────────────────────────────────────────────────────────────
     顶栏小按钮
     ───────────────────────────────────────────────────────────── */
  function injectTools() {
    var bar = document.querySelector('.top-bar');
    if (!bar) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectTools);
      }
      return;
    }
    if (bar.querySelector('.feat-tools')) return;

    var tools = document.createElement('div');
    tools.className = 'feat-tools';

    var reportBtn = document.createElement('button');
    reportBtn.type = 'button';
    reportBtn.className = 'feat-btn feat-btn-report';
    reportBtn.title = '生成学习报告';
    reportBtn.setAttribute('aria-label', '生成学习报告');
    reportBtn.textContent = '📊';
    reportBtn.addEventListener('click', openReportManual);

    var parentBtn = document.createElement('button');
    parentBtn.type = 'button';
    parentBtn.className = 'feat-btn feat-btn-parent';
    parentBtn.title = '家长视图（需密码）';
    parentBtn.setAttribute('aria-label', '家长视图，需要 4 位密码');
    parentBtn.textContent = '👪';
    parentBtn.addEventListener('click', openPinDialog);

    tools.appendChild(reportBtn);
    tools.appendChild(parentBtn);
    bar.appendChild(tools);
  }

  /* ─────────────────────────────────────────────────────────────
     F4 · 交卷检测（只观察，不改原逻辑）
     ───────────────────────────────────────────────────────────── */
  function watchQuizState() {
    var view = document.getElementById('stepView');
    if (view && typeof MutationObserver !== 'undefined') {
      reportObserver = new MutationObserver(function () {
        if (pollTimer) clearTimeout(pollTimer);
        pollTimer = setTimeout(checkQuizTransition, 40);
      });
      reportObserver.observe(view, { childList: true, subtree: true, characterData: true });
    } else {
      // 极端环境兜底：轻量轮询，不触碰页面状态
      setInterval(checkQuizTransition, 900);
    }
  }

  function checkQuizTransition() {
    var st = readJSON(sectionKey, {});
    var qd = !!(st && st.quizDone === true);
    if (!qd) {
      if (lastQuizDone) startedAt = Date.now();   // 重新测验 → 重新计时
      lastQuizDone = false;
      return;
    }
    if (lastQuizDone) return;                    // 已完成状态，不重复弹
    lastQuizDone = true;
    // 交卷后自动生成报告
    try {
      var rec = buildReport(false);
      persistReport(rec);
      showReportOverlay(rec);
    } catch (e) {
      // 报告失败不打断学习流程
    }
  }

  /* ─────────────────────────────────────────────────────────────
     F4 · 数据（全部来自现有 localStorage）
     ───────────────────────────────────────────────────────────── */
  function makeComment(score, total) {
    var name = sectionMeta.secName || sectionMeta.chapterName || '这一节';
    if (!total) return '继续加油，完成「测一测」就能看到完整的学习报告。';
    if (score === total) return '全部答对，' + name + '掌握得很扎实，继续保持！';
    var rate = score / total;
    if (rate >= 0.8) return '答对 ' + score + ' 题，基础不错；把错题对照解析再看一遍就更稳了。';
    if (rate >= 0.6) return '答对 ' + score + ' 题，已经及格；错题别跳过，弄懂后再测一次。';
    return '这节还有几处没弄懂，建议回到「看演示」和「试一试」再看一遍。';
  }

  function makeCode(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 100000000;
    var s = String(h);
    while (s.length < 8) s = '0' + s;
    return s.slice(0, 4) + '-' + s.slice(4);
  }

  function buildReport(reuseExisting) {
    var st = readJSON(sectionKey, {});
    if (!st || typeof st !== 'object' || Array.isArray(st)) st = {};

    var answers = Array.isArray(st.quizAnswers) ? st.quizAnswers : [];
    var total = answers.length || 5;
    var score = 0;
    var wrong = [];
    var wb = readJSON(WRONG_BOOK_KEY, {});
    if (!wb || typeof wb !== 'object' || Array.isArray(wb)) wb = {};

    for (var i = 0; i < total; i++) {
      var ok = answers[i] === true;
      if (ok) { score++; continue; }
      var entry = wb[sectionMeta.chapter + '_' + sectionMeta.sec + '_' + i];
      var q = entry && typeof entry.q === 'string' ? entry.q : '';
      var correct = '';
      if (entry && Array.isArray(entry.opts) && typeof entry.correct === 'number') {
        correct = entry.opts[entry.correct] || '';
      }
      wrong.push({
        ref: sectionMeta.chapter + '-' + sectionMeta.sec + '-第' + (i + 1) + '题',
        idx: i,
        q: q,
        question: q,
        correct: correct,
        picked: entry && typeof entry.picked === 'number' ? entry.picked : null
      });
    }

    var old = readJSON(reportKey, null);
    var now = Date.now();
    var same = !!(reuseExisting && old && old.finishedAt &&
      old.score === score && old.total === total && old.wrongCount === wrong.length);
    var finishedAt = same ? old.finishedAt : now;
    var durationMs = (same && typeof old.durationMs === 'number')
      ? old.durationMs
      : Math.max(0, Math.min(finishedAt - startedAt, MAX_DURATION_MS));

    var steps = [];
    if (Array.isArray(st.stepDone)) steps = st.stepDone.slice(0, 5).map(function (v) { return v === true; });
    while (steps.length < 5) steps.push(false);

    var accuracy = Math.round((score / total) * 100);
    var dateStr = fmtDateTime(finishedAt);
    var durationText = fmtDuration(durationMs);
    var comment = makeComment(score, total);
    var sectionName = sectionMeta.secName || cfg.name || sectionMeta.chapterName;

    var rec = {
      version: 1,
      chapter: sectionMeta.chapter,
      chapterName: sectionMeta.chapterName,
      section: sectionMeta.sec,
      sectionName: sectionName,
      name: sectionName,
      index: sectionMeta.index,
      score: score,
      total: total,
      accuracy: accuracy,
      accuracyText: accuracy + '%',
      wrongCount: wrong.length,
      wrong: wrong,
      steps: steps,
      startedAt: startedAt,
      finishedAt: finishedAt,
      durationMs: durationMs,
      durationText: durationText,
      dateStr: dateStr,
      comment: comment,
      generatedAt: now
    };
    rec.code = makeCode(rec.chapter + rec.section + rec.score + rec.durationText + rec.dateStr);
    rec.canvas = drawReport(rec);
    return rec;
  }

  function persistReport(rec) {
    var copy = {};
    Object.keys(rec).forEach(function (k) {
      if (k !== 'canvas') copy[k] = rec[k];
    });
    writeJSON(reportKey, copy);
  }

  /* ─────────────────────────────────────────────────────────────
     F4 · Canvas 绘制（750 × 1100）
     ───────────────────────────────────────────────────────────── */
  function drawReport(rec) {
    var W = 750, H = 1100, PAD = 48, CW = W - PAD * 2;
    var cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    var ctx = cv.getContext('2d');
    if (!ctx) return cv;

    function setFont(weight, size) {
      ctx.font = weight + ' ' + size + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif';
    }

    function rrect(x, y, w, h, r) {
      var rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    function fitText(text, maxWidth) {
      text = String(text == null ? '' : text);
      if (ctx.measureText(text).width <= maxWidth) return text;
      var chars = Array.from ? Array.from(text) : text.split('');
      var out = '';
      for (var i = 0; i < chars.length; i++) {
        var next = out + chars[i];
        if (ctx.measureText(next + '…').width > maxWidth) break;
        out = next;
      }
      return out + '…';
    }

    function wrapText(text, maxWidth) {
      text = String(text == null ? '' : text);
      var chars = Array.from ? Array.from(text) : text.split('');
      var lines = [];
      var line = '';
      for (var i = 0; i < chars.length; i++) {
        var next = line + chars[i];
        if (line && ctx.measureText(next).width > maxWidth) {
          lines.push(line);
          line = chars[i];
        } else {
          line = next;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function divider(y) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD, y);
      ctx.lineTo(W - PAD, y);
      ctx.stroke();
    }

    /* 背景 */
    ctx.fillStyle = '#0b0e1a';
    ctx.fillRect(0, 0, W, H);
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#161d38');
    bg.addColorStop(0.52, '#0e1526');
    bg.addColorStop(1, '#090d18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(120, 10, 0, 120, 10, 600);
    glow.addColorStop(0, 'rgba(79,172,254,0.18)');
    glow.addColorStop(1, 'rgba(79,172,254,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, 650);

    var bar = ctx.createLinearGradient(0, 0, W, 0);
    bar.addColorStop(0, '#007AFF');
    bar.addColorStop(1, '#4FACFE');
    ctx.fillStyle = bar;
    ctx.fillRect(0, 0, W, 5);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    /* 标题 */
    setFont(600, 23);
    ctx.fillStyle = '#4FACFE';
    ctx.fillText('物理实验室 · 学习报告', PAD, 76);

    setFont(500, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(rec.chapter + ' ' + rec.chapterName + ' · 第 ' + rec.index + ' 节', PAD, 130);

    setFont(800, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(fitText(rec.sectionName, CW), PAD, 194);

    setFont(400, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('完成时间　' + rec.dateStr, PAD, 232);

    divider(262);

    /* 五步完成情况 */
    setFont(600, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillText('五步完成情况', PAD, 300);

    var boxY = 316, boxH = 82, boxW = 122, boxGap = 11;
    for (var si = 0; si < 5; si++) {
      var bx = PAD + si * (boxW + boxGap);
      var done = !!(rec.steps && rec.steps[si]);
      rrect(bx, boxY, boxW, boxH, 14);
      ctx.fillStyle = done ? 'rgba(52,199,89,0.08)' : 'rgba(255,255,255,0.035)';
      ctx.fill();
      ctx.strokeStyle = done ? 'rgba(52,199,89,0.4)' : 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setFont(700, 24);
      ctx.fillStyle = done ? '#34C759' : 'rgba(255,255,255,0.2)';
      ctx.fillText(done ? '✓' : '○', bx + boxW / 2, boxY + 30);
      setFont(600, 18);
      ctx.fillStyle = done ? '#FFFFFF' : 'rgba(255,255,255,0.3)';
      ctx.fillText(STEP_NAMES[si] || ('第' + (si + 1) + '步'), bx + boxW / 2, boxY + 60);
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    /* 核心数据卡片 */
    var cardY = 424, cardH = 168;
    rrect(PAD, cardY, CW, cardH, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();

    var colX = PAD + 36, col2X = PAD + 354;
    setFont(500, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('正确率', colX, cardY + 44);
    ctx.fillText('学习用时', col2X, cardY + 44);

    setFont(800, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(rec.accuracy + '%', colX, cardY + 126);

    setFont(500, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.fillText('答对 ' + rec.score + ' / ' + rec.total + ' 题', colX, cardY + 154);

    setFont(700, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(fitText(rec.durationText, 268), col2X, cardY + 114);

    setFont(500, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.36)';
    ctx.fillText('错题 ' + rec.wrongCount + ' 道', col2X, cardY + 154);

    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(PAD + 318, cardY + 34);
    ctx.lineTo(PAD + 318, cardY + 138);
    ctx.stroke();

    /* 错题清单 */
    setFont(700, 21);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('错题清单', PAD, 630);

    var listTop = 646, listBottom = 886;
    var n = rec.wrong ? rec.wrong.length : 0;

    if (n === 0) {
      rrect(PAD, listTop, CW, 100, 14);
      ctx.fillStyle = 'rgba(52,199,89,0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(52,199,89,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();

      setFont(600, 24);
      ctx.fillStyle = '#34C759';
      ctx.fillText('🎯 全部答对，没有错题', PAD + 24, listTop + 44);
      setFont(400, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillText('继续保持，下一节见！', PAD + 24, listTop + 74);
    } else {
      var titleW = ctx.measureText('错题清单').width;
      setFont(400, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillText('共 ' + n + ' 题', PAD + titleW + 12, 630);

      var gap = n >= 4 ? 5 : 8;
      var itemH = Math.min(78, Math.floor((listBottom - listTop - (n - 1) * gap) / n));
      var itemW = CW;

      for (var j = 0; j < n; j++) {
        var w = rec.wrong[j] || {};
        var iy = listTop + j * (itemH + gap);

        rrect(PAD, iy, itemW, itemH, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.035)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        ctx.lineWidth = 1;
        ctx.stroke();

        var l1 = iy + (itemH >= 70 ? 28 : itemH >= 54 ? 22 : 17);
        var l2 = iy + (itemH >= 70 ? 58 : itemH >= 54 ? 46 : 34);
        var tx = PAD + 16;

        setFont(700, 14);
        ctx.fillStyle = '#4FACFE';
        var refText = w.ref || (rec.chapter + '-' + rec.section + '-第' + ((w.idx || 0) + 1) + '题');
        ctx.fillText(refText, tx, l1);
        var refW = ctx.measureText(refText).width;

        setFont(500, 13.5);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        var qText = w.q || w.question || '（题目详见错题解析）';
        ctx.fillText(fitText(qText, itemW - refW - 44), tx + refW + 10, l1);

        if (itemH >= 30) {
          setFont(400, 11.5);
          ctx.fillStyle = 'rgba(255,255,255,0.38)';
          var cText = w.correct ? ('正确答案：' + w.correct) : '正确答案见错题解析';
          ctx.fillText(fitText(cText, itemW - 32), tx, l2);
        }
      }
    }

    /* 一句话鼓励 */
    var commentY = 900, commentH = 104;
    rrect(PAD, commentY, CW, commentH, 16);
    ctx.fillStyle = 'rgba(79,172,254,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(79,172,254,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    setFont(600, 15);
    ctx.fillStyle = '#4FACFE';
    ctx.fillText('一句话鼓励', PAD + 24, commentY + 30);

    setFont(600, 20);
    ctx.fillStyle = '#FFFFFF';
    var lines = wrapText(rec.comment, CW - 48);
    if (lines.length > 2) {
      lines = [lines[0], fitText(lines.slice(1).join(''), CW - 48)];
    }
    for (var li = 0; li < lines.length; li++) {
      ctx.fillText(lines[li], PAD + 24, commentY + 62 + li * 28);
    }

    /* 页脚校验码 */
    divider(1026);

    ctx.textAlign = 'center';
    setFont(600, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('数据编号 ' + rec.code, W / 2, 1056);
    setFont(400, 12.5);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillText('由物理实验室自动生成 · 数据仅保存在本机', W / 2, 1082);
    ctx.textAlign = 'left';

    return cv;
  }

  /* ─────────────────────────────────────────────────────────────
     F4 · 报告弹层 / 分享 / 保存
     ───────────────────────────────────────────────────────────── */
  function openReportManual() {
    var st = readJSON(sectionKey, {});
    if (!st || st.quizDone !== true) {
      globalToast('完成「测一测」的 5 道题后即可生成学习报告');
      return;
    }
    try {
      var rec = buildReport(true);
      persistReport(rec);
      showReportOverlay(rec);
    } catch (e) {
      globalToast('报告生成失败，请刷新后再试');
    }
  }

  function showReportOverlay(rec) {
    closeReportOverlay();
    currentCanvas = rec.canvas;
    currentRecord = rec;

    var ov = document.createElement('div');
    ov.className = 'feat-overlay';
    ov.id = 'featReportOverlay';
    ov.innerHTML =
      '<div class="feat-box feat-report-box" role="dialog" aria-modal="true" aria-label="学习报告">' +
        '<button type="button" class="feat-close" aria-label="关闭">✕</button>' +
        '<div class="feat-eyebrow">📊 学习报告</div>' +
        '<h2>' + esc(rec.chapter + ' ' + rec.chapterName + ' · 第 ' + rec.index + ' 节 ' + rec.sectionName) + '</h2>' +
        '<p class="feat-sub">正确率 ' + rec.accuracy + '% · 答对 ' + rec.score + '/' + rec.total + ' 题 · 错题 ' + rec.wrongCount + ' 道</p>' +
        '<div class="feat-canvas-wrap"></div>' +
        '<div class="feat-actions">' +
          '<button type="button" class="feat-act primary" data-feat="share">📤 发给家长</button>' +
          '<button type="button" class="feat-act" data-feat="save">💾 保存图片</button>' +
        '</div>' +
        '<div class="feat-toast" id="featReportToast"></div>' +
      '</div>';

    document.body.appendChild(ov);
    var wrap = ov.querySelector('.feat-canvas-wrap');
    rec.canvas.className = 'feat-report-canvas';
    wrap.appendChild(rec.canvas);

    ov.addEventListener('click', function (e) {
      if (e.target === ov) closeReportOverlay();
    });
    ov.querySelector('.feat-close').addEventListener('click', closeReportOverlay);
    ov.querySelector('[data-feat="share"]').addEventListener('click', shareReport);
    ov.querySelector('[data-feat="save"]').addEventListener('click', saveReport);
  }

  function closeReportOverlay() {
    var ov = document.getElementById('featReportOverlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  function reportToast(msg, isErr) {
    var t = document.getElementById('featReportToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (isErr) t.classList.add('err'); else t.classList.remove('err');
    clearTimeout(t._featTimer);
    t._featTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function reportFilename() {
    var nm = (sectionMeta.chapter + '_' + sectionMeta.sec + '_' + (sectionMeta.secName || '')).replace(/[\\/:*?"<>|]/g, '');
    return '学习报告_' + nm + '.png';
  }

  function saveReport() {
    if (!currentCanvas) { reportToast('报告还没生成', true); return; }
    try {
      var url = currentCanvas.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = url;
      a.download = reportFilename();
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 200);
      reportToast('已保存图片 💾');
    } catch (e) {
      reportToast('保存失败，请长按图片保存', true);
    }
  }

  function shareReport() {
    var cv = currentCanvas;
    if (!cv) { reportToast('报告还没生成', true); return; }
    var title = '学习报告 · ' + (sectionMeta.secName || sectionMeta.chapterName);
    var text = '我在物理实验室完成了「' + (sectionMeta.chapter + ' ' + sectionMeta.chapterName + ' · ' + sectionMeta.secName) + '」的学习';

    if (!navigator.share || typeof cv.toBlob !== 'function') {
      reportToast('当前浏览器不支持分享，已改为保存图片');
      saveReport();
      return;
    }

    cv.toBlob(function (blob) {
      var file = null;
      try {
        if (blob && typeof File !== 'undefined') {
          file = new File([blob], reportFilename(), { type: 'image/png' });
        }
      } catch (e) { file = null; }

      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          var p = navigator.share({ files: [file], title: title, text: text });
          if (p && p.catch) {
            p.catch(function (err) {
              if (err && err.name === 'AbortError') return;
              reportToast('分享未完成，已为你保存图片');
              saveReport();
            });
          }
        } catch (e) {
          reportToast('分享不可用，已改为保存图片');
          saveReport();
        }
      } else {
        reportToast('当前浏览器不支持分享图片，已改为保存图片');
        saveReport();
      }
    }, 'image/png');
  }

  /* ─────────────────────────────────────────────────────────────
     F5 · PIN
     ───────────────────────────────────────────────────────────── */
  function openPinDialog() {
    if (document.getElementById('featPinOverlay')) {
      var ex = document.querySelector('#featPinOverlay .feat-pin-input');
      if (ex) try { ex.focus(); } catch (e) {}
      return;
    }
    pinFails = 0;

    var ov = document.createElement('div');
    ov.className = 'feat-overlay';
    ov.id = 'featPinOverlay';
    ov.innerHTML =
      '<div class="feat-box feat-pin-box" role="dialog" aria-modal="true" aria-label="家长视图密码">' +
        '<button type="button" class="feat-close" aria-label="关闭">✕</button>' +
        '<div class="feat-pin-icon">🔒</div>' +
        '<h2>家长视图</h2>' +
        '<p class="feat-sub">请输入 4 位家长密码</p>' +
        '<input class="feat-pin-input" type="password" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="4 位数字" aria-label="家长密码">' +
        '<div class="feat-pin-hint" id="featPinHint"></div>' +
        '<div class="feat-actions">' +
          '<button type="button" class="feat-act" data-feat="cancel">取消</button>' +
          '<button type="button" class="feat-act primary" data-feat="ok">进入</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);

    var box = ov.querySelector('.feat-box');
    var input = ov.querySelector('.feat-pin-input');

    ov.addEventListener('click', function (e) {
      if (e.target === ov) closePinOverlay();
    });
    ov.querySelector('.feat-close').addEventListener('click', closePinOverlay);
    ov.querySelector('[data-feat="cancel"]').addEventListener('click', closePinOverlay);
    ov.querySelector('[data-feat="ok"]').addEventListener('click', submitPin);

    input.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 4);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitPin();
      }
    });

    setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

    function submitPin() {
      var hint = document.getElementById('featPinHint');
      var val = input.value;
      if (!/^\d{4}$/.test(val)) {
        hint.className = 'feat-pin-hint';
        hint.textContent = '请输入 4 位数字';
        shake(box);
        return;
      }
      if (val === readPin()) {
        closePinOverlay();
        openParentView();
        return;
      }
      pinFails++;
      input.value = '';
      try { input.focus(); } catch (e) {}
      hint.className = 'feat-pin-hint';
      if (pinFails >= 3) {
        hint.textContent = '已连续输错 3 次，请确认密码后再试。';
      } else if (pinFails === 2) {
        hint.textContent = '密码错误，还可尝试 1 次。';
      } else {
        hint.textContent = '密码错误，请重试。';
      }
      shake(box);
    }

    function shake(el) {
      el.classList.remove('feat-shake');
      void el.offsetWidth;
      el.classList.add('feat-shake');
      setTimeout(function () { el.classList.remove('feat-shake'); }, 340);
    }
  }

  function closePinOverlay() {
    var ov = document.getElementById('featPinOverlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    pinFails = 0;
  }

  /* ─────────────────────────────────────────────────────────────
     F5 · 扫描本机 physics_* 数据
     ───────────────────────────────────────────────────────────── */
  function scanAll() {
    var entries = [];
    var byKey = {};
    Object.keys(SECTION_META).forEach(function (k) {
      var m = SECTION_META[k];
      var e = {
        key: k,
        chapter: m.chapter,
        chapterName: m.chapterName,
        sec: m.sec,
        secName: m.secName,
        index: m.index,
        stepsTotal: m.stepsTotal,
        stepsDone: 0,
        stepDone: null,
        quizDone: false,
        score: null,
        total: null,
        accuracy: null,
        lastAt: 0,
        durationMs: null,
        report: null,
        openWrong: [],
        state: null
      };
      byKey[k] = e;
      entries.push(e);
    });

    var reports = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf('physics_') !== 0) continue;
        if (key === PIN_KEY || key === WRONG_BOOK_KEY) continue;

        if (key.indexOf(REPORT_PREFIX) === 0) {
          var rep = readJSON(key, null);
          if (rep && typeof rep === 'object' && !Array.isArray(rep)) {
            var rc = String(rep.chapter || '');
            var rs = String(rep.section || rep.sec || '');
            if (rc && rs) reports[rc + '_' + rs] = rep;
          }
          continue;
        }

        if (SECTION_META[key]) {
          var st = readJSON(key, null);
          if (st && typeof st === 'object' && !Array.isArray(st)) {
            byKey[key].state = st;
          }
        }
      }
    } catch (e) {}

    entries.forEach(function (e) {
      var rep = reports[e.chapter + '_' + e.sec];
      if (rep) e.report = rep;
      analyzeEntry(e);
    });

    /* 错题本补充最近时间 / 未掌握错题 */
    var wb = readJSON(WRONG_BOOK_KEY, {});
    if (wb && typeof wb === 'object' && !Array.isArray(wb)) {
      Object.keys(wb).forEach(function (k) {
        var it = wb[k];
        if (!it || typeof it !== 'object') return;
        var ch = String(it.ch || '');
        var sec = String(it.sec || '');
        var target = null;
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].chapter === ch && entries[j].sec === sec) { target = entries[j]; break; }
        }
        if (!target) return;
        var ts = it.lastAt || it.lastWrongAt || 0;
        if (ts > target.lastAt) target.lastAt = ts;
        if (!it.mastered) target.openWrong.push(it);
      });
    }

    return entries;
  }

  function analyzeEntry(e) {
    var st = e.state || {};

    if (Array.isArray(st.stepDone)) {
      e.stepDone = st.stepDone.map(function (v) { return v === true; });
      e.stepsDone = e.stepDone.filter(Boolean).length;
    } else if (Array.isArray(st.done)) {
      e.stepsDone = Math.min(st.done.length, e.stepsTotal);
    }

    if (st.quizDone === true) e.quizDone = true;
    else if (Array.isArray(st.quizDone) && st.quizDone.length > 0) e.quizDone = true;

    if (Array.isArray(st.quizAnswers) && st.quizAnswers.length > 0 &&
        st.quizAnswers.every(function (v) { return typeof v === 'boolean'; })) {
      e.score = st.quizAnswers.filter(Boolean).length;
      e.total = st.quizAnswers.length;
    }

    if (st.report && typeof st.report === 'object') {
      if (typeof st.report.score === 'number') {
        e.score = st.report.score;
        e.total = typeof st.report.total === 'number' ? st.report.total : (e.total || 5);
      }
      if (typeof st.report.savedAt === 'number' && st.report.savedAt > e.lastAt) {
        e.lastAt = st.report.savedAt;
      }
      if (st.report.done === true) e.quizDone = true;
    }

    if (e.report) {
      if (typeof e.report.score === 'number') {
        e.score = e.report.score;
        e.total = typeof e.report.total === 'number' ? e.report.total : (e.total || 5);
      }
      var ts = e.report.finishedAt || e.report.generatedAt || 0;
      if (ts > e.lastAt) e.lastAt = ts;
      if (typeof e.report.durationMs === 'number') e.durationMs = e.report.durationMs;
      if (e.report.finishedAt) e.quizDone = true;
      if (Array.isArray(e.report.steps)) {
        e.stepDone = e.report.steps.slice(0, e.stepsTotal).map(function (v) { return v === true; });
        while (e.stepDone.length < e.stepsTotal) e.stepDone.push(false);
        e.stepsDone = e.stepDone.filter(Boolean).length;
      }
    }

    e.completed = e.quizDone ||
      !!(e.stepDone && e.stepDone.length && e.stepDone.every(Boolean)) ||
      (e.stepsDone > 0 && e.stepsDone >= e.stepsTotal);

    if (e.score != null && e.total) {
      e.accuracy = Math.round(e.score / e.total * 100);
    }
  }

  /* ─────────────────────────────────────────────────────────────
     F5 · 家长视图
     ───────────────────────────────────────────────────────────── */
  function openParentView() {
    closePinOverlay();
    closeParentOverlay();

    var entries = scanAll();
    var overallScore = 0, overallTotal = 0, lastAt = 0, completed = 0;
    entries.forEach(function (e) {
      if (e.completed) completed++;
      if (e.score != null && e.total) {
        overallScore += e.score;
        overallTotal += e.total;
      }
      if (e.lastAt > lastAt) lastAt = e.lastAt;
    });
    var overallAcc = overallTotal ? Math.round(overallScore / overallTotal * 100) : null;

    var recent = entries.filter(function (e) {
      return e.completed || e.stepsDone > 0 || e.lastAt > 0 || e.quizDone;
    }).sort(function (a, b) {
      return (b.lastAt || 0) - (a.lastAt || 0);
    }).slice(0, 5);

    var chaptersHtml = CHAPTERS.map(function (ch) {
      var list = entries.filter(function (e) { return e.chapter === ch.num; });
      var doneCount = 0, sSum = 0, tSum = 0, chLast = 0, active = false;
      list.forEach(function (e) {
        if (e.completed) doneCount++;
        if (e.score != null && e.total) {
          sSum += e.score;
          tSum += e.total;
        }
        if (e.lastAt > chLast) chLast = e.lastAt;
        if (e.completed || e.stepsDone > 0 || e.lastAt > 0 || e.quizDone) active = true;
      });
      var chAcc = tSum ? Math.round(sSum / tSum * 100) : null;

      var meta = '完成 ' + doneCount + '/' + ch.sections.length + ' 节';
      if (chAcc != null) meta += ' · 正确率 ' + chAcc + '%';
      meta += ' · 最近 ' + fmtTime(chLast);

      return '<div class="feat-ch' + (active ? ' open' : '') + '">' +
        '<button type="button" class="feat-ch-row">' +
          '<span class="feat-ch-name">' + esc(ch.num + ' ' + ch.name) + '</span>' +
          '<span class="feat-ch-meta">' + esc(meta) + '</span>' +
          '<span class="feat-chev">▾</span>' +
        '</button>' +
        '<div class="feat-sec-list">' + list.map(renderSection).join('') + '</div>' +
      '</div>';
    }).join('');

    var ov = document.createElement('div');
    ov.className = 'feat-overlay';
    ov.id = 'featParentOverlay';
    ov.innerHTML =
      '<div class="feat-box feat-parent-box" role="dialog" aria-modal="true" aria-label="家长视图">' +
        '<button type="button" class="feat-close" aria-label="关闭">✕</button>' +
        '<div class="feat-parent-head">' +
          '<div class="feat-eyebrow">👪 家长视图</div>' +
          '<h2>孩子的学习情况</h2>' +
          '<p class="feat-sub">数据仅保存在本机，不上传、不联网，也不采集任何个人信息。</p>' +
        '</div>' +
        '<div class="feat-summary">' +
          '<div class="feat-stat"><div class="k">已学完</div><div class="v accent">' + completed + ' 节</div></div>' +
          '<div class="feat-stat"><div class="k">平均正确率</div><div class="v">' + (overallAcc == null ? '—' : overallAcc + '%') + '</div></div>' +
          '<div class="feat-stat"><div class="k">最近学习</div><div class="v" style="font-size:12.5px">' + esc(fmtTime(lastAt)) + '</div></div>' +
        '</div>' +
        '<div class="feat-actions feat-inline" style="margin:0 0 10px">' +
          '<button type="button" class="feat-act" data-feat="pin-edit">🔑 修改密码</button>' +
        '</div>' +
        '<div class="feat-pin-edit" id="featPinEdit">' +
          '<div class="feat-pin-edit-row">' +
            '<input type="password" inputmode="numeric" maxlength="4" placeholder="新密码" data-feat-input="newpin" aria-label="新密码">' +
            '<input type="password" inputmode="numeric" maxlength="4" placeholder="确认密码" data-feat-input="newpin2" aria-label="确认新密码">' +
            '<button type="button" class="feat-act primary" data-feat="pin-save">保存</button>' +
          '</div>' +
          '<div class="feat-pin-edit-msg" data-feat="pin-msg"></div>' +
        '</div>' +
        renderRecent(recent) +
        '<div class="feat-list-title">全部章节（' + CHAPTERS.length + '）</div>' +
        '<div class="feat-parent-list">' + chaptersHtml + '</div>' +
        '<div class="feat-sub" style="text-align:center;margin-top:14px">学习记录来自本机 localStorage · 家长可在此修改密码</div>' +
      '</div>';

    document.body.appendChild(ov);

    ov.addEventListener('click', function (e) {
      if (e.target === ov) { closeParentOverlay(); return; }
      if (e.target.closest && e.target.closest('.feat-close')) { closeParentOverlay(); return; }

      var chRow = e.target.closest && e.target.closest('.feat-ch-row');
      if (chRow && chRow.parentNode) {
        chRow.parentNode.classList.toggle('open');
        return;
      }

      var secRow = e.target.closest && e.target.closest('.feat-sec-row');
      if (secRow && secRow.parentNode) {
        secRow.parentNode.classList.toggle('open');
        return;
      }

      var act = e.target.closest && e.target.closest('[data-feat]');
      if (!act) return;
      var action = act.getAttribute('data-feat');
      if (action === 'pin-edit') {
        var form = ov.querySelector('#featPinEdit');
        if (form) form.classList.toggle('show');
      } else if (action === 'pin-save') {
        saveNewPin(ov);
      }
    });

    /* 只允许 4 位数字 */
    ov.addEventListener('input', function (e) {
      var el = e.target;
      if (el && el.getAttribute && el.getAttribute('data-feat-input')) {
        el.value = el.value.replace(/\D/g, '').slice(0, 4);
      }
    });
  }

  function renderRecent(recent) {
    if (!recent.length) return '';
    var rows = recent.map(function (e) {
      var parts = [];
      if (e.accuracy != null) parts.push('正确率 ' + e.accuracy + '%');
      if (e.durationMs != null) parts.push(fmtDuration(e.durationMs));
      parts.push('最近 ' + fmtTime(e.lastAt));
      return '<div class="feat-recent-row">' +
        '<span class="nm">' + esc(e.chapter + ' ' + e.chapterName + ' · 第' + e.index + '节 ' + e.secName) + '</span>' +
        '<span class="mt">' + esc(parts.join(' · ')) + '</span>' +
      '</div>';
    }).join('');
    return '<div class="feat-recent"><div class="feat-recent-title">最近学习</div>' + rows + '</div>';
  }

  function renderSection(e) {
    var status = '未学习';
    var cls = '';
    if (e.completed) { status = '✅ 已完成'; cls = 'good'; }
    else if (e.stepsDone > 0) { status = '进行中'; cls = 'bad'; }

    var meta = status;
    if (e.stepsDone > 0) meta += ' · ' + e.stepsDone + '/' + e.stepsTotal + ' 步';
    if (e.accuracy != null) meta += ' · 正确率 ' + e.accuracy + '%';

    return '<div class="feat-sec">' +
      '<button type="button" class="feat-sec-row">' +
        '<span class="feat-sec-name">第' + e.index + '节 ' + esc(e.secName) + '</span>' +
        '<span class="feat-sec-meta ' + cls + '">' + esc(meta) + '</span>' +
        '<span class="feat-chev">▾</span>' +
      '</button>' +
      '<div class="feat-sec-detail">' + sectionDetail(e) + '</div>' +
    '</div>';
  }

  function sectionDetail(e) {
    var html = '<div class="feat-kv"><span class="k">学习状态</span><span class="v">' +
      esc(e.completed ? '已完成' : (e.stepsDone > 0 ? '进行中' : '未学习')) + '</span></div>';

    html += '<div class="feat-kv"><span class="k">五步完成</span><span class="v">' +
      e.stepsDone + '/' + e.stepsTotal + (e.stepsDone >= e.stepsTotal ? ' ✅' : '') + '</span></div>';

    if (e.accuracy != null) {
      html += '<div class="feat-kv"><span class="k">正确率</span><span class="v">' +
        e.accuracy + '%' + (e.score != null ? '（' + e.score + '/' + e.total + ' 题）' : '') + '</span></div>';
    }
    if (e.durationMs != null) {
      html += '<div class="feat-kv"><span class="k">学习用时</span><span class="v">' + esc(fmtDuration(e.durationMs)) + '</span></div>';
    }
    html += '<div class="feat-kv"><span class="k">最近学习</span><span class="v">' + esc(fmtTime(e.lastAt)) + '</span></div>';

    var wrongs = (e.report && Array.isArray(e.report.wrong)) ? e.report.wrong : [];
    if (wrongs.length) {
      html += '<div class="feat-detail-wrong">' + wrongs.map(function (w) {
        var ref = w.ref || (e.chapter + '-' + e.sec + '-第' + ((w.idx || 0) + 1) + '题');
        var q = w.q || w.question || '';
        var correct = w.correct || '';
        return '<div class="item"><span class="ref">' + esc(ref) + '</span>' +
          (q ? ' <span class="q">' + esc(q) + '</span>' : '') +
          (correct ? '<br><span class="q">正确答案：' + esc(correct) + '</span>' : '') +
        '</div>';
      }).join('') + '</div>';
    } else if (e.openWrong && e.openWrong.length) {
      html += '<div class="feat-detail-wrong">' + e.openWrong.slice(0, 6).map(function (w) {
        var idx = typeof w.idx === 'number' ? w.idx : 0;
        var ref = e.chapter + '-' + e.sec + '-第' + (idx + 1) + '题';
        return '<div class="item"><span class="ref">' + esc(ref) + '</span>' +
          (w.q ? ' <span class="q">' + esc(w.q) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (e.completed || e.stepsDone > 0) {
      html += '<div class="feat-detail-wrong" style="background:rgba(52,199,89,0.06);border-color:rgba(52,199,89,0.16)">✅ 本节暂无未掌握错题。</div>';
    }

    return html;
  }

  function saveNewPin(ov) {
    var a = ov.querySelector('[data-feat-input="newpin"]');
    var b = ov.querySelector('[data-feat-input="newpin2"]');
    var msg = ov.querySelector('[data-feat="pin-msg"]');
    if (!a || !b || !msg) return;
    var v1 = a.value;
    var v2 = b.value;

    msg.className = 'feat-pin-edit-msg';
    if (!/^\d{4}$/.test(v1)) {
      msg.className = 'feat-pin-edit-msg err';
      msg.textContent = '请输入 4 位数字';
      return;
    }
    if (v1 !== v2) {
      msg.className = 'feat-pin-edit-msg err';
      msg.textContent = '两次输入的密码不一致';
      return;
    }
    try {
      localStorage.setItem(PIN_KEY, v1);
    } catch (e) {
      msg.className = 'feat-pin-edit-msg err';
      msg.textContent = '保存失败，请检查浏览器存储权限';
      return;
    }
    a.value = '';
    b.value = '';
    msg.textContent = '已保存，新密码立即生效。';
  }

  function closeParentOverlay() {
    var ov = document.getElementById('featParentOverlay');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
  }

  /* ─────────────────────────────────────────────────────────────
     全局 ESC
     ───────────────────────────────────────────────────────────── */
  var escBound = false;
  function bindEscape() {
    if (escBound) return;
    escBound = true;
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (document.getElementById('featReportOverlay')) { closeReportOverlay(); return; }
      if (document.getElementById('featParentOverlay')) { closeParentOverlay(); return; }
      if (document.getElementById('featPinOverlay')) { closePinOverlay(); }
    });
  }

  /* ─────────────────────────────────────────────────────────────
     F9 左右滑动翻页（手机上底部按钮太小不好点，滑动优先）
     —— 只点现有 prevBtn / nextBtn，不碰页面原有五步逻辑
     —— 竖滑/滑块/输入框/弹层内不触发
     ───────────────────────────────────────────────────────────── */
  var swipeBound = false;
  function bindSwipe() {
    if (swipeBound) return;
    swipeBound = true;

    var sx = 0, sy = 0, st = 0, armed = false, locked = 0, lastX = 0;

    function blocked(el) {
      if (document.getElementById('featReportOverlay') ||
          document.getElementById('featParentOverlay') ||
          document.getElementById('featPinOverlay')) return true;
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
      // P1 修复（2026-12-03 龙五复核）：交互式拖拽容器不能参与翻页，
      // 否则「拖光线调角度/拖透镜」会被同时判定为左右滑 → 误翻页（实测 ch3 0→1、ch5 1→2）
      // 顶/底栏也要排除：在导航条或顶栏上横滑不应切步（实测底栏横滑 1→2）
      if (el.closest && el.closest('input[type=range], .slider, .slider-wrap, canvas, #trySVG, .ae-visual, .nav-bar, .top-bar, [data-drag], [data-no-swipe]')) return true;
      return false;
    }

    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || blocked(e.target)) { armed = false; return; }
      armed = true;
      locked = 0;                     // 0 未定 / 1 横向 / 2 竖向
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      /* 平板/手机：靠屏幕最左/最右 20px 起手容易撞上系统手势（iOS 边缘返回、iPad 多任务），
         这类起手不接管翻页，交回系统（2026-12-05 平板适配） */
      if (sx < 20 || sx > window.innerWidth - 20) { armed = false; return; }
      st = Date.now();
      lastX = sx;   // P3：必须给初值，否则 touchcancel 时 fire(0) 会算出巨大位移而误翻页
    }, { passive: true });

    /* 关键：横向手势必须由 JS 接管（preventDefault），否则 iOS 会当成页面滚动/导航接管，
       只发 touchcancel 不发 touchend —— 表现就是「滑一次之后再也滑不动」 */
    document.addEventListener('touchmove', function (e) {
      if (!armed || e.touches.length !== 1) return;
      var cx = e.touches[0].clientX - sx;
      var cy = e.touches[0].clientY - sy;
      if (locked === 0) {
        if (Math.abs(cx) < 10 && Math.abs(cy) < 10) return;     // 还没方向
        locked = Math.abs(cx) > Math.abs(cy) * 1.2 ? 1 : 2;
      }
      lastX = e.touches[0].clientX;                              // P3：无条件更新，cancel 时才有真实末点
      if (locked === 1) {
        if (e.cancelable) e.preventDefault();                    // 锁死为横向：不交给浏览器
      }
    }, { passive: false });

    /* 手势被系统抢走（touchcancel）时：若判定为横向意图，照样执行翻页
       —— iOS 在可滚动区域里常把横向手势当滚动接管，只发 cancel 不发 end */
    document.addEventListener('touchcancel', function () {
      var wasArmed = armed, wasLocked = locked;
      armed = false;
      locked = 0;
      if (wasArmed && wasLocked === 1) fire(lastX);
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
      if (!armed) return;
      armed = false;
      var wasLocked = locked;
      locked = 0;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      // 只响应已锁定为横向的手势。此前只按位移 dx 判定，
      // 斜着竖滑（横向漂移 ≥55px）会被误判成翻页（实测：dx -60 / dy 110 翻页）。
      if (wasLocked !== 1) return;
      fire(t.clientX);
    }, { passive: true });

    /* 统一翻页入口 */
    function fire(endX) {
      var dx = endX - sx;
      /* 慢拖不算的时限：手机 900ms 够用；平板屏宽 768–1024，横跨屏幕的自然滑动
         本身就要更久，慢一点的合法滑动会被误判成慢拖 → 按屏宽放宽到 1500ms
         （只动触屏且宽 >600 的设备，手机与桌面行为不变）。2026-12-05 平板适配 */
      var slowLimit = 900;
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth > 600) slowLimit = 1500;
      if (Date.now() - st > slowLimit) return;     // 慢拖不算
      if (Math.abs(dx) < 55) return;              // 位移太小
      if (dx < 0) {
        /* 左滑 = 下一页。最后一页一律不响应——必须手点「完成学习」才离开 */
        if (isLastStep()) return;
        var n = document.getElementById('nextBtn');
        // 按钮文字可能仍停在「完成学习」：页面的 updateNav 到过最后一页后
        // 不会把文字改回来。此时不能点它（会离开页面），但也不能直接 return，
        // 否则从最后一页退回后永远滑不回下一步 → 回退到 safeGoStep。
        if (n && !n.disabled && !isFinalAction(n)) { n.click(); return; }
        var st1 = stepInfo();
        if (st1.cur != null && st1.total != null && st1.cur < st1.total - 1) {
          safeGoStep(st1.cur + 1);
        }
      } else {
        /* 右滑 = 上一页（第一页不响应） */
        var p = document.getElementById('prevBtn');
        if (p && !p.disabled) { p.click(); return; }
        var st2 = stepInfo();
        if (st2.cur != null && st2.cur > 0) {
          safeGoStep(st2.cur - 1);
        }
      }
    }

    /* 当前步骤信息（兼容各章全局命名差异）
       注意：各页的 TOTAL_STEPS / curStep 多是 let 声明，不在 window 上，
       只能用 typeof 直接访问全局词法绑定 */
    function stepInfo() {
      var total = null, cur = null;
      try { if (typeof TOTAL_STEPS === 'number') total = TOTAL_STEPS; } catch (e) {}
      try { if (total == null && typeof STEP_NAMES !== 'undefined' && STEP_NAMES.length) total = STEP_NAMES.length; } catch (e) {}
      try { if (typeof curStep === 'number') cur = curStep; } catch (e) {}
      try { if (cur == null && typeof currentStep === 'number') cur = currentStep; } catch (e) {}
      if (cur == null) {
        var dots = document.querySelectorAll('#stepDots .dot');
        for (var i = 0; i < dots.length; i++) if (dots[i].classList.contains('active')) cur = i;
        if (total == null && dots.length) total = dots.length;
      }
      return { total: total, cur: cur };
    }

    /* 调用页面自带的 goStep；取不到就放弃 */
    function safeGoStep(i) {
      try { if (typeof goStep === 'function') { goStep(i); return true; } } catch (e) {}
      return false;
    }

    /* 是否已在最后一步 */
    function isLastStep() {
      var s = stepInfo();
      if (s.cur != null && s.total != null) return s.cur >= s.total - 1;
      var dots = document.querySelectorAll('#stepDots .dot');
      if (dots.length) return dots[dots.length - 1].classList.contains('active');
      return false;
    }

    /* 按钮是否已是「完成/交卷」终结动作 */
    function isFinalAction(btn) {
      if (btn.dataset && btn.dataset.swipeBlock === '1') return true;
      var t = (btn.textContent || '').trim();
      return /完成学习|交卷/.test(t);
    }
  }

  /* ─────────────────────────────────────────────────────────────
     对外接口：只暴露 Features 一个全局
     ───────────────────────────────────────────────────────────── */
  window.Features = {
    init: init,
    openReport: openReportManual,
    openParent: openPinDialog
  };
})();
