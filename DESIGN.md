# uimoe — design spec (shared by all contributors)

uimoe is a framework-agnostic **moe / kawaii web UI library**:
a pastel CSS component kit + a handful of zero-dependency custom elements
that render original SVG art. Inspiration (aesthetic only — we copy **no assets**):

- **journey-ad/Moe-Counter** → hit counters whose every digit is a cute tile.
  Their theme images are *not* MIT, so our digits are drawn **in code**.
- **SAWARATSUKI/KawaiiLogos** → chunky rounded lettering, thick dark outline,
  white sticker border, pastel fill, sparkles/hearts, a small Japanese subtitle.
  Their license forbids use with AI tools, so we never download or trace them —
  we only reproduce the general *style* procedurally.

## Visual language

| Trait | How |
|---|---|
| Ink, not black | outlines & text use `--moe-outline` / `--moe-text` (soft plum `#5b3a5e`) |
| Sticker depth | `border: var(--moe-border-w) solid var(--moe-outline)` + hard shadow `var(--moe-shadow-pop)` (0 4px 0 ink). Pressing = `translateY(var(--moe-pop-y))` + shadow removed |
| Gloss | small white highlight blob / inset top highlight (`--moe-highlight`) |
| Roundness | `--moe-radius` (18px), pills for buttons/badges/inputs |
| Motion | springy `--moe-ease-bounce`; hover = lift 1–2px + tiny rotate/scale, never > 200ms for interactions; idle animations (float, twinkle) slow & subtle. Honour `prefers-reduced-motion` |
| Decoration | ♡ ✦ ☆ sparkles, dotted backgrounds, washi tape, kaomoji. Decorative glyphs are `aria-hidden` |
| Type | display: `--moe-font-display` (Mochiy Pop One), body: `--moe-font-body` (M PLUS Rounded 1c) |

## Token contract

All tokens live in `src/styles/tokens.css` and `themes.css` — **read them before writing CSS**.
Components may ONLY use `--moe-*` tokens for colours (plus `color-mix()` on them,
`#fff`, `transparent`). Never hard-code palette hex values in components, so themes
(`data-moe-theme="mint|sora|lemon|lavender|peach|yoru"`) and tones (`.moe-tone-*`)
work everywhere. Key semantic tokens:

`--moe-primary`, `--moe-primary-strong`, `--moe-primary-soft`, `--moe-on-primary`,
`--moe-bg`, `--moe-surface`, `--moe-surface-2`, `--moe-text`, `--moe-text-soft`,
`--moe-outline`, `--moe-highlight`, `--moe-success|warning|danger|info`,
`--moe-border-w`, `--moe-radius-sm|-|lg|pill`, `--moe-shadow-pop`, `--moe-pop-y`,
`--moe-shadow-soft`, `--moe-ring`, `--moe-font-display|body|mono`, `--moe-text-sm…xl`,
`--moe-space-1…6`, `--moe-ease-bounce|soft`, `--moe-dur-fast|dur|dur-slow`.

**Tone pattern:** a component that has a coloured variant uses `--moe-primary*`;
users recolour it with a tone class: `<button class="moe-btn moe-tone-mint">`.
Do not invent `--mint` modifiers per component.

## Naming

- Classes: `moe-<block>`, `moe-<block>__<part>`, `moe-<block>--<modifier>`.
- Elements: `<moe-*>` custom elements, **light DOM** (no shadow root), styled by
  `src/styles/components/elements.css`. Attributes are kebab-case and reflected.
- Accessible by default: real `<button>`/`<input>`; states via native
  attributes or ARIA (`:disabled`, `[aria-selected=true]`, `[aria-invalid=true]`,
  `[aria-expanded]`). Visible `:focus-visible` ring (`box-shadow: var(--moe-ring)`).

## File ownership

| Path | Owner |
|---|---|
| `src/styles/tokens.css`, `themes.css`, `base.css`, `index.css`, `src/index.ts`, `src/svg/palette.ts`, `src/svg/util.ts`, `docs/**`, `README.md`, `scripts/**` | lead |
| `src/styles/components/{button,card,badge,form,feedback,nav,overlay,misc}.css` | css teammate |
| `src/svg/**` (except palette.ts/util.ts — may add exports there only after telling lead), `src/elements/**`, `src/fx/**`, `src/styles/components/elements.css`, `test/**`, `examples/**` | svg/elements teammate |

## CSS component API (css teammate)

