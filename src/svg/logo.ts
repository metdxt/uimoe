/**
 * KawaiiLogos-*style* lettering, drawn procedurally: chunky display font,
 * gradient fill in a tone, thick ink outline (paint-order: stroke), a wider white
 * sticker outline around the whole word, a soft offset shadow, per-letter
 * bounce/tilt, gloss, sparkle/heart deco and an optional subtitle pill.
 */
import { ink as INK, resolveTone, tones, type Tone, type ToneName } from './palette';
import { esc, hash, heartPath, n, rng, sparklePath, starPath } from './util';
import { advanceEm, textWidthEm } from './glyphs';
import { safeTone, styleBlock, FONT_WEIGHT } from './safe';

export const logoDecos = ['sparkle', 'heart', 'star', 'none'] as const;
export type LogoDeco = (typeof logoDecos)[number];

export const DISPLAY_FONT = "'Mochiy Pop One', 'M PLUS Rounded 1c', 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', 'Varela Round', system-ui, sans-serif";

export interface LogoOptions {
  /** Small subtitle (e.g. Japanese reading) shown in a pill underneath. */
  sub?: string;
  /** Tone name, CSS colour or Tone (default sakura). */
  tone?: string | Tone;
  /** Give every letter the next tone of `tones` (default: all six palette tones). */
  rainbow?: boolean;
  tones?: (string | Tone)[];
  /** Decoration around the word (default `sparkle`). */
  deco?: LogoDeco | string;
  /** Per-letter bounce + tilt (default true). */
  bounce?: boolean;
  /** Font size in px (= user units). Default 96. */
  fontSize?: number;
  fontFamily?: string;
  ink?: string;
  paper?: string;
  /** Drop shadow colour (default ink). */
  shadow?: string;
  /**
   * Extra CSS embedded in the SVG, e.g. an `@font-face` for the display font as a
   * data: URL so standalone files (used as <img>) render with the real font.
   */
  fontCss?: string;
  /** Measured per-character advances in user units (the element passes these after fonts load). */
  advances?: number[];
  /** Measured subtitle text width in user units. */
  subWidth?: number;
  idPrefix?: string;
  label?: string;
}

export interface LogoLayout {
  width: number;
  height: number;
  fontSize: number;
}

