#!/usr/bin/env node
// Static design check. No dependencies, no network, read-only.
// usage: node check.mjs <file|folder>... [--lang zh|en]
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const li = args.indexOf('--lang');
const lang = li >= 0 ? args.splice(li, 2)[1] : /-zh[\\/]scripts/.test(fileURLToPath(import.meta.url)) ? 'zh' : 'en';
const t = (zh, en) => (lang === 'zh' ? zh : en);
if (!args.length || args.includes('--help')) {
  console.log('node check.mjs <file|folder>... [--lang zh|en]');
  process.exit(args.length ? 0 : 2);
}

const EXT = new Set(['.html', '.htm', '.css', '.scss', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const SKIP = new Set(['node_modules', 'dist', 'build', 'coverage', 'vendor']);
const files = [];
const walk = (p) => {
  if (statSync(p).isDirectory()) {
    for (const n of readdirSync(p)) if (!n.startsWith('.') && !SKIP.has(n)) walk(join(p, n));
  } else if (EXT.has(extname(p)) && !/\.min\.(js|css)$/.test(p) && !files.includes(p)) {
    files.push(p);
    // A page checked on its own brings the local styles and scripts it links to.
    if (/\.html?$/.test(p)) for (const m of readFileSync(p, 'utf8').matchAll(/<(?:link|script)\b[^>]*?\b(?:href|src)\s*=\s*["']([^"'?#:]+\.(?:css|m?js))["'?#]/gi)) { const q = resolve(dirname(p), m[1]); if (existsSync(q)) walk(q); }
  }
};
for (const a of args) {
  if (!existsSync(a)) { console.error(t('找不到：', 'Not found: ') + a); process.exit(2); }
  walk(resolve(a));
}
if (!files.length) { console.error(t('没有可检查的文件', 'No files to check')); process.exit(2); }

const found = new Map();
const add = (level, id, msg, file, line) => {
  if (!found.has(id)) found.set(id, { level, msg, at: [] });
  found.get(id).at.push(file ? `${file}${line ? ':' + line : ''}` : t('整个项目', 'project'));
};
// Blank out comments but keep line numbers.
const blank = (s) => s.replace(/[^\n]/g, ' ');
const clean = (s) => s.replace(/<!--[\s\S]*?-->/g, blank).replace(/\/\*[\s\S]*?\*\//g, blank);
const each = (s, re, fn) => { for (const m of s.matchAll(re)) fn(m, s.slice(0, m.index).split('\n').length); };

function hue(c) {
  let r, g, b, m;
  if ((m = c.match(/^#([0-9a-f]{3,8})$/i))) {
    let h = m[1];
    if (h.length < 6) h = [...h].map((x) => x + x).join('');
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  } else if ((m = c.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i))) [r, g, b] = m.slice(1).map(Number);
  else if ((m = c.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%/i))) return +m[2] > 35 ? +m[1] : null;
  else return null;
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (mx < 60 || d / mx < 0.35) return null;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

const OVERUSED = /^(inter|roboto|open sans|poppins|lato|montserrat|playfair display|space grotesk|arial|helvetica)$/i;
const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[\w-]+|-apple-system|blinkmacsystemfont|inherit|initial|unset|emoji|math)$/i;
const families = new Set();
let moves = false, reduced = false, focus = false, outlineOff = null, zh = false;

for (const f of files) {
  const src = clean(readFileSync(f, 'utf8'));
  const page = /\.html?$/.test(f);
  const markup = !/\.(s?css)$/.test(f);
  if (/<html[^>]*lang=["']zh/i.test(src)) zh = true;
  if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion/.test(src)) reduced = true;
  if (/:focus-visible|focus-visible:/.test(src)) focus = true;
  if (/@keyframes|animation\s*:|\bgsap\b|requestAnimationFrame|framer-motion|\.animate\(/.test(src)) moves = true;

  each(src, /transition(?:-property)?\s*:\s*all\b|\btransition-all\b/g, (m, l) =>
    add('error', 'transition-all', t('transition: all，应写明具体属性', 'transition: all; name the properties'), f, l));
  each(src, /(?<![\w-])outline\s*:\s*(?:none|0)\b|\boutline-none\b/g, (m, l) => { outlineOff ??= [f, l]; });
  each(src, /transition(?:-property)?\s*:[^;}"']*(?<![\w-])(?:width|height|top|left|right|bottom|margin|padding)(?![\w-])/g, (m, l) =>
    add('warn', 'layout-motion', t('过渡了会引起重新排版的属性，改用 transform', 'Transition on a layout property; use transform'), f, l));
  each(src, /(?<![\w-])(?:width|min-width)\s*:\s*100vw|\bw-screen\b/g, (m, l) =>
    add('warn', '100vw', t('100vw 会带来横向滚动，改用 100%', '100vw can cause sideways scroll; use 100%'), f, l));
  each(src, /(?:linear|radial|conic)-gradient\(((?:[^()]|\([^()]*\))*)\)/g, (m, l) => {
    const hs = (m[1].match(/#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^)]*\)/gi) || []).map(hue).filter((h) => h !== null);
    if (hs.some((h) => h >= 250 && h <= 325) && hs.some((h) => h >= 185 && h < 250))
      add('warn', 'purple-blue', t('紫蓝渐变，典型的模板味', 'Purple-to-blue gradient, a stock look'), f, l);
  });
  each(src, /\bfrom-(?:purple|violet|indigo|blue)-\d+[^"'`]*\bto-(?:purple|violet|indigo|blue|pink)-\d+/g, (m, l) =>
    add('warn', 'purple-blue', t('紫蓝渐变，典型的模板味', 'Purple-to-blue gradient, a stock look'), f, l));
  each(src, /lorem ipsum|此处填写|占位文字|your text here/gi, (m, l) =>
    add('error', 'filler', t('还有占位文字', 'Filler text left in'), f, l));

  // Declared font stacks, custom properties included. @font-face names are not uses.
  const uses = src.replace(/@font-face\s*\{[^}]*\}/g, blank);
  each(uses, /(?:font-family|--[\w-]*font[\w-]*)\s*:\s*([^;}\n]+)/g, (m) => {
    const first = m[1].split(',')[0].trim().replace(/^["']|["']$/g, '');
    if (first && !/^var\(|^\d|^\$/.test(first) && !GENERIC.test(first) && /^[\p{L}\d _-]+$/u.test(first)) families.add(first);
  });

  if (markup) {
    each(src, /<img\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\})*>/g, (m, l) => {
      if (!/\balt(?:=|\s|>|\/)/.test(m[0]) && !/\{\s*\.\.\./.test(m[0])) add('error', 'img-alt', t('图片缺少 alt', 'Image without alt'), f, l);
    });
    each(src, /<a\b[^>]*href=["']#["']/g, (m, l) => add('warn', 'dead-link', t('链接还没有去处（href="#"）', 'Link goes nowhere (href="#")'), f, l));
    each(src, /<(h[1-6]|button)\b[^>]*>[^<]*\p{Extended_Pictographic}\uFE0F?/gu, (m, l) => {
      if (!/[©®™]/.test(m[0])) add('warn', 'emoji', t('标题或按钮里用表情符号当图标', 'Emoji used as an icon in a heading or button'), f, l);
    });
  }
  if (page) {
    if (!/<html[^>]*\blang=/i.test(src)) add('error', 'lang', t('<html> 没写 lang', '<html> has no lang'), f);
    if (!/name=["']viewport["']/i.test(src)) add('error', 'viewport', t('缺少 viewport，手机上会缩小显示', 'No viewport meta; phones will shrink the page'), f);
    if (!/<h1\b/i.test(src) && !/<script\b/i.test(src)) add('warn', 'h1', t('没有 h1', 'No h1'), f);
  }
}
if (zh) for (const f of files) {
  each(clean(readFileSync(f, 'utf8')), /font-style\s*:\s*italic/g, (m, l) =>
    add('warn', 'zh-italic', t('中文页面用了斜体，确认只作用在西文上', 'Italic on a Chinese page; make sure it only hits Latin text'), f, l));
}
if (outlineOff && !focus) add('error', 'focus', t('去掉了焦点轮廓，又没有 :focus-visible', 'Focus outline removed with no :focus-visible'), ...outlineOff);
else if (!focus) add('warn', 'focus-style', t('没有设计 :focus-visible 样式', 'No :focus-visible style designed'));
if (moves && !reduced) add('error', 'reduced-motion', t('有动画，但没处理 prefers-reduced-motion', 'Motion with no prefers-reduced-motion handling'));
if (families.size > 3) add('warn', 'fonts', t(`用了 ${families.size} 种字体：`, `${families.size} font families: `) + [...families].join(', '));
const over = [...families].filter((x) => OVERUSED.test(x));
if (over.length) add('warn', 'default-font', t('常见默认字体，确认是有意选的：', 'Common default font, make sure it was chosen: ') + over.join(', '));

const list = [...found].sort((a, b) => (a[1].level === 'error' ? 0 : 1) - (b[1].level === 'error' ? 0 : 1));
for (const [id, { level, msg, at }] of list) {
  console.log(`${level === 'error' ? t('错误', 'ERROR') : t('提醒', 'WARN ')}  ${msg}  [${id}]`);
  for (const a of at.slice(0, 5)) console.log('      ' + a);
  if (at.length > 5) console.log(t(`      还有 ${at.length - 5} 处`, `      ${at.length - 5} more`));
}
const errors = list.filter(([, v]) => v.level === 'error').length;
console.log(t(`\n查了 ${files.length} 个文件：错误 ${errors} 类，提醒 ${list.length - errors} 类。只查代码，不代表好看。`,
  `\n${files.length} file(s): ${errors} kind(s) of error, ${list.length - errors} of warning. Code only; this says nothing about beauty.`));
process.exit(errors ? 1 : 0);
