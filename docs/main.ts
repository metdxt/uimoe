import './fonts.css';
import './snapshot';
import '../src/styles/index.css';
import '../src/index';
import './docs.css';
import { burst, toast, renderCounter, renderLogo, counterThemes, toneNames, type LogoDeco } from '../src/index';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];

/* ── theme switcher ─────────────────────────────────────────── */
const html = document.documentElement;
const saved = localStorage.getItem('uimoe-docs-theme');
function setTheme(t: string) {
  html.setAttribute('data-moe-theme', t);
  localStorage.setItem('uimoe-docs-theme', t);
  for (const b of $$<HTMLButtonElement>('.docs-swatch')) b.setAttribute('aria-pressed', String(b.dataset.theme === t));
}
if (saved) setTheme(saved);
for (const b of $$<HTMLButtonElement>('.docs-swatch')) b.addEventListener('click', () => setTheme(b.dataset.theme!));

/* ── demo → code listing ─────────────────────────────────────
   Each .demo shows its own markup underneath, so the docs can never
   drift from the examples. */
function dedent(src: string): string {
  const lines = src.replace(/^\n+|\s+$/g, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}
function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function highlight(code: string) {
  // minimal single-pass HTML highlighter: tag names, attribute names, attribute values
  let out = '';
  let last = 0;
  for (const m of code.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    out += escapeHtml(code.slice(last, m.index));
    const attrs = escapeHtml(m[3]).replace(
      /([\w:@.-]+)(?:=("[^"]*"))?/g,
      (_all, name: string, val?: string) => `<span class="tok-attr">${name}</span>` + (val ? `=<span class="tok-str">${val}</span>` : ''),
    );
    out += `&lt;${m[1]}<span class="tok-tag">${m[2]}</span>${attrs}&gt;`;
    last = m.index! + m[0].length;
  }
  return out + escapeHtml(code.slice(last));
}
for (const demo of $$('.demo:not([data-nocode])')) {
  // snapshot the authored markup before custom elements render into it
  const src = dedent(demo.dataset.src ?? demo.innerHTML);
  const details = document.createElement('details');
  details.className = 'docs-code';
  details.innerHTML = `<summary>Show code</summary><pre class="moe-pre" data-lang="html"><code>${highlight(src)}</code></pre>`;
  demo.after(details);
}

/* ── copy buttons on every <pre> ──────────────────────────────
   The button lives in a wrapper, not inside the <pre>: the pre scrolls
   horizontally, and an absolutely-positioned child would scroll away
   with the code. It sits in the pre's decorative title bar. */
for (const pre of $$('pre.moe-pre')) {
  const wrap = document.createElement('div');
  wrap.className = 'docs-pre';
  pre.before(wrap);
  wrap.append(pre);
  const btn = document.createElement('button');
  btn.className = 'docs-copy';
  btn.type = 'button';
  btn.textContent = 'copy';
  btn.setAttribute('aria-label', 'Copy code');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code')?.textContent ?? '');
    } catch {
      /* clipboard blocked (insecure context) — fall back to a selection */
      const range = document.createRange();
      range.selectNodeContents(pre);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    }
    btn.textContent = 'copied ♡';
    btn.dataset.copied = 'true';
    burst(btn, { count: 8 });
    setTimeout(() => {
      btn.textContent = 'copy';
      delete btn.dataset.copied;
    }, 1400);
  });
  wrap.append(btn);
}

/* ── interactive bits ─────────────────────────────────────── */
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const burster = t.closest<HTMLElement>('[data-burst]');
  if (burster) burst(e, { shapes: ['heart', 'star', 'sparkle'], count: 14 });
  const toaster = t.closest<HTMLElement>('[data-toast]');
  if (toaster) toast(toaster.dataset.toast!, { tone: toaster.dataset.toastTone });
  const opener = t.closest<HTMLElement>('[data-open-dialog]');
  if (opener) document.getElementById(opener.dataset.openDialog!)?.closest('dialog')?.showModal();
});

// tabs: roving aria-selected
for (const list of $$('[data-tabs]')) {
  const tabs = $$<HTMLButtonElement>('[role=tab]', list);
  tabs.forEach((tab, i) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
    });
  });
  function select(i: number, focus = false) {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
    });
    if (focus) tabs[i].focus();
  }
}

// chips: remove
for (const x of $$('.moe-chip__remove')) x.addEventListener('click', () => x.closest('.moe-chip')?.remove());

/* ── galleries ────────────────────────────────────────────── */
const themesBox = $('#counter-themes');
for (const theme of counterThemes) {
  const row = document.createElement('div');
  row.className = 'docs-counter-row';
  row.innerHTML = `<code class="moe-code">${theme}</code><moe-counter value="0123456789" pad="10" theme="${theme}" size="44"></moe-counter>`;
  themesBox.append(row);
}