const BOUNCE = [-0.05, 0.035, -0.02, 0.05, -0.035, 0.02, 0.045];
const TILT = [-6, 4.5, -3, 5.5, -4.5, 3, -5];
const DESCENDERS = /[gjpqy,;()[\]{}|]/;
const TALL = /[A-Zbdfhiklt0-9!?#$%&@]/;
const RAINBOW: ToneName[] = ['sakura', 'peach', 'lemon', 'mint', 'sora', 'lavender'];

function isWide(ch: string): boolean {
  return (ch.codePointAt(0) ?? 0) >= 0x2e80;
}

/** Renders a kawaii logo SVG for `text`. Deterministic and DOM-free. */
export function renderLogo(text: string, opts: LogoOptions = {}): string {
  return logoSvg(text, opts).svg;
}

/** Same as renderLogo but also returns the computed layout. */
export function logoSvg(text: string, opts: LogoOptions = {}): { svg: string; layout: LogoLayout } {
  const fs = opts.fontSize ?? 96;
  const ink = esc(opts.ink ?? INK);
  const paper = esc(opts.paper ?? '#fff');
  const shadow = esc(opts.shadow ?? ink);
  const font = opts.fontFamily ?? DISPLAY_FONT;
  const bounce = opts.bounce ?? true;
  const deco = (logoDecos as readonly string[]).includes(opts.deco ?? '') ? (opts.deco as LogoDeco) : 'sparkle';
  const chars = Array.from(String(text ?? ''));
  if (!chars.length) chars.push(' ');
  const sub = opts.sub ? String(opts.sub) : '';
  const id = opts.idPrefix ?? `moel${hash(text + '|' + sub + '|' + JSON.stringify([opts.tone, opts.rainbow, deco, bounce, fs])).toString(36)}`;
  const r = rng(hash(text));

  const inkW = fs * 0.13;
  const stickerW = fs * 0.36;
  const pad = stickerW / 2 + fs * 0.12;
  const track = -fs * 0.035;
  const wide = chars.some(isWide);
  const ascent = fs * (wide ? 0.9 : 0.84);
  const descent = chars.some((c) => DESCENDERS.test(c)) ? fs * 0.24 : wide ? fs * 0.1 : fs * 0.02;
  const lift = bounce ? fs * 0.06 : 0;

  // tones
  const toneList: Tone[] = opts.rainbow
    ? (opts.tones?.length ? opts.tones : RAINBOW).map((t) => safeTone(resolveTone(t as string | Tone)))
    : [safeTone(resolveTone(opts.tone, 'sakura'))];

  // horizontal layout
  let x = pad;
  const baseline = pad + lift + ascent;
  const letters: { ch: string; idx: number; cx: number; dy: number; rot: number; tone: number }[] = [];
  let visible = 0;
  chars.forEach((ch, i) => {
    const adv = opts.advances?.[i] ?? advanceEm(ch) * fs;
    if (ch.trim()) {
      const dy = bounce ? BOUNCE[visible % BOUNCE.length]! * fs : 0;
      const rot = bounce ? TILT[(visible + (hash(text) % 3)) % TILT.length]! + (r() - 0.5) * 2 : 0;
      letters.push({ ch, idx: i, cx: x + adv / 2, dy, rot, tone: visible % toneList.length });
      visible++;
    }
    x += adv + track;
  });
  const wordRight = x - track;
  const wordW = wordRight - pad;
  const glyphTop = baseline - ascent;
  const glyphBottom = baseline + descent;

  // subtitle pill
  const subFs = Math.max(11, fs * 0.28);
  const subTextW = opts.subWidth ?? textWidthEm(sub) * subFs;
  const pillW = subTextW + subFs * 2.3;
  const pillH = subFs * 1.75;
  const pillY = glyphBottom + lift + fs * 0.14;
  const pillSticker = fs * 0.1;

  const contentW = Math.max(wordW, sub ? pillW + pillSticker : 0);
  const width = contentW + pad * 2;
  const dx = (width - (wordW + pad * 2)) / 2; // centre the word if the pill is wider
  const midX = width / 2;
  const height = (sub ? pillY + pillH + pillSticker / 2 + fs * 0.04 : glyphBottom + lift + pad) + fs * 0.04;

  // defs: one fill gradient per tone + gloss
  let defs = '';
  toneList.forEach((t, k) => {
    defs +=
      `<linearGradient id="${id}-g${k}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${t.base}"/><stop offset=".5" stop-color="${t.base}"/><stop offset="1" stop-color="${t.deep}"/></linearGradient>`;
  });
  defs +=
    `<linearGradient id="${id}-gl" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${paper}" stop-opacity=".7"/><stop offset=".36" stop-color="${paper}" stop-opacity=".22"/><stop offset=".37" stop-color="${paper}" stop-opacity="0"/></linearGradient>`;

  const tf = (l: (typeof letters)[number]) =>
    `translate(${n(l.cx + dx)} ${n(baseline + l.dy)}) rotate(${n(l.rot)} 0 ${n(-fs * 0.4)})`;
  const glyph = (l: (typeof letters)[number], attrs = '') => `<text${attrs}>${esc(l.ch)}</text>`;
  const each = (fn: (l: (typeof letters)[number], i: number) => string) => letters.map(fn).join('');

  // small white gloss dash on each letter, clipped to the glyph so it never spills
  const gloss = (l: (typeof letters)[number]) => {
    const adv = opts.advances?.[l.idx] ?? advanceEm(l.ch) * fs;
    const gy = -fs * (TALL.test(l.ch) || isWide(l.ch) ? 0.64 : 0.42);
    const gx = -adv * 0.2;
    defs += `<clipPath id="${id}-c${l.idx}"><text font-family="${esc(font)}" font-size="${n(fs)}" ${FONT_WEIGHT} text-anchor="middle">${esc(l.ch)}</text></clipPath>`;
    return (
      `<g clip-path="url(#${id}-c${l.idx})" fill="${paper}"><ellipse cx="${n(gx)}" cy="${n(gy)}" rx="${n(fs * 0.075)}" ry="${n(fs * 0.034)}" transform="rotate(-38 ${n(gx)} ${n(gy)})" opacity=".95"/>` +
      `<circle cx="${n(gx + fs * 0.085)}" cy="${n(gy - fs * 0.06)}" r="${n(fs * 0.02)}" opacity=".95"/></g>`
    );
  };

  const textAttrs = `font-family="${esc(font)}" font-size="${n(fs)}" ${FONT_WEIGHT} text-anchor="middle" stroke-linejoin="round" stroke-linecap="round"`;

  let body = `<g ${textAttrs}>`;
  body += `<g class="moe-logo__shadow" transform="translate(0 ${n(fs * 0.07)})" fill="${shadow}" stroke="${shadow}" stroke-width="${n(stickerW)}" opacity=".22">${each((l) => `<g transform="${tf(l)}">${glyph(l)}</g>`)}</g>`;
  body += `<g class="moe-logo__sticker" fill="${paper}" stroke="${paper}" stroke-width="${n(stickerW)}">${each((l) => `<g transform="${tf(l)}">${glyph(l)}</g>`)}</g>`;
  body += `<g class="moe-logo__letters">${each(
    (l, i) =>
      `<g transform="${tf(l)}"><g class="moe-logo__l" style="--i:${i}">` +
      glyph(l, ` data-moe-i="${l.idx}" fill="url(#${id}-g${l.tone})" stroke="${ink}" stroke-width="${n(inkW)}" paint-order="stroke"`) +
      glyph(l, ` fill="url(#${id}-gl)"`) +
      gloss(l) +
      `</g></g>`,
  )}</g>`;
  body += '</g>';

  // decoration
  if (deco !== 'none' && letters.length) {
    const x0 = pad + dx;
    const x1 = wordRight + dx;
    const y0 = glyphTop;
    const y1 = glyphBottom;
    const t0 = toneList[0]!;
    const accent = toneList.length > 1 ? tones.lemon.base : t0.base;
    const items: [kind: string, cx: number, cy: number, r: number, fill: string][] = [
      [deco, x0 - fs * 0.02, y0 + fs * 0.02, fs * 0.2, paper],
      [deco === 'sparkle' ? 'dot' : deco, x0 - fs * 0.16, y0 + fs * 0.32, fs * 0.075, accent],
      [deco, x1 + fs * 0.02, y0 - fs * 0.02, fs * 0.15, accent],
      [deco === 'sparkle' ? 'heart' : 'sparkle', x1 + fs * 0.06, y1 - fs * 0.22, fs * 0.11, deco === 'sparkle' ? t0.deep : paper],
      ['dot', x1 - fs * 0.22, y0 - fs * 0.13, fs * 0.04, paper],
    ];
    const shape = (k: string, cx: number, cy: number, rr: number) =>
      k === 'heart' ? heartPath(cx, cy, rr) : k === 'star' ? starPath(cx, cy, rr, 0.55) : k === 'dot' ? '' : sparklePath(cx, cy, rr);
    let d = `<g class="moe-logo__deco" stroke-linejoin="round" aria-hidden="true">`;
    items.forEach(([k, cx, cy, rr, fill], i) => {
      const s = shape(k, cx, cy, rr);
      const style = `style="--i:${i}"`;
      if (!s) {
        d += `<circle ${style} cx="${n(cx)}" cy="${n(cy)}" r="${n(rr)}" fill="${fill}" stroke="${ink}" stroke-width="${n(fs * 0.03)}"/>`;
        return;
      }
      d +=
        `<g ${style}><path d="${s}" fill="${paper}" stroke="${paper}" stroke-width="${n(fs * 0.12)}"/>` +
        `<path d="${s}" fill="${fill}" stroke="${ink}" stroke-width="${n(fs * 0.04)}"/></g>`;
    });
    body += d + '</g>';
  }

  // subtitle pill
  if (sub) {
    const px = midX - pillW / 2;
    body +=
      `<g class="moe-logo__sub">` +
      `<rect x="${n(px)}" y="${n(pillY)}" width="${n(pillW)}" height="${n(pillH)}" rx="${n(pillH / 2)}" fill="${ink}" stroke="${paper}" stroke-width="${n(pillSticker)}"/>` +
      `<circle cx="${n(px + subFs * 0.6)}" cy="${n(pillY + pillH / 2)}" r="${n(subFs * 0.13)}" fill="${toneList[0]!.base}"/>` +
      `<circle cx="${n(px + pillW - subFs * 0.6)}" cy="${n(pillY + pillH / 2)}" r="${n(subFs * 0.13)}" fill="${toneList[0]!.base}"/>` +
      `<text class="moe-logo__subtext" x="${n(midX)}" y="${n(pillY + pillH / 2 + subFs * 0.36)}" font-family="${esc(font)}" font-size="${n(subFs)}" ${FONT_WEIGHT} text-anchor="middle" fill="${paper}">${esc(sub)}</text>` +
      '</g>';
  }

  const label = opts.label ?? (sub ? `${text} — ${sub}` : text);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img" aria-label="${esc(label)}" class="moe-logo__svg">` +
    `<title>${esc(label)}</title>${styleBlock(opts.fontCss)}<defs>${defs}</defs>${body}</svg>`;
  return { svg, layout: { width, height, fontSize: fs } };
}
