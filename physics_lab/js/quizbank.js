/* ═══════════════════════════════════════════════════════════════════════
   quizbank.js · 物理实验室共享题库（F2）
   —— 每个 section 从题库随机抽 n 题，并打乱选项顺序
   —— ans 与 why 的键随选项一起重映射；explain 原样保留
   —— 题库缺失 / 不足 15 题时完全不动页面原 QUIZ（兜底）
   —— 纯原生 JS，无框架、无外链；file:// 可直接运行
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* 题库容器：由 js/quizbank/chXX.js 填充，例如 QB['01'].ch1 */
  var QB = window.QB = window.QB || {};

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function getBank(ch, sec) {
    var c = QB[ch];
    return c && Array.isArray(c[sec]) ? c[sec] : null;
  }

  /* 从题库随机取 n 题；选项顺序打乱，ans / why 同步重映射 */
  function pick(ch, sec, n) {
    var src = getBank(ch, sec);
    if (!src) return null;
    n = n || 5;

    var order = [];
    for (var i = 0; i < src.length; i++) order.push(i);
    shuffle(order);
    order = order.slice(0, Math.min(n, src.length));

    return order.map(function (srcIdx) {
      var o = src[srcIdx];
      var perm = [];
      for (var k = 0; k < o.opts.length; k++) perm.push(k);
      shuffle(perm);

      var opts = perm.map(function (oldIdx) { return o.opts[oldIdx]; });
      var ans = perm.indexOf(o.ans);
      var why = {};

      /* 新下标 -> 该选项原本的 why 文案（只映射错误选项） */
      for (var ni = 0; ni < perm.length; ni++) {
        var oldIdx2 = perm[ni];
        if (oldIdx2 !== o.ans && o.why && typeof o.why[oldIdx2] === 'string') {
          why[ni] = o.why[oldIdx2];
        }
      }

      var out = {
        q: o.q,
        opts: opts,
        ans: ans,
        explain: o.explain,
        why: why
      };
      if (o.tag) out.tag = o.tag;
      return out;
    });
  }

  /* 原地替换页面上的 const QUIZ（不能重新赋值）；题库不可用时原样保留 */
  function apply(arr, ch, sec, n) {
    n = n || 5;
    if (!Array.isArray(arr)) return false;
    var src = getBank(ch, sec);
    if (!src || src.length < 15) return false;

    try {
      var picked = pick(ch, sec, n);
      if (!picked || picked.length !== n) return false;
      arr.splice.apply(arr, [0, arr.length].concat(picked));

      /* 若当前正停在答题界面，立即按新题重绘，避免旧题面配新答案 */
      var view = document.getElementById('stepView');
      if (view && view.querySelector('.quiz-question') &&
          typeof window.renderStep === 'function') {
        window.renderStep();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  window.QuizBank = {
    data: QB,
    pick: pick,
    apply: apply
  };
})();
