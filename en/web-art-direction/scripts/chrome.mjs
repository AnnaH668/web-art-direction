// Starts a private headless Chrome and talks to it. Used by shoot.mjs and motion.mjs.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openChrome(t) {
  const env = process.env;
  const chrome = [
    env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge',
    ...[env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe')]),
  ].find((p) => p && existsSync(p));
  if (!chrome) throw new Error(t('没找到 Chrome，可用 CHROME_PATH 指定', 'Chrome not found; set CHROME_PATH'));

  // Use the graphics hardware: pages drawn with WebGL are too slow without it, and frame rates mean nothing.
  const profile = mkdtempSync(join(tmpdir(), 'shoot-'));
  const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--enable-gpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const browser = { onEvent: () => {} };
  let ws;
  browser.stop = async () => {
    try { ws?.close(); } catch {}
    if (proc.exitCode === null) { const gone = new Promise((r) => proc.once('exit', r)); proc.kill(); await Promise.race([gone, sleep(3000)]); if (proc.exitCode === null && proc.signalCode === null) { proc.kill('SIGKILL'); await Promise.race([gone, sleep(2000)]); } }
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  };
  try {
    const endpoint = await new Promise((ok, no) => {
      let buf = '';
      const timer = setTimeout(() => no(new Error('Chrome did not start')), 20000);
      proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) { clearTimeout(timer); ok(m[0]); } });
      proc.once('error', no);
      proc.once('exit', () => no(new Error('Chrome exited early')));
    });
    ws = new WebSocket(endpoint);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('No connection to Chrome')); });
  } catch (e) { await browser.stop(); throw e; }
  let id = 0;
  const wait = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w?.no(new Error(m.error.message)) : w?.ok(m.result); } else browser.onEvent(m);
  };
  browser.send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id;
    const timer = setTimeout(() => { wait.delete(n); no(new Error(method + ' timed out')); }, 25000);
    wait.set(n, { ok: (r) => { clearTimeout(timer); ok(r); }, no: (e) => { clearTimeout(timer); no(e); } });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });
  return browser;
}
