#!/usr/bin/env node
/**
 * 天辰 AI 实验室 · 前 6 次长线版回归
 * 用法：node tools/verify.js
 * 环境：先起 http://127.0.0.1:8799 和 CDP http://127.0.0.1:9235
 * 退出码：0 全过 / 1 有失败 / 2 环境错误
 */
const fs = require('fs');
const path = require('path');
let WebSocket;
try { WebSocket = require('ws'); } catch (e) { WebSocket = require('/Users/wanglin/.openclaw/npm/node_modules/ws'); }

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE || 'http://127.0.0.1:8799';
const CDP = process.env.CDP || 'http://127.0.0.1:9235';
const SHOTS = path.join(ROOT, '03_截图_v2');
const KEY = 'chenxue_ai_lab_v2';
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  let list;
  try { list = await (await fetch(CDP + '/json/list')).json(); }
  catch (e) { console.error('无法连接 Chrome CDP: ' + CDP); process.exit(2); }
  const page = list.find(t => t.type === 'page');
  if (!page) { console.error('CDP 里没有 page target'); process.exit(2); }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
  let id = 0;
  const pending = new Map();
  const exceptions = [], consoleErrors = [], badResponses = [];
  ws.on('message', raw => {
    const m = JSON.parse(raw);
    if (m.id !== undefined) {
      const p = pending.get(m.id);
      if (p) { pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
      return;
    }
    if (m.method === 'Runtime.exceptionThrown') {
      exceptions.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || ''));
    }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      if (!/favicon/.test(m.params.entry.text) && !/Failed to load resource.*404/.test(m.params.entry.text)) consoleErrors.push(m.params.entry.text);
    }
    if (m.method === 'Network.responseReceived') {
      const r = m.params.response;
      if (r.status >= 400 && !r.url.includes('favicon')) badResponses.push(r.status + ' ' + r.url);
    }
  });
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const shot = async name => {
    await ev('(() => { const m = document.querySelector(".main-content"); if(m) m.scrollTop = 0; })()');
    await wait(120);
    const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const p = path.join(SHOTS, name + '.png');
    fs.writeFileSync(p, Buffer.from(r.data, 'base64'));
    console.log('SHOT', name, fs.statSync(p).size);
  };
  const click = async sel => {
    const ok = await ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if(!el) return false; el.click(); return true; })()`);
    await wait(160);
    return ok;
  };
  const setChecks = async n => {
    await ev(`document.querySelectorAll('#stepMain input[type=checkbox]').forEach(function(b,i){ if(i<${n} && !b.checked) b.click(); })`);
    await wait(160);
  };
  const allChecks = async () => {
    await ev('document.querySelectorAll("#stepMain input[type=checkbox]").forEach(function(b){ if(!b.checked) b.click(); })');
    await wait(180);
  };
  const state = async () => ev(`(() => { try { return JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}) || 'null'); } catch(e) { return null; } })()`);
  const next = async () => { await click('#nextBtn'); await wait(220); };
  const goto = async i => { await click(`.step-labels .sl[data-step="${i}"]`); await wait(220); };
  const placeChip = async (chipSel, slotSel) => {
    await click(chipSel);
    await click(slotSel);
  };
  const order = async (ids, slotPrefix) => {
    for (let i = 0; i < ids.length; i++) {
      await click(`.order-chip[data-oid="${ids[i]}"]`);
      await click(`.order-slot[data-slot="${i}"]`);
    }
  };
  const results = [];
  const check = (name, cond, extra) => {
    results.push({ name, pass: !!cond, extra });
    console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra === undefined ? '' : ' :: ' + JSON.stringify(extra)));
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });

  await send('Page.navigate', { url: BASE + '/index.html' });
  await wait(700);
  await ev('localStorage.clear()');
  await send('Page.reload');
  await wait(800);

  // 首页
  check('首页 12 次卡片', (await ev('document.querySelectorAll(".sess-card").length')) === 12);
  check('12 次全部开放', (await ev('document.querySelectorAll(".sess-card:not(.locked)").length')) === 12);
  check('首页统计 0/60', (await ev('document.querySelector(".stat-strip").textContent')).includes('0/60'));
  await shot('01_home');

  // 开课前
  await click('#preBtn');
  check('开课前 5 个场景', (await ev('document.querySelectorAll(".stmt").length')) === 5);
  for (let i = 0; i < 5; i++) await click(`.stmt[data-i="${i}"] .pick-btn[data-o="${i === 4 ? 1 : 1}"]`);
  await click('#checkSubmit');
  let s = await state();
  check('开课前 4/5', s && s.pre && s.pre.score === 4, s && s.pre && s.pre.score);
  await shot('02_pre');
  await click('#checkStart');
  await wait(250);
  check('进入第 1 次', (await ev('document.querySelector(".step-title").textContent')).includes('两台机器'));

  // 第 1 次
  await click('#runRule');
  await click('#runLearn');
  check('第 1 次：两台机器都试过', (await state()).done['1'][0] === true);
  check('第 1 次：能看到 4/6 和 6/6', (await ev('document.querySelector("#sortMsg").textContent')).includes('4 / 6') && (await ev('document.querySelector("#sortMsg").textContent')).includes('6 / 6'));
  await shot('03_s1_machines');
  await next();

  await click('#trainBtn');
  await click('#onlyCats');
  await click('#trainBtn');
  check('第 1 次：只留猫准确率 3/6', (await ev('document.querySelector("#accText").textContent')).includes('3 / 6'));
  check('第 1 次：认猫完成', (await state()).done['1'][1] === true);
  await shot('04_s1_animals');
  await next();

  await placeChip('.ai-chip[data-chip="examples"]', '.ai-slot[data-slot="data"]');
  await placeChip('.ai-chip[data-chip="rules"]', '.ai-slot[data-slot="model"]');
  await placeChip('.ai-chip[data-chip="computer"]', '.ai-slot[data-slot="compute"]');
  await click('#runAI');
  check('第 1 次：拆开 AI 完成', (await state()).done['1'][2] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 1 次：豆包画图任务完成', (await state()).done['1'][3] === true);
  await next();

  await placeChip('.word-chip[data-cid="ex"]', '.blank[data-b="0"]');
  await placeChip('.word-chip[data-cid="rule"]', '.blank[data-b="1"]');
  await placeChip('.word-chip[data-cid="pred"]', '.blank[data-b="2"]');
  check('第 1 次：定义拼好', (await state()).done['1'][4] === true);
  await shot('05_s1_define');
  await next();
  await wait(300);
  check('进入第 2 次', (await ev('document.querySelector(".step-title").textContent')).includes('训练一轮'));

  // 第 2 次
  for (let i = 0; i < 30; i++) {
    const acc = await ev('document.querySelector("#percAcc").textContent');
    if (acc.includes('14 / 14')) break;
    await click('#trainBtn');
  }
  check('第 2 次：训练到 14/14', (await ev('document.querySelector("#percAcc").textContent')).includes('14 / 14'));
  check('第 2 次：训练器完成', (await state()).done['2'][0] === true);
  await shot('06_s2_perceptron');
  await next();

  await click('[data-train="small"]');
  await click('[data-train="biased"]');
  await click('[data-train="full"]');
  const accs = await ev('Array.from(document.querySelectorAll(".d-pct")).map(x => x.textContent.trim()).join(" | ")');
  check('第 2 次：三组数据 89/78/100', accs.includes('89%') && accs.includes('78%') && accs.includes('100%'), accs);
  await click('[data-best="full"]');
  check('第 2 次：数据对比完成', (await state()).done['2'][1] === true);
  await shot('07_s2_datasets');
  await next();

  await order(['collect','label','train','test','fix']);
  await click('#orderCheck');
  check('第 2 次：训练顺序完成', (await state()).done['2'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 2 次：豆包任务完成', (await state()).done['2'][3] === true);
  await next();

  await ev('document.querySelectorAll(".rel-row").forEach(function(r){ r.querySelector("[data-v=\\"1\\"]").click(); })');
  await wait(250);
  check('第 2 次：配方自检完成', (await state()).done['2'][4] === true);
  await next();
  await wait(300);
  check('进入第 3 次', (await ev('document.querySelector(".step-title").textContent')).includes('猜下一个词'));

  // 第 3 次
  for (let i = 0; i < 3; i++) {
    await click('.pred-opt');
    await click('#predNext');
  }
  check('第 3 次：猜词完成', (await state()).done['3'][0] === true);
  await next();

  for (let i = 0; i < 3; i++) await click(`.judge-card:nth-of-type(${i + 1}) .pick-btn[data-j="${i}"][data-v="${i === 1 ? '0' : '1'}"]`);
  check('第 3 次：材料判断完成', (await state()).done['3'][1] === true);
  await shot('08_s3_judge');
  await next();

  await order(['input','feature','prob','out']);
  await click('#orderCheck');
  check('第 3 次：工作顺序完成', (await state()).done['3'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 3 次：豆包续写任务完成', (await state()).done['3'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 3 次：讲给家长完成', (await state()).done['3'][4] === true);
  await next();
  await wait(300);
  check('进入第 4 次', (await ev('document.querySelector(".step-title").textContent')).includes('两种问法'));

  // 第 4 次
  await click('.machine[data-p="b"]');
  check('第 4 次：选对问法', (await state()).done['4'][0] === true);
  await next();

  await click('[data-row="task"][data-chip="dino"]');
  await click('[data-row="material"][data-chip="facts"]');
  await click('[data-row="limit"][data-chip="short"]');
  await click('[data-row="format"][data-chip="three"]');
  await click('[data-row="check"][data-chip="mark"]');
  check('第 4 次：配方预览拼好', (await ev('document.querySelector("#recipePrev").textContent')).includes('任务：'));
  await shot('09_s4_recipe');
  await click('#recipeSave');
  s = await state();
  check('第 4 次：配方保存', s.done['4'][1] === true && s.project.prompt && s.project.prompt.text.includes('100 字以内'));
  await next();

  const missing = ['材料','任务','限制'];
  for (let i = 0; i < 3; i++) await click(`.judge-card:nth-of-type(${i + 1}) .pick-btn[data-o="${missing[i]}"]`);
  check('第 4 次：缺格诊断完成', (await state()).done['4'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 4 次：豆包执行任务完成', (await state()).done['4'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 4 次：配方卡完成', (await state()).done['4'][4] === true);
  await next();
  await wait(300);
  check('进入第 5 次', (await ev('document.querySelector(".step-title").textContent')).includes('找 AI 的错'));

  // 第 5 次
  await click('.ai-sent[data-i="1"]');
  await click('#factSubmit');
  check('第 5 次：找到错句', (await state()).done['5'][0] === true);
  await next();

  const pairs = [['c1','a'],['c2','b'],['c3','none']];
  for (const p of pairs) {
    await click(`.match-item[data-claim="${p[0]}"]`);
    await click(`.match-item[data-opt="${p[1]}"]`);
  }
  check('第 5 次：出处配对完成', (await state()).done['5'][1] === true);
  await shot('10_s5_match');
  await next();

  await order(['source','text','detail','mark']);
  await click('#orderCheck');
  check('第 5 次：核对顺序完成', (await state()).done['5'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 5 次：豆包核对任务完成', (await state()).done['5'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 5 次：核对清单完成', (await state()).done['5'][4] === true);
  await next();
  await wait(300);
  check('进入第 6 次', (await ev('document.querySelector(".step-title").textContent')).includes('三张知识卡'));

  // 第 6 次
  await click('.project-card:nth-of-type(2)');
  check('第 6 次：选对样卡', (await state()).done['6'][0] === true);
  await next();

  await click('[data-topic="dino"]');
  await click('[data-aud="一年级同学"]');
  await click('[data-style="water"]');
  for (const f of ['d1','d2','d3']) await click(`[data-fact="${f}"]`);
  await shot('11_s6_card');
  await click('#cardSave');
  s = await state();
  check('第 6 次：知识卡排版完成', s.done['6'][1] === true && s.project.card.facts.length === 3);
  await next();

  const truth = { d1:'1', d2:'1', d3:'0', d4:'1', d5:'1' };
  for (const k of Object.keys(truth)) await click(`.fact-row [data-f="${k}"][data-v="${truth[k]}"]`);
  check('第 6 次：选到错事实会拦住', await ev('!!document.querySelector("#replaceFact")'));
  await shot('12_s6_warning');
  await click('#replaceFact');
  await click('[data-fact="d3"]');
  await click('[data-fact="d4"]');
  await click('#cardSave');
  await goto(2);
  for (const k of Object.keys(truth)) await click(`.fact-row [data-f="${k}"][data-v="${truth[k]}"]`);
  check('第 6 次：换掉错事实后检查通过', (await state()).done['6'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 6 次：豆包插图任务完成', (await state()).done['6'][3] === true);
  await next();

  await ev('(()=>{const el=document.getElementById("cardChanged"); el.value="把「白垩纪」换成「很久以前」"; el.dispatchEvent(new Event("input",{bubbles:true}));})()');
  await wait(150);
  await click('#showSave');
  const s6 = await state();
  check('第 6 次：作品卡完成', s6.done['6'][4] === true);
  check('前 6 次全部完成', s6 && ['1','2','3','4','5','6'].every(w => s6.done[w].every(Boolean)));
  check('前 6 次庆祝出现', await ev('!!document.getElementById("celebrateBox")'));
  await ev('document.querySelector(".main-content").scrollTop = document.querySelector(".main-content").scrollHeight;');
  await wait(250);
  const shot13 = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(path.join(SHOTS, '13_s6_celebrate.png'), Buffer.from(shot13.data, 'base64'));
  console.log('SHOT 13_s6_celebrate', fs.statSync(path.join(SHOTS, '13_s6_celebrate.png')).size);
  await next();
  await wait(300);
  check('进入第 7 次', (await ev('document.querySelector(".step-title").textContent')).includes('任务分拣'));

  // 第 7 次
  for (const a of ['ai','ai','human','data','human','data']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 7 次：任务分拣完成', (await state()).done['7'][0] === true);
  await next();

  await click('.step-labels .sl[data-step="1"]');
  await ev('document.querySelectorAll("#capGrid .flip-card").forEach(function(c){ c.click(); })');
  await wait(250);
  check('第 7 次：四种能力看过', (await state()).done['7'][1] === true);
  await shot('18_s7_caps');
  await next();

  for (const a of ['human','ai','human','both','both']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 7 次：边界判断完成', (await state()).done['7'][2] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 7 次：豆包三任务完成', (await state()).done['7'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 7 次：使用边界完成', (await state()).done['7'][4] === true);
  await next();
  await wait(300);
  check('进入第 8 次', (await ev('document.querySelector(".step-title").textContent')).includes('三层地基'));

  // 第 8 次
  await ev('document.querySelectorAll("#foundBox input[type=range]").forEach(function(el){ el.value="3"; el.dispatchEvent(new Event("input",{bubbles:true})); })');
  await wait(200);
  await ev('(() => { const el = document.querySelectorAll("#foundBox input[type=range]")[0]; el.value="0"; el.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await wait(250);
  check('第 8 次：三层地基完成', (await state()).done['8'][0] === true);
  await shot('19_s8_foundation');
  await next();

  for (const s of ['small','mid','big']) await click(`[data-size="${s}"]`);
  check('第 8 次：数据规模完成', (await state()).done['8'][1] === true);
  await next();

  for (const a of ['phone','cloud','car']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 8 次：算力位置完成', (await state()).done['8'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 8 次：豆包任务完成', (await state()).done['8'][3] === true);
  await next();

  for (const a of ['small','big']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 8 次：资源配对完成', (await state()).done['8'][4] === true);
  await next();
  await wait(300);
  check('进入第 9 次', (await ev('document.querySelector(".step-title").textContent')).includes('四个风险'));

  // 第 9 次
  for (const a of ['bias','privacy','copyright','fake','bias','privacy']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 9 次：风险分拣完成', (await state()).done['9'][0] === true);
  await shot('20_s9_risk');
  await next();

  const safe = [1,0,0,1,0,0];
  for (let i = 0; i < 6; i++) await click(`[data-p="${i}"][data-v="${safe[i]}"]`);
  check('第 9 次：隐私红线完成', (await state()).done['9'][1] === true);
  await next();

  for (let i = 0; i < 3; i++) { await click('#sortCard .pick-btn[data-oid="check"]'); await click('#sortNext'); }
  check('第 9 次：假消息判断完成', (await state()).done['9'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 9 次：豆包假消息任务完成', (await state()).done['9'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 9 次：使用公约完成', (await state()).done['9'][4] === true);
  await next();
  await wait(300);
  check('进入第 10 次', (await ev('document.querySelector(".step-title").textContent')).includes('一条时间线'));

  // 第 10 次
  await ev('document.querySelectorAll("#tlBar .tl-item").forEach(function(b){ b.click(); })');
  await wait(300);
  check('第 10 次：时间线完成', (await state()).done['10'][0] === true);
  await shot('21_s10_timeline');
  await next();

  for (const a of ['text','image','voice','video']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 10 次：输入类型完成', (await state()).done['10'][1] === true);
  await next();

  await order(['goal','plan','tool','check','retry']);
  await click('#orderCheck');
  check('第 10 次：智能体顺序完成', (await state()).done['10'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 10 次：多模态任务完成', (await state()).done['10'][3] === true);
  await next();

  for (const a of ['changed','changed','same','same','same']) { await click(`#sortCard .pick-btn[data-oid="${a}"]`); await click('#sortNext'); }
  check('第 10 次：变与不变完成', (await state()).done['10'][4] === true);
  await next();
  await wait(300);
  check('进入第 11 次', (await ev('document.querySelector(".step-title").textContent')).includes('选一个大作品'));

  // 第 11 次
  await click('#bigTracks .project-card[data-big="picture"]');
  check('第 11 次：方向选好', (await state()).done['11'][0] === true);
  await next();

  await click('[data-row="audience"][data-chip="g1"]');
  await click('[data-row="purpose"][data-chip="know"]');
  await click('[data-row="length"][data-chip="three"]');
  await click('[data-row="avoid"][data-chip="hard"]');
  await click('[data-row="standard"][data-chip="retell"]');
  check('第 11 次：说明卡拼好', (await ev('document.querySelector("#bigPrev").textContent')).includes('给谁看：'));
  await shot('22_s11_big');
  await click('#bigSave');
  check('第 11 次：说明卡保存', (await state()).done['11'][1] === true);
  await next();

  await click('[data-fix="short"]');
  await click('[data-reason="target"]');
  await click('#fixSave');
  check('第 11 次：先改一处完成', (await state()).done['11'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 11 次：第一版任务完成', (await state()).done['11'][3] === true);
  await next();

  await allChecks();
  await click('#taskDone');
  check('第 11 次：第一版记录完成', (await state()).done['11'][4] === true);
  await next();
  await wait(300);
  check('进入第 12 次', (await ev('document.querySelector(".step-title").textContent')).includes('两版对比'));

  // 第 12 次
  await click('#stepMain .machine[data-v="2"]');
  check('第 12 次：选对第二版', (await state()).done['12'][0] === true);
  await shot('23_s12_versions');
  await next();

  await order(['who','what','changed','next']);
  await click('#orderCheck');
  check('第 12 次：演示顺序完成', (await state()).done['12'][1] === true);
  await next();

  await click('#sortCard .pick-btn[data-oid="short"]');
  await click('#sortNext');
  check('第 12 次：再改一处完成', (await state()).done['12'][2] === true);
  await next();

  await setChecks(2);
  await click('#taskDone');
  check('第 12 次：第二版任务完成', (await state()).done['12'][3] === true);
  await next();

  await ev('(() => { const set=(id,v)=>{ const el=document.getElementById(id); el.value=v; el.dispatchEvent(new Event("input",{bubbles:true})); }; set("bigTitle","霸王龙的一页小书"); set("bigIntro","给一年级同学看的一页小书"); set("bigChanged","把文字减到 40 字以内"); })()');
  await wait(200);
  await click('#bigSave');
  const s12 = await state();
  check('第 12 次：作品卡完成', s12.done['12'][4] === true);
  check('60 步全部完成', s12 && ['1','2','3','4','5','6','7','8','9','10','11','12'].every(w => s12.done[w].every(Boolean)));
  check('12 次庆祝出现', await ev('!!document.getElementById("finalBox")'));
  await ev('document.querySelector(".main-content").scrollTop = document.querySelector(".main-content").scrollHeight;');
  await wait(250);
  const shot24 = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(path.join(SHOTS, '24_final.png'), Buffer.from(shot24.data, 'base64'));
  console.log('SHOT 24_final', fs.statSync(path.join(SHOTS, '24_final.png')).size);
  await next();
  await wait(300);
  check('回到课程地图并 60/60', (await ev('document.querySelector(".stat-strip").textContent')).includes('60/60'));

  // 结课后
  await click('#portfolioBtn');
  await click('#pfPost');
  const postOpts = [1,1,1,1,0];
  for (let i = 0; i < 5; i++) await click(`.stmt[data-i="${i}"] .pick-btn[data-o="${postOpts[i]}"]`);
  await click('#checkSubmit');
  s = await state();
  check('结课后 5/5', s.post && s.post.score === 5, s.post && s.post.score);
  check('显示开课前 → 结课后', (await ev('document.querySelector("#view").textContent')).includes('开课前 → 结课后'));
  await shot('14_post');
  await click('#checkPortfolio');
  check('作品集含 4 → 5', (await ev('document.querySelector(".readout").textContent')).includes('4 → 5'));
  check('作品集含知识卡', (await ev('document.querySelector("#view").textContent')).includes('霸王龙的一页小书'));
  check('作品集含大作品', (await ev('document.querySelector("#view").textContent')).includes('我的大作品'));
  await shot('15_portfolio');

  // 打印内容
  await ev('window.__origPrint=window.print; window.print=function(){ window.__printCalls=(window.__printCalls||0)+1; };');
  await click('#pfPrint');
  const printHtml = await ev('document.getElementById("printRoot").innerHTML');
  check('作品集打印内容生成', printHtml.length > 500 && printHtml.includes('我的 AI 作品集') && printHtml.includes('霸王龙') && printHtml.includes('我的大作品') && printHtml.includes('4 / 5') && printHtml.includes('5 / 5'), printHtml.length);
  await ev('window.print=window.__origPrint; document.getElementById("printRoot").innerHTML="";');

  // 教练卡
  await click('#pfHome');
  await click('.sess-card[data-sess="12"]');
  await click('#coachBtn');
  const coachVisible = await ev('(() => { const k=document.getElementById("kp"); const r=k.getBoundingClientRect(); return getComputedStyle(k).display!=="none" && r.height>200; })()');
  check('手机教练浮层可见', coachVisible && (await ev('document.getElementById("kp").textContent')).includes('教练模式'));
  await shot('16_coach');
  await ev('window.__origPrint=window.print; window.print=function(){};');
  await click('#printCoach');
  const coachHtml = await ev('document.getElementById("printRoot").innerHTML');
  check('教练卡打印内容生成', coachHtml.includes('第 12 次教练卡') && coachHtml.includes('五步怎么带'), coachHtml.length);
  await ev('window.print=window.__origPrint; document.getElementById("printRoot").innerHTML="";');
  await click('#coachBtn');

  // 刷新留存
  await send('Page.reload');
  await wait(900);
  s = await state();
  check('刷新后 60 步仍在', s && ['1','2','3','4','5','6','7','8','9','10','11','12'].every(w => s.done[w] && s.done[w].every(Boolean)));
  check('刷新后前后测仍在', s && s.pre && s.post);
  check('刷新后作品卡仍在', s && s.project.card && s.project.card.show && s.project.card.show.title);
  check('刷新后大作品仍在', s && s.project.big && s.project.big.show && s.project.big.show.title);
  await shot('17_home_after');

  check('无 JS 异常', exceptions.length === 0, exceptions);
  check('无控制台错误', consoleErrors.length === 0, consoleErrors);
  check('无 4xx 资源', badResponses.length === 0, badResponses);

  const failed = results.filter(r => !r.pass);
  console.log('\n=== RESULTS ===');
  console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, failures: failed.map(f => f.name) }, null, 2));
  ws.close();
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
