#!/usr/bin/env node
// Plays with a page the way a visitor would and captures the moments a still screenshot misses:
// at rest, in motion, at its most violent, after release; then click, drag and scroll.
// Needs Node 22+ and Chrome, Chromium or Edge. No npm packages.
// usage: node motion.mjs <page.html|url> [--out folder] [--on selector] [--click selector] [--lang zh|en]
// --on: the interactive area (default: the largest canvas, else the first screen).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openChrome, sleep } from './chrome.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const lang = opt('--lang') ?? (/-zh[\\/]scripts/.test(fileURLToPath(import.meta.url)) ? 'zh' : 'en');
const t = (zh, en) => (lang === 'zh' ? zh : en);
const out = resolve(opt('--out') ?? 'motion'), on = opt('--on'), clickOn = opt('--click');
const target = args.find((a) => !a.startsWith('--'));
const die = (m) => { console.error(m); process.exit(2); };
if (!target) die('node motion.mjs <page.html|url> [--out folder] [--on selector] [--click selector] [--lang zh|en]');
if (typeof WebSocket === 'undefined') die(t('需要 Node 22 以上', 'Needs Node 22 or later'));
const url = /^https?:|^file:/.test(target) ? target : existsSync(target) ? pathToFileURL(resolve(target)).href : die(t('找不到：', 'Not found: ') + target);

// Runs in the page: records the gap between frames.
const METER = `(() => { const m = window.__meter = { gaps: [], on: false }; let last = 0; (function k(now) { if (m.on && last) m.gaps.push(now - last); last = now; requestAnimationFrame(k); })(performance.now()); })()`;
// Runs in the page: where to play and what is there.
function survey(on, clickOn) {
  const W = innerWidth, H = innerHeight, shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 && r.bottom > 0 && r.top < H; };
  const area = (el) => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(W, r.right) - Math.max(0, r.left)) * Math.max(0, Math.min(H, r.bottom) - Math.max(0, r.top)); };
  const el = on ? document.querySelector(on) : [...document.querySelectorAll('canvas')].filter(shown).sort((a, b) => area(b) - area(a))[0];
  if (on && !el) return { missing: on };
  const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, right: W, bottom: H };
  const box = { l: Math.max(0, r.left), t: Math.max(0, r.top), r: Math.min(W, r.right), b: Math.min(H, r.bottom) };
  let c = clickOn ? document.querySelector(clickOn) : null;
  if (clickOn && !c) return { missing: clickOn };
  c ??= [...document.querySelectorAll('main button, button')].find((b) => { const q = b.getBoundingClientRect(); return q.width > 20 && q.top >= 0 && q.bottom <= H && b.checkVisibility(); });
  const q = c?.getBoundingClientRect(), mid = document.elementFromPoint((box.l + box.r) / 2, (box.t + box.b) / 2);
  return { box, canvas: el?.tagName === 'CANVAS', click: q ? { x: q.left + q.width / 2, y: q.top + q.height / 2, name: (c.innerText || c.getAttribute('aria-label') || c.tagName).trim().slice(0, 24) } : null,
    link: !!mid?.closest('a[href]'), height: document.documentElement.scrollHeight, keys: [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter((e) => e.tabIndex >= 0 && e.checkVisibility()).length };
}
// Runs in a blank tab: share of pixels that differ clearly, at a quarter of the size.
async function differ(a, b) {
  const px = async (d) => { const im = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + d)).blob()); const c = new OffscreenCanvas(im.width >> 2, im.height >> 2), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height).data; };
  const [p, q] = await Promise.all([px(a), px(b)]); let n = 0;
  for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 36) n++;
  return (n / (p.length / 4)) * 100;
}
// Runs in a blank tab: how much of the middle of the picture has any drawing in it. Soft gradients and paper grain do not count.
async function detail(a) {
  const im = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + a)).blob()), c = new OffscreenCanvas(im.width >> 2, im.height >> 2), g = c.getContext('2d'), w = c.width, h = c.height; g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, l = (x, y) => { const i = (y * w + x) * 4; return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; }; let n = 0, all = 0;
  for (let y = Math.round(h * 0.14); y < h * 0.86; y++) for (let x = Math.round(w * 0.06); x < w * 0.94; x++) { all++; if (Math.abs(l(x, y) - l(x + 2, y)) > 22 || Math.abs(l(x, y) - l(x, y + 2)) > 22) n++; }
  return (n / all) * 100;
}
async function sheet(shots) {
  const w = 640, ims = await Promise.all(shots.map(async (s) => [s[0], await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + s[1])).blob())]));
  const h = Math.round(w * ims[0][1].height / ims[0][1].width), cols = 3, c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(ims.length / cols) * (h + 34);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.font = '18px sans-serif'; g.fillStyle = '#111';
  ims.forEach(([name, im], i) => { const x = (i % cols) * w, y = Math.floor(i / cols) * (h + 34); g.fillText(name, x + 8, y + 23); g.drawImage(im, x, y + 34, w, h); });
  return c.toDataURL('image/jpeg', 0.9).split(',')[1];
}