`button.css`
- `.moe-btn` (works on `<button>` and `<a>`): pill, primary fill, ink border, pop shadow, gloss highlight, display font optional. Modifiers: `--soft` (primary-soft fill, ink text), `--outline` (surface fill), `--ghost` (no border/shadow), `--sm`, `--lg`, `--icon` (square/circle, for a single glyph), `--block` (full width). `:disabled`/`[aria-disabled=true]`. Press animation. Optional leading/trailing glyph via child `<span aria-hidden>`.
- `.moe-btn-group` joins buttons.

`card.css`
- `.moe-card` surface, ink border, radius-lg, pop shadow. Parts: `__header`, `__title` (display font), `__body`, `__footer`, `__media` (img at top, rounded).
- Modifiers: `--soft` (primary-soft bg, no hard shadow), `--tape` (washi tape strip on top, made with pseudo element & repeating stripes), `--dotted` (dotted bg pattern), `--hover` (lifts on hover), `--flat` (no pop shadow).

`badge.css`
- `.moe-badge` small pill (primary fill), `--soft`, `--outline`. `.moe-chip` (larger, can contain a `<button class="moe-chip__remove">`). `.moe-dot` status dot with optional `--pulse`. `.moe-sticker` (rotated label, like a sticker slapped on: `--tilt` custom prop).

`form.css`
- `.moe-field` (stack: `.moe-label`, control, `.moe-hint`; `.moe-field--error` or control `[aria-invalid=true]` turns hint/border to danger).
- `.moe-input` for `input`, `textarea`, `select` (custom caret for select). Pill radius (textarea: radius). Focus = primary border + ring. `::placeholder` soft.
- `.moe-check` `input[type=checkbox]` with `appearance:none` → rounded box, checked shows a heart ♥ (or check) with bouncy scale-in. `.moe-radio` similar, checked = star/dot. Wrap pattern: `<label class="moe-choice"><input class="moe-check" type="checkbox"> text</label>`.
- `.moe-switch` on `input[type=checkbox]` (role="switch"): pill track, round knob with a tiny face drawn with gradients or `content` (e.g. `•ᴗ•`), knob slides with bounce.
- `.moe-range` on `input[type=range]`: candy track, heart/round thumb.

`feedback.css`
- `.moe-alert` (tone-able; parts `__icon`, `__title`, `__body`). Soft bg, ink border.
- `.moe-bubble` speech bubble with tail; `--left` (tail bottom-left, default), `--right`, `--top`, `--think` (thought-bubble dots).
- `.moe-progress` on native `<progress>` (and `.moe-progress--striped` animated candy stripes); indeterminate state styled too.
- `.moe-spinner` (three bouncing dots/hearts: markup `<span class="moe-spinner" role="status" aria-label="Loading"><i></i><i></i><i></i></span>`), `.moe-skeleton` shimmer.

`nav.css`
- `.moe-tabs` container (`role=tablist`) with `.moe-tab` buttons; selected via `[aria-selected=true]`: becomes a raised primary pill. `.moe-tabs--underline` variant with a wavy/dotted indicator.
- `.moe-navbar` (sticky-friendly bar: `__brand`, `__links`), `.moe-pagination` (`.moe-page`, `[aria-current=page]`), `.moe-breadcrumb` (separators ✦).
- `.moe-accordion` on `<details class="moe-accordion"><summary>…</summary>…</details>`: rounded, custom marker (♡ that rotates/fills on open).

`overlay.css`
- Tooltip via attribute: `[data-moe-tip="text"]` shows a bubble on hover/focus-visible; `[data-moe-tip-pos=bottom|left|right]`.
- `.moe-dialog` on native `<dialog>`: centred card, bouncy pop-in, cute `::backdrop` (primary tinted + blur). Parts `__title`, `__close` (round × button).
- `.moe-menu` (dropdown list panel) with `.moe-menu__item`.

`misc.css`
- `.moe-avatar` (circle, ink border; `--sm|--lg`; `--ears` adds cat ears via `::before/::after`; `__status` dot). `.moe-avatar-group` overlap.
- `.moe-divider` (`<div class="moe-divider">♡</div>` → dashed lines either side of content; empty = sparkle ✦).
- `.moe-kbd` (chunky key cap), `.moe-code` inline, `.moe-pre` block.
- `.moe-table` (rounded, striped rows in primary-soft, header in display font).
- `.moe-marker` (highlighter underline behind text), `.moe-gradient-text`.
- Animation utilities: `.moe-anim-float`, `.moe-anim-bounce`, `.moe-anim-wiggle`, `.moe-anim-pop` (once), `.moe-anim-twinkle`, `.moe-anim-jelly` (on hover).

## Custom elements & renderers (svg/elements teammate)

