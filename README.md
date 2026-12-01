# uimoe ♡ ゆい・もえ

**A moe web UI library.** · [Live demo ♡](https://metdxt.github.io/uimoe/)

 Pastel sticker components, a Moe-Counter-style hit counter, and kawaii logo lettering.
Plain CSS classes and standard custom elements, so it works with React, Vue, Svelte, htmx or a static HTML file.
There are no runtime dependencies.

```html
<link rel="stylesheet" href="https://unpkg.com/@metdxt/uimoe/dist/uimoe.css">
<script type="module" src="https://unpkg.com/@metdxt/uimoe/dist/uimoe.js"></script>

<body class="moe" data-moe-theme="sakura">
  <moe-logo text="Hello!" sub="こんにちは" deco="sparkle" bounce></moe-logo>
  <button class="moe-btn">Click me ♡</button>
  <moe-counter value="1234" theme="mochi"></moe-counter>
</body>
```

## Features

- **Sticker-style CSS kit**: buttons, cards (including a washi-tape variant), badges, chips, stickers, inputs,
  heart checkboxes, switches with a face on the knob, sliders, alerts, speech bubbles, progress bars, spinners,
  tabs, accordions, tooltips, dialogs, menus, avatars with cat ears, tables, and animation utilities.
- **Themes and tones**: `sakura` · `mint` · `sora` · `lemon` · `lavender` · `peach` · `yoru` (dark).
  Set `data-moe-theme` on any element to theme its subtree, or add a `.moe-tone-*` class to recolour one component.
- **`<moe-counter>`**: a Moe-Counter-style counter where every digit is a little tile. Eight themes (mochi, pixel, heart, star, candy, bubble, rainbow, neko) are drawn
  entirely in code, so they need no fonts or images. It can also run as a client-side visit counter
  (`storage-key`) or roll up when it scrolls into view (`animate`).
- **`<moe-logo>`**: chunky sticker lettering in the style of KawaiiLogos, generated from any text. It has an ink
  outline, a white sticker border, a gradient fill, gloss, sparkles, and an optional Japanese subtitle.
- **`<moe-neko>`**: Mochi, an original blob-cat mascot with 8 moods.
- **`<moe-status>`**: cute HTTP status art for 404/500/… pages.
- **fx**: `toast()`, `burst()` (heart/star particles), `<moe-sparkles>`, and `<moe-kaomoji>` / `kaomoji()`.
- **SVG on the server**: `@metdxt/uimoe/svg` is DOM-free. You can serve counters as README badges the same way
  Moe-Counter does (see `examples/counter-server.mjs`).

## Install

```sh
npm i @metdxt/uimoe   # or: pnpm add @metdxt/uimoe / yarn add / bun add
```

```js
import '@metdxt/uimoe/css';                    // the stylesheet (dist/uimoe.css)
import { toast, burst } from '@metdxt/uimoe';  // also registers every <moe-*> element
```

Or, with no build step at all:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@metdxt/uimoe/dist/uimoe.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@metdxt/uimoe/dist/uimoe.js"></script>
```

The stylesheet is a single ~75 kB file (≈13 kB gzipped). If you would rather
import pieces, the individual files are published too — no build needed, they are
plain CSS with `@import`s:

```js
import '@metdxt/uimoe/styles/tokens.css';
import '@metdxt/uimoe/styles/button.css';      // just the one component
```

**About the CSS import:** `import '@metdxt/uimoe'` is JavaScript only. Bundlers cannot
inject the stylesheet for you (Vite extracts library CSS), so always pair it with
`import '@metdxt/uimoe/css'` — or the `dist/uimoe.css` link above.

Fonts are not bundled. uimoe looks best with the display font **Mochiy Pop One** and
the body font **M PLUS Rounded 1c**; it falls back to system rounded fonts if they
are missing:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@400;700;800&family=Mochiy+Pop+One&display=swap">
```

## Theming

Every component reads `--moe-*` custom properties (see [`src/styles/tokens.css`](src/styles/tokens.css)).

```html
<html data-moe-theme="yoru">            <!-- whole page: dreamy dark mode -->
<section data-moe-theme="mint">…</section>  <!-- a subtree -->
<button class="moe-btn moe-tone-lemon">…</button>  <!-- one component -->
```

```css
/* make your own */
[data-moe-theme='strawberry-milk'] {
  --moe-primary: #ff8fa3;
  --moe-primary-strong: #ff4d6d;
  --moe-primary-soft: #ffe5ea;
  --moe-bg: #fff7f8;
}
```

## SVG in Node / Bun / workers

```js
import { renderCounter, renderLogo, renderNeko } from '@metdxt/uimoe/svg';

renderCounter(1337, { theme: 'pixel', pad: 7, tone: 'mint' }); // → '<svg …>'
```

Run your own Moe-Counter-style badge service:

```sh
pnpm build && node examples/counter-server.mjs
# ![visitors](http://localhost:3000/@my-repo?theme=mochi)
```

## Development

```sh
pnpm i
pnpm dev          # docs playground at http://localhost:5199
pnpm build        # dist/uimoe.js, dist/svg.js, dist/uimoe.css, types
pnpm test         # renderer tests
pnpm typecheck
node scripts/screenshot.mjs docs/index.html shots/docs.png 1280 --full
```

[DESIGN.md](DESIGN.md) describes the visual language, the token contract, and the component API.
[RELEASING.md](RELEASING.md) covers publishing and how to smoke-test the packed tarball.

## Credits & licence

MIT © uimoe contributors.

This project takes its inspiration from [journey-ad/Moe-Counter](https://github.com/journey-ad/Moe-Counter) and
[SAWARATSUKI/KawaiiLogos](https://github.com/SAWARATSUKI/KawaiiLogos). **It contains no artwork from either project.**
Moe-Counter's theme images are excluded from its MIT licence, and KawaiiLogos does not allow its logos to be used
with AI tools. Every digit, letterform effect and mascot in uimoe is drawn procedurally in code.