let warns = 0, errors = 0, browser;
const say = (m) => console.log('  ' + m);
const warn = (m) => { warns++; say(t('提醒  ', 'WARN   ') + m); };
const fail = (m) => { errors++; say(t('错误  ', 'ERROR  ') + m); };
const pct = (v) => (v < 0.1 ? '<0.1' : v.toFixed(1)) + '%';

try {
  browser = await openChrome(t);
  const { send } = browser;
  mkdirSync(out, { recursive: true });

  async function tab(blank) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    await send('Target.activateTarget', { targetId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    const run = async (expression) => {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await s('Runtime.enable'); await s('Page.enable');
    return { s, run, sessionId, close: () => send('Target.closeTarget', { targetId }), front: () => send('Target.activateTarget', { targetId }) };
  }
  const log = new Set();
  async function open({ width, height, touch, still }) {
    const p = await tab();
    let loaded; const load = new Promise((r) => { loaded = r; });
    browser.onEvent = (m) => {
      if (m.sessionId !== p.sessionId) return;
      if (m.method === 'Page.loadEventFired') loaded();
      if (m.method === 'Runtime.exceptionThrown') log.add((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split('\n')[0].slice(0, 140));
    };
    await p.s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: !!touch });
    if (touch) await p.s('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (still) await p.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const nav = await p.s('Page.navigate', { url });
    if (nav.errorText) throw new Error(`${nav.errorText} ${url}`);
    await Promise.race([load, sleep(15000)]);
    await p.run('Promise.race([document.fonts.ready.then(() => 1), new Promise(r => setTimeout(r, 5000))])');
    p.shot = async () => (await p.s('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data;
    return p;
  }

  // ---- desktop, with a mouse
  const page = await open({ width: 1440, height: 900 });
  await page.run(METER); await sleep(3500);
  const at = await page.run(`(${survey})(${JSON.stringify(on)}, ${JSON.stringify(clickOn)})`);
  if (at.missing) throw new Error(t('页面上没有 ', 'Not on the page: ') + at.missing);
  const { box } = at, px = (u) => box.l + (box.r - box.l) * u, py = (v) => box.t + (box.b - box.t) * v;
  const mouse = (type, x, y, held) => page.s('Input.dispatchMouseEvent', { type, x, y, button: held || type !== 'mouseMoved' ? 'left' : 'none', buttons: held ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const glide = async (a, b, ms, held) => { const t0 = Date.now(); for (;;) { const k = Math.min(1, (Date.now() - t0) / ms); await mouse('mouseMoved', px(a[0] + (b[0] - a[0]) * k), py(a[1] + (b[1] - a[1]) * k), held); if (k === 1) return; await sleep(12); } };
  const shots = [], keep = async (name) => { const d = await page.shot(); shots.push([name, d]); return d; };
  const meter = (v) => page.run(`__meter.on = ${v}`);

  const rest0 = await page.shot(); await sleep(500); const rest = await keep(t('静止', 'at rest'));
  await meter(true);
  await glide([0.2, 0.6], [0.55, 0.45], 500); const moving = await keep(t('慢慢移动', 'moving'));
  for (let i = 0; i < 3; i++) { await glide([0.1, 0.35 + i * 0.1], [0.9, 0.5 + i * 0.1], 130); await glide([0.9, 0.5 + i * 0.1], [0.1, 0.4 + i * 0.1], 130); }
  const peak = await keep(t('最猛', 'most violent'));
  await sleep(250); await keep(t('刚松手', 'just released'));
  await sleep(2000); const settled = await keep(t('两秒后', 'two seconds later'));
  let press = null, before = null;
  if (at.click) {
    await mouse('mouseMoved', at.click.x, at.click.y); await sleep(500); before = await page.shot();
    await mouse('mousePressed', at.click.x, at.click.y); await mouse('mouseReleased', at.click.x, at.click.y); await sleep(260);
    press = await keep(t('点击后 0.3 秒', '0.3 s after click')); await sleep(1600); await keep(t('点击后 2 秒', '2 s after click'));
  }
  let drag = null, dragFrom = null, picked = '';
  if (!at.link) {
    dragFrom = await page.shot(); await mouse('mouseMoved', px(0.7), py(0.55)); await mouse('mousePressed', px(0.7), py(0.55)); await glide([0.7, 0.55], [0.35, 0.5], 260, true); drag = await keep(t('拖动中', 'dragging')); picked = await page.run('getSelection().toString().trim().slice(0, 20)');
    await mouse('mouseReleased', px(0.35), py(0.5)); await sleep(500); await keep(t('拖动松手后', 'after the drag'));
  }
  await meter(false);
  const gaps = await page.run('__meter.gaps');

  // ---- scroll down, and all the way back
  const height = await page.run('document.documentElement.scrollHeight');
  const places = []; let scrolled = null, top = null, back = null, stuck = false;
  if (height > 960) {
    await page.run(`scrollTo({ top: 0, behavior: 'instant' })`); await mouse('mouseMoved', 720, 450); await sleep(1200); top = await page.shot();
    await page.s('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 450, deltaX: 0, deltaY: 500 }); await sleep(700);
    stuck = (await page.run('scrollY')) < 100;
    scrolled = [];
    const long = height > 900 * 8, stops = long ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] : [0.25, 0.5, 0.75, 1];
    for (const k of stops) { await page.run(`scrollTo({ top: ${(height - 900) * k}, behavior: 'instant' })`); await sleep(700); scrolled.push(await keep(t(`滚到 ${Math.round(k * 100)}%`, `scrolled ${Math.round(k * 100)}%`))); places.push(Math.round(k * 100)); }
    await page.run(`scrollTo({ top: 0, behavior: 'instant' })`); await sleep(1500); back = await keep(t('滚回顶部', 'back at the top'));
  }
  await page.close();

  // ---- phone: can a thumb still scroll past the interactive part?
  let trapped = false; const phone = await open({ width: 390, height: 844, touch: true }); await sleep(1500);
  if ((await phone.run('document.documentElement.scrollHeight')) > 900) {
    const pt = (y) => [{ x: 195, y }];
    await phone.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(600) });
    for (let y = 580; y >= 200; y -= 20) { await phone.s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(y) }); await sleep(16); }
    await phone.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500); trapped = (await phone.run('scrollY')) < 60;
  }
  await phone.close();

  // ---- reduced motion: it should stand still
  const calm = await open({ width: 1440, height: 900, still: true }); await sleep(2500); const c1 = await calm.shot(); await sleep(900); const c2 = await calm.shot(); await calm.close();

  // ---- compare
  const lab = await tab(); const d = (a, b) => lab.run(`(${differ})(${JSON.stringify(a)}, ${JSON.stringify(b)})`);
  const [idle, slow, fast, end, tap, pull, ret, quiet] = [await d(rest0, rest), await d(rest, moving), await d(rest, peak), await d(rest, settled), press ? await d(before, press) : 0, drag ? await d(dragFrom, drag) : 0, back ? await d(top, back) : 0, await d(c1, c2)];
  const empty = []; if (scrolled) for (const [i, s] of scrolled.entries()) if ((await lab.run(`(${detail})(${JSON.stringify(s)})`)) < 0.4) empty.push(places[i] + '%');
  const travels = scrolled ? Math.max(...(await Promise.all(scrolled.map((s) => d(top, s))))) : 0;
  const file = join(out, 'motion.jpg'); writeFileSync(file, Buffer.from(await lab.run(`(${sheet})(${JSON.stringify(shots)})`), 'base64'));
  shots.forEach(([, data], i) => writeFileSync(join(out, `${String(i + 1).padStart(2, '0')}.jpg`), Buffer.from(data, 'base64')));

  gaps.sort((a, b) => a - b); const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length, slowest = gaps[Math.floor(gaps.length * 0.99)];
  console.log(t('\n画面变了多少', '\nHow much of the picture changed'));
  say(t(`没人碰时 ${pct(idle)}，慢移 ${pct(slow)}，猛晃 ${pct(fast)}，两秒后和开始相比 ${pct(end)}`, `untouched ${pct(idle)}, moving ${pct(slow)}, violent ${pct(fast)}, two seconds later vs start ${pct(end)}`));
  if (at.click) say(t(`点“${at.click.name}”：${pct(tap)}`, `clicking "${at.click.name}": ${pct(tap)}`));
  if (drag) say(t(`拖动：${pct(pull)}`, `dragging: ${pct(pull)}`));
  if (back) say(t(`滚回顶部，和原来相比 ${pct(ret)}`, `back at the top vs before ${pct(ret)}`));
  say(t(`平均每秒 ${Math.round(1000 / mean)} 帧，最慢的 1% 每帧 ${Math.round(slowest)} 毫秒（只代表这台电脑，截图也会占一点时间）`, `${Math.round(1000 / mean)} frames a second, slowest 1% took ${Math.round(slowest)} ms (this computer only; taking pictures costs a little too)`));
  console.log(t('\n要看的问题', '\nTo look at'));
  const n0 = warns + errors, alive = idle + 0.15;
  if (log.size) fail(t('页面报错：', 'Page errors: ') + [...log].slice(0, 3).join(' | '));
  if (Math.max(slow, fast) < alive && tap < alive && pull < alive && !(travels > 5)) warn(t('移动、点击、拖动都几乎没有反应', 'Moving, clicking and dragging change almost nothing'));
  else if (at.canvas && !(travels > 5) && Math.max(slow, fast, pull) < alive) warn(t('画布不跟手：移动和拖动几乎没有变化', 'The canvas ignores the pointer'));
  if (at.click && tap < 0.02) warn(t(`点“${at.click.name}”看不出变化`, `Clicking "${at.click.name}" shows nothing`));
  if (mean > 22) warn(t('不流畅，低于每秒 45 帧', 'Not smooth: under 45 frames a second'));
  else if (slowest > 60) warn(t('有明显卡顿的瞬间', 'Some frames hang noticeably'));
  if (stuck) fail(t('页面有内容，但滚轮滚不动', 'There is more page below, but the wheel does not scroll'));
  if (trapped) fail(t('手机上手指划在画面上，页面滚不动（看 touch-action）', 'On a phone, a swipe over the picture cannot scroll the page (check touch-action)'));
  if (back && ret > idle + 8) warn(t('滚回顶部后和原来差很多，确认不是动画卡住', 'The top looks quite different after scrolling back; check nothing is stuck'));
  if (quiet > 0.15) warn(t(`开了“减少动态效果”，画面仍在自己动（${pct(quiet)}）`, `Still moving by itself under reduced motion (${pct(quiet)})`));
  if (empty.length) warn(t('滚动到这些位置时整屏几乎是空的：', 'The screen is almost empty when scrolled to: ') + empty.join(', '));
  if (picked && at.canvas) warn(t(`拖动画面时选中了文字“${picked}”，加 user-select: none`, `Dragging the picture selects text ("${picked}"); add user-select: none`));
  if (!at.keys && !(travels > 5)) warn(t('没有能用键盘操作的东西', 'Nothing can be reached by keyboard'));
  if (warns + errors === n0) say(t('没有发现问题', 'Nothing found'));
  console.log(t(`\n总图：${file}\n脚本只能看出有没有反应、卡不卡。好不好看、有没有压扁和穿帮，请看图，并亲手玩一遍。`, `\nSheet: ${file}\nThis tells you whether it answers and runs smoothly. For beauty, squashing and gaps, look at the sheet and play with it yourself.`));
} catch (e) {
  console.error(t('没有跑完：', 'Did not finish: ') + e.message);
  errors = -1;
} finally {
  await browser?.stop();
}
process.exit(errors < 0 ? 2 : errors ? 1 : 0);