Pure renderers live in `src/svg/` and are **DOM-free** (run in Node, Bun, workers):
return SVG strings, deterministic for the same input (use `rng(seed)` from util).
They are exported from `src/svg/index.ts` (built as `@metdxt/uimoe/svg`). Elements in
`src/elements/` wrap them.

- `renderCounter(value, opts)` / `<moe-counter value="1234" theme="mochi" pad="7" tone="sakura" size="48" animate storage-key="…">`
  Moe-Counter-style: each digit is a cute tile. Themes drawn in code: at least
  `mochi` (rounded tile with cat ears + blush), `pixel` (pixel-art digits from rects),
  `heart`, `star`, `candy` (striped), `bubble` (bubbly outlined digits on transparent).
  Digits must not depend on installed fonts (use a built-in stroke/pixel glyph set).
  `counterThemes` array exported. `animate` rolls up from 0 when scrolled into view.
  `storage-key` makes it a client-side visit counter (localStorage +1 per load).
- `renderLogo(text, opts)` / `<moe-logo text="uimoe" sub="ゆいもえ" tone="sakura" deco="sparkle|heart|star|none" bounce rainbow>`
  KawaiiLogos-style lettering: layered strokes (`paint-order: stroke`), white sticker
  outline, ink outline, gradient fill, gloss, offset shadow, per-letter bounce/tilt,
  sparkles. Uses `--moe-font-display` family names; renderer must estimate width;
  the element refines the viewBox via `getBBox()` after fonts load.
- `renderNeko(opts)` / `<moe-neko mood="happy" tone="sakura" size="96">` — original
  blob-cat mascot. Moods: `happy, wink, sleepy, surprised, love, cry, smug, angry`.
- `renderStatus(code, opts)` / `<moe-status code="404">` — kawaii HTTP status art
  (bubbly code + neko with mood by code + EN/JP message), for error pages.
- `<moe-sparkles>` — wraps children and sprinkles twinkling sparkles around them.
- `<moe-kaomoji mood="happy">` — renders a random kaomoji of that mood; `kaomoji(mood)` fn.
- fx (`src/fx/`): `toast(message, {tone, icon, duration})`, `burst(target, {shapes:['heart','star','sparkle'], count})`
  particle burst from an element / pointer event / {x,y}. CSS for these goes in `elements.css`.
- `defineAll()` in `src/elements/index.ts` registers every element (guard with `customElements.get`).

## Verification

- `pnpm typecheck` must pass; `pnpm test` (vitest, `test/*.test.ts`) for renderers.
- Look at your work: `node scripts/screenshot.mjs <page.html> shots/x.png 1200 --full [--theme=yoru]`
  serves the repo root with Vite, so a scratch page can `<link rel="stylesheet" href="/src/styles/index.css">`
  and `<script type="module" src="/src/elements/index.ts">`. Put scratch pages in `scratch/` (gitignored, deletable).
  Then open the PNG with your image-reading tool and iterate until it actually looks cute.

Scratch page template: copy `scratch/_template.html` (it has `<meta charset>`, the local
fonts from `/docs/fonts.css`, the stylesheet and the elements module).

## As-built notes (deviations from the plan above)

- Counter themes: `mochi, pixel, heart, star, candy, bubble` + `rainbow` and `neko`. In-DOM tiles stay pastel even in `yoru`.
- `<moe-status>` uses `heading` (not `title`, which would trigger the native tooltip).
- `<moe-counter>` has no `animate` JS property (it would shadow `Element.prototype.animate`); use the attribute.
- `<moe-logo bounce>` is a plain boolean attribute (absent = off); `renderLogo()` bounces by default.
- Extra element attributes: `<moe-sparkles count tone shape seed>`, `<moe-kaomoji mood seed reroll>`, `label` on all SVG elements.
- Standalone SVGs used as `<img>` cannot load web fonts; pass `fontCss` (an `@font-face` with a data: URL) to embed one.
- `yoru` uses a soft lavender outline (`#7c68b0`) instead of near-black ink so sticker borders stay visible on the dark sky.

## Dark-theme contract (learned the hard way)

Tone classes must never hard-code a fill. A `.moe-tone-*` rule sets only
`--moe-primary`, `--moe-primary-strong`, `--moe-primary-soft`, `--moe-on-primary`
— and each of those must be a `var(--moe-…)` reference to a *raw* token. The `yoru`
block then overrides every raw `-soft` tint with a dark value, so any component
built from `--moe-primary-soft` (alerts, soft cards, badges, bubbles) flips
correctly. `test/tokens.test.ts` enforces this; if you add a tone or a theme,
keep the rule: every `-soft` token the light theme defines must have a dark
override in `yoru`, and solid `--moe-primary` fills stay pastel so white text
on them keeps its contrast in both themes.
