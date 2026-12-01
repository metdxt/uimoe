#!/usr/bin/env node
/**
 * Screenshot any page of the repo through a throwaway Vite dev server
 * (so .ts and CSS @imports just work).
 *
 *   node scripts/screenshot.mjs <path-from-repo-root> <out.png> [width=1200] [--full] [--theme=yoru]
 *   node scripts/screenshot.mjs docs/index.html shots/docs.png 1280 --full
 *
 *   --el=<css selector>  screenshot just that element;  --scale=2  device pixel ratio
 * Console errors from the page are printed so broken scripts are visible.
 */
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const [page = 'docs/index.html', out = 'shots/shot.png', width = '1200'] = args.filter((a) => !a.startsWith('--'));
const theme = [...flags].find((f) => f.startsWith('--theme='))?.slice(8);
const el = [...flags].find((f) => f.startsWith('--el='))?.slice(5);
const scale = Number([...flags].find((f) => f.startsWith('--scale='))?.slice(8) ?? 1);

const root = resolve(import.meta.dirname, '..');
const server = await createServer({ root, logLevel: 'error', server: { port: 0 }, configFile: false });
await server.listen();
const { port } = server.httpServer.address();
async function launch() {
  try {
    return await chromium.launch();
  } catch (err) {
    // fall back to any previously downloaded Playwright chromium build
    const cache = resolve(homedir(), '.cache/ms-playwright');
    const dirs = existsSync(cache) ? readdirSync(cache).sort().reverse() : [];
    for (const d of dirs) {
      for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux64/chrome']) {
        const exe = resolve(cache, d, rel);
        if (existsSync(exe)) return chromium.launch({ executablePath: exe });
      }
    }
    throw err;
  }
}
const browser = await launch();
try {
  const p = await browser.newPage({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: scale });
  p.on('console', (m) => m.type() === 'error' && console.error('[page error]', m.text()));
  p.on('pageerror', (e) => console.error('[page exception]', e.message));
  await p.goto(`http://localhost:${port}/${page.replace(/^\/+/, '')}`, { waitUntil: 'networkidle' });
  if (theme) await p.evaluate((t) => document.documentElement.setAttribute('data-moe-theme', t), theme);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  mkdirSync(dirname(resolve(out)), { recursive: true });
  if (el) await p.locator(el).first().screenshot({ path: out });
  else await p.screenshot({ path: out, fullPage: flags.has('--full') });
  console.log('saved', out);
} finally {
  await browser.close();
  await server.close();
}
