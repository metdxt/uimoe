#!/usr/bin/env node
/**
 * A tiny, zero-dependency Moe-Counter style hit counter server built on uimoe/svg.
 *
 *   pnpm build && node examples/counter-server.mjs
 *   → http://localhost:3000/@my-project?theme=mochi&pad=7&tone=sakura
 *
 * GET /@:name   increments the counter `name` and returns its SVG (no-cache)
 *               query: theme, pad (default 7), tone, size (px height)
 *               `name` "demo" shows 0123456789 and never increments.
 * GET /         a short HTML usage page with every theme
 *
 * Counts are persisted to a JSON file (COUNTER_DB, default ./counts.json next
 * to this script). Set PORT to change the port.
 */
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderCounter, counterThemes, toneNames } from '../dist/svg.js';

const PORT = Number(process.env.PORT) || 3000;
const DB = process.env.COUNTER_DB || fileURLToPath(new URL('./counts.json', import.meta.url));
const NAME = /^[\w.-]{1,64}$/;

/** @type {Record<string, number>} */
let counts = {};
try {
  counts = JSON.parse(readFileSync(DB, 'utf8'));
} catch {
  counts = {};
}

let saveTimer = null;
function save() {
  // debounce + atomic write (tmp file then rename)
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const tmp = DB + '.tmp';
    writeFileSync(tmp, JSON.stringify(counts, null, 2));
    renameSync(tmp, DB);
  }, 250);
}
function flushAndExit() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    const tmp = DB + '.tmp';
    writeFileSync(tmp, JSON.stringify(counts, null, 2));
    renameSync(tmp, DB);
  }
  process.exit(0);
}
process.on('SIGINT', flushAndExit);
process.on('SIGTERM', flushAndExit);

const NO_CACHE = {
  'cache-control': 'max-age=0, no-cache, no-store, must-revalidate',
  pragma: 'no-cache',
  expires: '0',
};

function svgResponse(res, svg, status = 200) {
  res.writeHead(status, { 'content-type': 'image/svg+xml; charset=utf-8', ...NO_CACHE });
  res.end(svg);
}

function usagePage(origin) {
  const gallery = counterThemes
    .map((t) => `<figure><img src="/@demo?theme=${t}&size=56" alt="${t} theme" height="56"><figcaption><code>?theme=${t}</code></figcaption></figure>`)
    .join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>uimoe counter ♡</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{font-family:system-ui,sans-serif;background:#fff6fa;color:#5b3a5e;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6}
h1{font-size:1.8rem}code{background:#ffe1ef;border-radius:6px;padding:1px 6px}
pre{background:#fff;border:2.5px solid #5b3a5e;border-radius:14px;padding:12px 16px;overflow:auto;box-shadow:0 4px 0 #5b3a5e}
figure{margin:0 0 18px}figcaption{font-size:.85rem}
</style></head><body>
<h1>uimoe counter (｡•̀ᴗ-)✧</h1>
<p>A Moe-Counter style hit counter. Every request to <code>/@name</code> adds one and returns a cute SVG.</p>
<pre>![visits](${origin}/@your-name?theme=mochi&amp;pad=7)

&lt;img src="${origin}/@your-name?theme=heart&amp;tone=sakura" alt="visit counter"&gt;</pre>
<p>Query: <code>theme</code> (${counterThemes.join(', ')}), <code>pad</code> (digits, default 7),
<code>tone</code> (${toneNames.join(', ')} or a CSS colour), <code>size</code> (height in px).</p>
<h2>Themes</h2>${gallery}
</body></html>`;
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' }).end();
    return;
  }

  if (url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(usagePage(url.origin));
    return;
  }

  const m = /^\/@(.+)$/.exec(url.pathname);
  if (m) {
    const name = decodeURIComponent(m[1]);
    if (!NAME.test(name)) {
      res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('name must match [A-Za-z0-9_.-]{1,64}');
      return;
    }
    const q = url.searchParams;
    const theme = counterThemes.includes(q.get('theme')) ? q.get('theme') : 'mochi';
    const pad = Math.min(16, Math.max(0, Number(q.get('pad') ?? 7) || 0));
    const size = Math.min(200, Math.max(16, Number(q.get('size')) || 64));
    const tone = (q.get('tone') || '').slice(0, 40) || undefined;
    let value;
    if (name === 'demo') {
      value = '0123456789';
    } else {
      if (req.method === 'GET') {
        counts[name] = (counts[name] ?? 0) + 1;
        save();
      }
      value = counts[name] ?? 0;
    }
    const svg = renderCounter(value, {
      theme,
      pad: name === 'demo' ? 10 : pad,
      size,
      tone,
      label: name === 'demo' ? 'demo counter' : `${value} visits`,
    });
    svgResponse(res, req.method === 'HEAD' ? '' : svg);
    return;
  }

  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('not found (´・ω・`)');
});

server.listen(PORT, () => {
  console.log(`uimoe counter ♡ http://localhost:${PORT}/  (db: ${DB})`);
});