const moods = ['happy', 'wink', 'sleepy', 'surprised', 'love', 'cry', 'smug', 'angry'];
const nekoBox = $('#neko-moods');
for (const mood of moods) {
  const fig = document.createElement('figure');
  fig.className = 'docs-neko';
  fig.innerHTML = `<moe-neko mood="${mood}" size="80"></moe-neko><figcaption><code class="moe-code">${mood}</code></figcaption>`;
  nekoBox.append(fig);
}

/* ── counter playground ───────────────────────────────────── */
const fillSelect = (sel: HTMLSelectElement, opts: readonly string[], value?: string) => {
  sel.innerHTML = opts.map((o) => `<option${o === value ? ' selected' : ''}>${o}</option>`).join('');
};
const pgTheme = $<HTMLSelectElement>('#pg-theme');
const pgTone = $<HTMLSelectElement>('#pg-tone');
fillSelect(pgTheme, counterThemes, 'mochi');
fillSelect(pgTone, toneNames, 'sakura');
function updateCounter() {
  const value = $<HTMLInputElement>('#pg-value').value || '0';
  const pad = $<HTMLInputElement>('#pg-pad').value || '7';
  const attrs = `value="${value}" theme="${pgTheme.value}" tone="${pgTone.value}" pad="${pad}"`;
  $('#pg-out').innerHTML = `<moe-counter ${attrs}></moe-counter>`;
  $('#pg-code').innerHTML = highlight(`<moe-counter ${attrs}></moe-counter>`);
}
for (const id of ['#pg-value', '#pg-theme', '#pg-tone', '#pg-pad']) $(id).addEventListener('input', updateCounter);
updateCounter();
$('#pg-download').addEventListener('click', () => {
  const svg = renderCounter(Number($<HTMLInputElement>('#pg-value').value) || 0, {
    theme: pgTheme.value as (typeof counterThemes)[number],
    tone: pgTone.value,
    pad: Number($<HTMLInputElement>('#pg-pad').value) || 7,
  });
  download(svg, `moe-counter-${pgTheme.value}.svg`);
});

/* ── logo maker ───────────────────────────────────────────── */
const lgTone = $<HTMLSelectElement>('#lg-tone');
fillSelect(lgTone, toneNames, 'sakura');
function updateLogo() {
  const text = $<HTMLInputElement>('#lg-text').value || 'uimoe';
  const sub = $<HTMLInputElement>('#lg-sub').value;
  const deco = $<HTMLSelectElement>('#lg-deco').value;
  const bounce = $<HTMLInputElement>('#lg-bounce').checked;
  const rainbow = $<HTMLInputElement>('#lg-rainbow').checked;
  const attrs = [
    `text="${escapeHtml(text).replace(/"/g, '&quot;')}"`,
    sub && `sub="${escapeHtml(sub).replace(/"/g, '&quot;')}"`,
    `tone="${lgTone.value}"`,
    `deco="${deco}"`,
    bounce && 'bounce',
    rainbow && 'rainbow',
  ]
    .filter(Boolean)
    .join(' ');
  $('#lg-out').innerHTML = `<moe-logo ${attrs}></moe-logo>`;
  $('#lg-code').innerHTML = highlight(`<moe-logo ${attrs}></moe-logo>`);
}
for (const id of ['#lg-text', '#lg-sub', '#lg-tone', '#lg-deco', '#lg-bounce', '#lg-rainbow']) $(id).addEventListener('input', updateLogo);
updateLogo();
$('#lg-download').addEventListener('click', () => {
  const svg = renderLogo($<HTMLInputElement>('#lg-text').value || 'uimoe', {
    sub: $<HTMLInputElement>('#lg-sub').value || undefined,
    tone: lgTone.value,
    deco: $<HTMLSelectElement>('#lg-deco').value as LogoDeco,
    bounce: $<HTMLInputElement>('#lg-bounce').checked,
    rainbow: $<HTMLInputElement>('#lg-rainbow').checked,
  });
  download(svg, 'moe-logo.svg');
});

function download(text: string, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`Downloaded ${name}`, { tone: 'mint' });
}

/* ── toc scrollspy ────────────────────────────────────────── */
const tocLinks = $$<HTMLAnchorElement>('.docs-toc a');
const spy = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      for (const a of tocLinks) a.classList.toggle('is-active', a.hash === `#${en.target.id}`);
    }
  },
  { rootMargin: '-30% 0px -60% 0px' },
);
for (const s of $$('.docs-section')) spy.observe(s);
