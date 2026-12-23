#!/usr/bin/env node
// Screenshots a page at 1440, 1920 and 390 wide and measures what was rendered.
// Needs Node 22+ and Chrome, Chromium or Edge. No npm packages.
// usage: node shoot.mjs <page.html|url> [--out folder] [--fold] [--lang zh|en]
// --fold: first screens only. CHROME_PATH overrides the browser.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openChrome, sleep } from './chrome.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const lang = opt('--lang') ?? (/-zh[\\/]scripts/.test(fileURLToPath(import.meta.url)) ? 'zh' : 'en');
const t = (zh, en) => (lang === 'zh' ? zh : en);
const out = resolve(opt('--out') ?? 'screenshots');
const foldOnly = args.includes('--fold');
const target = args.find((a) => !a.startsWith('--'));
const die = (m) => { console.error(m); process.exit(2); };
if (!target) die('node shoot.mjs <page.html|url> [--out folder] [--fold] [--lang zh|en]');
if (typeof WebSocket === 'undefined') die(t('需要 Node 22 以上', 'Needs Node 22 or later'));
const url = /^https?:|^file:/.test(target) ? target : existsSync(target) ? pathToFileURL(resolve(target)).href : die(t('找不到：', 'Not found: ') + target);

let browser;

// Runs inside the page.
function measure(mobile) {
  const px = (v) => parseFloat(v) || 0;
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '');
  const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const W = document.documentElement.clientWidth;
  // A pinned picture stays behind the text all the way down the page.
  const fixed = (el) => { for (let p = el; p; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return true; return false; };
  const res = { overflow: 0, wide: [], small: [], contrast: [], broken: [], soft: [], tap: [], hidden: [], height: document.documentElement.scrollHeight };
  res.cut = [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX));
  res.overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - W;
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true; return false; };
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (res.overflow > 1 && r.width && r.right > W + 1 && res.wide.length < 4 && !clipped(el)) res.wide.push(name(el));
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('');
    if (!text || el.closest('script,style,noscript,svg,[aria-hidden=true]')) continue;
    if (!seen(el)) { if (el.checkVisibility() && r.width > 1 && !el.checkVisibility({ opacityProperty: true })) res.hidden.push(text.slice(0, 16)); continue; }
    if (r.width <= 2 || r.height <= 2) continue;
    const s = getComputedStyle(el), size = px(s.fontSize);
    if (size < 12) res.small.push(`${size}px ${text.slice(0, 16)}`);
    // Contrast only where the ground is a solid colour we can be sure of.
    let bg = null, sure = true;
    for (let p = el; p; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if (ps.backgroundImage !== 'none' || ps.mixBlendMode !== 'normal' || ps.position === 'absolute' || ps.position === 'fixed' || ps.position === 'sticky' || ps.opacity !== '1' || ps.filter !== 'none') { sure = false; break; }
      const c = rgba(ps.backgroundColor);
      if (c[3] === 1) { bg = c; break; }
      if (c[3] > 0) { sure = false; break; }
    }
    if (sure) {
      // A picture or canvas under the text makes the declared ground meaningless.
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const under = [...document.querySelectorAll('img,video,canvas,picture')].some((m) => { const q = m.getBoundingClientRect(); return q.width && x > q.left && x < q.right && (fixed(m) || (y > q.top && y < q.bottom)); });
      const fg = rgba(s.color);
      if (!under && fg[3] === 1) {
        const [a, b] = [lum(fg.slice(0, 3)), lum((bg ?? [255, 255, 255]).slice(0, 3))].sort((p, q) => q - p);
        const ratio = (a + 0.05) / (b + 0.05), big = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700);
        if (ratio < (big ? 3 : 4.5)) res.contrast.push(`${ratio.toFixed(1)}:1 ${text.slice(0, 16)}`);
      }
    }
  }
  for (const im of document.images) {
    const src = (im.currentSrc || im.src).split('/').pop().slice(0, 50);
    if (im.complete && !im.naturalWidth && im.getAttribute('src')) { res.broken.push(src); continue; }
    const r = im.getBoundingClientRect();
    if (!im.complete || !im.naturalWidth || !r.width || /\.svg|svg\+xml/.test(im.currentSrc)) continue;
    const fit = getComputedStyle(im).objectFit, sx = r.width / im.naturalWidth, sy = r.height / im.naturalHeight;
    const scale = fit === 'contain' || fit === 'scale-down' ? Math.min(sx, sy) : Math.max(sx, sy);
    if (scale > 1.15 && r.width > 80) res.soft.push(`${src} ×${scale.toFixed(1)}`);
  }
  if (mobile) for (const el of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')) {
    if (!seen(el) || (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li'))) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 40 || r.width < 40) res.tap.push(`${Math.round(r.width)}×${Math.round(r.height)} ${(el.innerText || el.getAttribute('aria-label') || name(el)).trim().slice(0, 14)}`);
  }
  return res;
}

const VIEWS = [
  { id: '1440', width: 1440, height: 900 },
  { id: '1920', width: 1920, height: 1080 },
  { id: '390', width: 390, height: 844, mobile: true },
];
let errors = 0, warns = 0;
const line = (level, msg, items = []) => {
  level === 'error' ? errors++ : warns++;
  const more = items.length > 4 ? t(` 等 ${items.length} 处`, ` and ${items.length - 4} more`) : '';
  console.log(`  ${level === 'error' ? t('错误', 'ERROR') : t('提醒', 'WARN ')}  ${msg}${items.length ? t('：', ': ') + items.slice(0, 4).join(' | ') + more : ''}`);
};

try {
  mkdirSync(out, { recursive: true });

  // A fresh browser each time: closing a heavy page can block the next one for a long while.
  async function visit(v, still) {
    await browser?.stop();
    browser = await openChrome(t);
    const { send } = browser;
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    // A tab in the background may never paint, which would stall the screenshot.
    await send('Target.activateTarget', { targetId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    const run = async (expression) => {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    const log = new Set();
    let loaded;
    const load = new Promise((r) => { loaded = r; });
    browser.onEvent = (m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Page.loadEventFired') loaded();
      if (m.method === 'Runtime.exceptionThrown') log.add((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split('\n')[0].slice(0, 120));
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/favicon/.test(m.params.response.url)) log.add(`${m.params.response.status} ${m.params.response.url.slice(-60)}`);
    };
    for (const d of ['Page', 'Runtime', 'Network', 'DOM', 'CSS']) await s(d + '.enable');
    await s('Emulation.setDeviceMetricsOverride', { width: v.width, height: v.height, deviceScaleFactor: v.mobile ? 2 : 1, mobile: !!v.mobile });
    if (v.mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (still) await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const nav = await s('Page.navigate', { url });
    if (nav.errorText) throw new Error(`${nav.errorText} ${url}`);
    await Promise.race([load, sleep(20000)]);
    await run('Promise.race([document.fonts.ready.then(() => 1), new Promise(r => setTimeout(r, 6000))])');
    await sleep(still ? 400 : 1800);
    // JPEG: a detailed screen saved as PNG can be too large to hand over.
    const shot = async (file, clip) => {
      const { data } = await s('Page.captureScreenshot', { format: 'jpeg', quality: 92, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
      writeFileSync(join(out, file), Buffer.from(data, 'base64'));
    };
    if (!still) await shot(`${v.id}-fold.jpg`);
    if (!foldOnly) {
      // Walk down once so lazy images and reveals fire, then return.
      await run(`(async () => { const step = innerHeight * .7; for (let y = 0, i = 0; y < document.documentElement.scrollHeight && i < 60; y += step, i++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 140)); } })()`);
      await sleep(500);
    }
    const res = await run(`(${measure})(${!!v.mobile})`);
    if (!foldOnly && !still) {
      await run(`scrollTo({ top: 0, behavior: 'instant' })`);
      await sleep(500);
      await shot(`${v.id}-full.jpg`, { x: 0, y: 0, width: v.width, height: Math.min(res.height, 12000), scale: v.mobile ? 0.5 : 1 });
    }
    // Which fonts actually drew the text: catches missing glyphs and failed loads.
    const fonts = {};
    if (v.id === '1440' && !still) {
      const { root } = await s('DOM.getDocument', { depth: 1 });
      for (const sel of ['h1', 'h2', 'p']) {
        const { nodeId } = await s('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
        if (!nodeId) continue;
        const r = await s('CSS.getPlatformFontsForNode', { nodeId });
        fonts[sel] = r.fonts.map((f) => `${f.familyName}(${f.glyphCount})`).join(' + ');
      }
    }
    return { ...res, fonts, log: [...log] };
  }

  const tryVisit = (...a) => visit(...a).catch((e) => { if (/timed out/.test(e.message)) return visit(...a); throw e; });
  for (const v of VIEWS) {
    const r = await tryVisit(v);
    console.log(`\n${v.id} × ${v.height}`);
    const before = errors + warns;
    if (r.overflow > 1 && r.cut) line('warn', t(`有内容超出右边 ${r.overflow}px 并被裁掉，确认是有意的`, `${r.overflow}px past the right edge is cut off; check it is meant`), r.wide);
    else if (r.overflow > 1) line('error', t(`横向溢出 ${r.overflow}px`, `Sideways overflow ${r.overflow}px`), r.wide);
    if (r.broken.length) line('error', t('图片加载失败', 'Images failed to load'), r.broken);
    if (r.log.length) line('error', t('页面报错或请求失败', 'Page errors or failed requests'), r.log);
    if (r.contrast.length) line('error', t('文字对比度不够', 'Text contrast too low'), r.contrast);
    if (r.small.length) line('warn', t('文字小于 12px', 'Text under 12px'), r.small);
    if (r.soft.length) line('warn', t('图片被放大，可能发虚', 'Images enlarged, may look soft'), r.soft);
    if (r.tap.length) line('warn', t('点击区域偏小', 'Small tap targets'), r.tap);
    if (errors + warns === before) console.log(t('  没有发现问题', '  Nothing found'));
    const fonts = Object.entries(r.fonts);
    if (fonts.length) console.log(t('  实际用到的字体：', '  Fonts actually drawn: ') + fonts.map(([k, f]) => `${k} ${f}`).join('; '));
  }
  const still = await tryVisit(VIEWS[0], true);
  console.log(t('\n减少动态效果', '\nReduced motion'));
  if (still.hidden.length) line('warn', t('这些文字仍是透明的，确认不是漏了显示', 'Text still transparent; check it is not stuck hidden'), still.hidden);
  else console.log(t('  没有卡在透明状态的文字', '  No text stuck transparent'));
  console.log(t(`\n截图在 ${out}\n错误 ${errors} 项，提醒 ${warns} 项。压在图片上的文字对比度没有查，请看截图。`,
    `\nScreenshots in ${out}\n${errors} error(s), ${warns} warning(s). Contrast of text over pictures is not measured; look at the shots.`));
} catch (e) {
  console.error(t('没有跑完：', 'Did not finish: ') + e.message);
  errors = -1;
} finally {
  await browser?.stop();
}
process.exit(errors < 0 ? 2 : errors ? 1 : 0);
