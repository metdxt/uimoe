/**
 * Moe-Counter style hit counter: a row of equal-size tiles, one cute tile per
 * digit. Every theme is drawn in code (no fonts, no bitmaps).
 */
import { ink as INK, resolveTone, tones, type Tone, type ToneName } from './palette';
import { esc, hash, heartPath, n, rng, starPath, svgDoc } from './util';
import { pixelDigits, strokeDigit } from './glyphs';
import { safeTone } from './safe';

export const counterThemes = ['mochi', 'pixel', 'heart', 'star', 'candy', 'bubble', 'rainbow', 'neko'] as const;
export type CounterTheme = (typeof counterThemes)[number];

export interface CounterOptions {
  /** Theme name (default `mochi`). Unknown names fall back to `mochi`. */
  theme?: CounterTheme | string;
  /** Left-pad with zeros to this many digits (Moe-Counter uses 7). */
  pad?: number;
  /** Tone name (`sakura`, `mint`, …), raw CSS colour or Tone object. Each theme has its own default. */
  tone?: string | Tone;
  /** Tones cycled by the `rainbow` theme. */
  tones?: (string | Tone)[];
  /** Rendered height in px (default 64). Width follows from the digit count. */
  size?: number;
  /** Outline colour (default plum ink). In the DOM you may pass `var(--moe-outline)`. */
  ink?: string;
  /** "Paper" colour used for white fills (default #fff). */
  paper?: string;
  /** Prefix for <defs> ids; pass a unique one when inlining many SVGs. */
  idPrefix?: string;
  /** Accessible label (default: the number). */
  label?: string;
}

interface Ctx {
  tone: Tone;
  ink: string;
  paper: string;
  id: string;
  i: number;
}

interface ThemeDef {
  w: number;
  gap: number;
  tone: ToneName;
  defs?: (c: Ctx) => string;
  tile: (digit: string, x: number, c: Ctx) => string;
}

const H = 100; // tile height in user units

const tilt = (i: number, amt: number) => [-1, 0.7, -0.4, 1, -0.75, 0.5, -0.9][i % 7]! * amt;

/** Rounded "sticker" digit: ink outline + fill + gloss dot. */
function inkDigit(d: string, cx: number, cy: number, h: number, fill: string, c: Ctx, outline = 13, inner = 7): string {
  return strokeDigit(d, cx, cy, h, [[c.ink, outline], [fill, inner]], c.paper);
}

function notched(x0: number, y0: number, x1: number, y1: number, k: number): string {
  const p = [
    [x0 + k, y0], [x1 - k, y0], [x1 - k, y0 + k], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1 - k],
    [x1 - k, y1], [x0 + k, y1], [x0 + k, y1 - k], [x0, y1 - k], [x0, y0 + k], [x0 + k, y0 + k],
  ];
  return 'M' + p.map(([a, b]) => `${n(a!)} ${n(b!)}`).join('L') + 'Z';
}

function pixelRects(rows: string[], ox: number, oy: number, u: number, grow: number, fill: string, extra = ''): string {
  let r = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '1') continue;
      r += `<rect x="${n(ox + x * u - grow)}" y="${n(oy + y * u - grow)}" width="${n(u + grow * 2)}" height="${n(u + grow * 2)}"/>`;
    }
  });
  return `<g fill="${fill}"${extra}>${r}</g>`;
}

const PIXEL_HEART = ['01010', '11111', '11111', '01110', '00100'];

const themes: Record<CounterTheme, ThemeDef> = {
  // rounded mochi tile with cat ears, blush and a glossy cheek
  mochi: {
    w: 78,
    gap: 4,
    tone: 'sakura',
    tile(d, x, c) {
      const cx = x + 39;
      const ears = `<path d="M${n(x + 9)} 40L${n(x + 13)} 6L${n(x + 37)} 22Z"/><path d="M${n(x + 69)} 40L${n(x + 65)} 6L${n(x + 41)} 22Z"/>`;
      const body = `<rect x="${n(x + 4)}" y="16" width="70" height="77" rx="30"/>`;
      return (
        `<g transform="rotate(${n(tilt(c.i, 2.5))} ${n(cx)} 58)" stroke-linejoin="round">` +
        `<g fill="${c.ink}" stroke="${c.ink}" stroke-width="5" transform="translate(0 4)">${ears}${body}</g>` +
        `<g fill="${c.tone.soft}" stroke="${c.ink}" stroke-width="5">${ears}${body}</g>` +
        `<path d="M${n(x + 15)} 27L${n(x + 16.5)} 13L${n(x + 28)} 21Z M${n(x + 63)} 27L${n(x + 61.5)} 13L${n(x + 50)} 21Z" fill="${c.tone.base}" stroke="${c.tone.base}" stroke-width="3"/>` +
        `<ellipse cx="${n(x + 17)}" cy="31" rx="6" ry="3.4" transform="rotate(-30 ${n(x + 17)} 31)" fill="${c.paper}"/>` +
        `<circle cx="${n(x + 26)}" cy="26" r="2" fill="${c.paper}"/>` +
        `<ellipse cx="${n(x + 14)}" cy="74" rx="6" ry="3.6" fill="${c.tone.base}" opacity=".75"/>` +
        `<ellipse cx="${n(x + 64)}" cy="74" rx="6" ry="3.6" fill="${c.tone.base}" opacity=".75"/>` +
        inkDigit(d, cx, 57, 50, c.tone.deep, c) +
        '</g>'
      );
    },
  },

  // chunky 5×7 pixel digits with pixel shading on a notched tile
  pixel: {
    w: 72,
    gap: 4,
    tone: 'lavender',
    tile(d, x, c) {
      const rows = pixelDigits[d] ?? pixelDigits['0']!;
      const u = 8;
      const ox = x + 16;
      const oy = 24;
      let top = '';
      let bottom = '';
      rows.forEach((row, y) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== '1') continue;
          if (y === 0 || rows[y - 1]![i] !== '1') top += `<rect x="${n(ox + i * u)}" y="${n(oy + y * u)}" width="${u}" height="2.5"/>`;
          if (y === rows.length - 1 || rows[y + 1]![i] !== '1') bottom += `<rect x="${n(ox + i * u)}" y="${n(oy + y * u + u - 2.5)}" width="${u}" height="2.5"/>`;
        }
      });
      return (
        `<g shape-rendering="crispEdges">` +
        `<path d="${notched(x, 4, x + 72, 96, 8)}" fill="${c.ink}"/>` +
        `<path d="${notched(x, 0, x + 72, 92, 8)}" fill="${c.ink}"/>` +
        `<path d="${notched(x + 4, 4, x + 68, 88, 6)}" fill="${c.tone.soft}"/>` +
        `<rect x="${n(x + 8)}" y="8" width="8" height="4" fill="${c.paper}"/><rect x="${n(x + 8)}" y="12" width="4" height="8" fill="${c.paper}"/>` +
        pixelRects(PIXEL_HEART, x + 51, 9, 2.4, 0, c.tone.base) +
        pixelRects(rows, ox, oy, u, 2.5, c.ink) +
        pixelRects(rows, ox, oy, u, 0, c.tone.base) +
        `<g fill="${c.paper}" opacity=".85">${top}</g>` +
        `<g fill="${c.tone.deep}">${bottom}</g>` +
        '</g>'
      );
    },
  },

  // puffy heart with a white digit
  heart: {
    w: 92,
    gap: 0,
    tone: 'sakura',
    tile(d, x, c) {
      const cx = x + 46;
      const hp = heartPath(cx, 54, 42);
      return (
        `<g transform="rotate(${n(tilt(c.i, 5))} ${n(cx)} 54)" stroke-linejoin="round">` +
        `<path d="${hp}" fill="${c.ink}" stroke="${c.ink}" stroke-width="5" transform="translate(0 4)"/>` +
        `<path d="${hp}" fill="${c.tone.base}" stroke="${c.ink}" stroke-width="5"/>` +
        `<path d="M${n(cx - 30)} 42C${n(cx - 32)} 31 ${n(cx - 25)} 24 ${n(cx - 16)} 24" fill="none" stroke="${c.paper}" stroke-width="5" stroke-linecap="round" opacity=".9"/>` +
        `<circle cx="${n(cx - 31)}" cy="50" r="2.5" fill="${c.paper}" opacity=".9"/>` +
        inkDigit(d, cx, 50, 42, c.paper, c, 14, 7.5) +
        '</g>'
      );
    },
  },

  // chubby rounded star
  star: {
    w: 96,
    gap: -2,
    tone: 'lemon',
    tile(d, x, c) {
      const cx = x + 48;
      const sp = starPath(cx, 55, 42, 0.56);
      const rot = `rotate(${n(tilt(c.i, 9))} ${n(cx)} 55)`;
      return (
        `<g stroke-linejoin="round">` +
        `<path d="${sp}" transform="translate(0 4) ${rot}" fill="${c.ink}" stroke="${c.ink}" stroke-width="16"/>` +
        `<g transform="${rot}"><path d="${sp}" fill="${c.ink}" stroke="${c.ink}" stroke-width="16"/>` +
        `<path d="${sp}" fill="${c.tone.base}" stroke="${c.tone.base}" stroke-width="6"/>` +
        `<path d="M${n(cx - 6)} 14L${n(cx - 13)} 33" stroke="${c.paper}" stroke-width="4.5" stroke-linecap="round" opacity=".9"/></g>` +
        inkDigit(d, cx, 57, 36, c.paper, c, 15, 8) +
        '</g>'
      );
    },
  },

  // striped candy with twisted wrapper ends
  candy: {
    w: 72,
    gap: 2,
    tone: 'sakura',
    defs: (c) =>
      `<pattern id="${c.id}-stripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">` +
      `<rect width="14" height="14" fill="${c.paper}"/><rect width="7" height="14" fill="${c.tone.base}"/></pattern>`,
    tile(d, x, c) {
      const cx = x + 36;
      const wrap =
        `<path d="M${n(cx)} 21L${n(cx - 17)} 4Q${n(cx)} 10 ${n(cx + 17)} 4Z"/>` +
        `<path d="M${n(cx)} 75L${n(cx - 17)} 92Q${n(cx)} 86 ${n(cx + 17)} 92Z"/>`;
      const body = `<rect x="${n(x + 7)}" y="16" width="58" height="64" rx="27"/>`;
      return (
        `<g transform="rotate(${n(tilt(c.i, 3))} ${n(cx)} 50)" stroke-linejoin="round">` +
        `<g fill="${c.ink}" stroke="${c.ink}" stroke-width="5" transform="translate(0 4)">${wrap}${body}</g>` +
        `<g fill="${c.tone.soft}" stroke="${c.ink}" stroke-width="4.5">${wrap}</g>` +
        `<path d="M${n(cx - 6)} 12L${n(cx - 9)} 7M${n(cx + 6)} 12L${n(cx + 9)} 7M${n(cx - 6)} 84L${n(cx - 9)} 89M${n(cx + 6)} 84L${n(cx + 9)} 89" stroke="${c.tone.base}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<rect x="${n(x + 7)}" y="16" width="58" height="64" rx="27" fill="url(#${c.id}-stripe)" stroke="${c.ink}" stroke-width="5"/>` +
        `<path d="M${n(x + 16)} 34V46" stroke="${c.paper}" stroke-width="5" stroke-linecap="round"/>` +
        inkDigit(d, cx, 48, 40, c.paper, c, 15, 8) +
        '</g>'
      );
    },
  },

  // bubbly outlined digits floating on transparent, with soap bubbles
  bubble: {
    w: 60,
    gap: -4,
    tone: 'sora',
    tile(d, x, c) {
      const cx = x + 30;
      const r = rng(hash(d) + c.i * 7919);
      const bub = (bx: number, by: number, br: number) =>
        `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(br)}" fill="${c.paper}" stroke="${c.tone.base}" stroke-width="2"/>` +
        `<circle cx="${n(bx - br * 0.35)}" cy="${n(by - br * 0.35)}" r="${n(br * 0.28)}" fill="${c.tone.base}" opacity=".6"/>`;
      const up = c.i % 2 === 0;
      return (
        strokeDigit(d, cx, 54, 72, [[c.ink, 22]]).replace('<g ', '<g opacity=".22" ') +
        strokeDigit(d, cx, 50, 72, [[c.paper, 24], [c.ink, 14], [c.tone.base, 7.5]], c.paper) +
        (up ? bub(x + 50 + r() * 4, 12 + r() * 4, 4 + r() * 2) : bub(x + 8 + r() * 4, 90 - r() * 4, 3.5 + r() * 2)) +
        (r() > 0.5 ? bub(x + (up ? 6 : 54), up ? 86 : 10, 2.4) : '')
      );
    },
  },

  // glossy jelly tiles cycling through every tone
  rainbow: {
    w: 74,
    gap: 4,
    tone: 'sakura',
    tile(d, x, c) {
      const cx = x + 37;
      return (
        `<g transform="rotate(${n(tilt(c.i, 2))} ${n(cx)} 50)">` +
        `<rect x="${n(x + 4)}" y="10" width="66" height="84" rx="24" fill="${c.ink}"/>` +
        `<rect x="${n(x + 4)}" y="6" width="66" height="84" rx="24" fill="${c.tone.base}" stroke="${c.ink}" stroke-width="5"/>` +
        `<rect x="${n(x + 12)}" y="12" width="50" height="16" rx="8" fill="${c.paper}" opacity=".35"/>` +
        `<ellipse cx="${n(x + 18)}" cy="20" rx="5" ry="3" fill="${c.paper}"/>` +
        `<circle cx="${n(x + 61)}" cy="78" r="2.5" fill="${c.paper}" opacity=".8"/>` +
        inkDigit(d, cx, 51, 52, c.paper, c, 14, 7.5) +
        '</g>'
      );
    },
  },

  // a cat face per digit: the digit is the nose-mouth area's big friend
  neko: {
    w: 86,
    gap: 0,
    tone: 'peach',
    tile(d, x, c) {
      const cx = x + 43;
      const head =
        `<path d="M${n(x + 8)} 52L${n(x + 10)} 8L${n(x + 36)} 26Z"/><path d="M${n(x + 78)} 52L${n(x + 76)} 8L${n(x + 50)} 26Z"/>` +
        `<ellipse cx="${n(cx)}" cy="56" rx="39" ry="36"/>`;
      return (
        `<g transform="rotate(${n(tilt(c.i, 4))} ${n(cx)} 56)" stroke-linejoin="round">` +
        `<g fill="${c.ink}" stroke="${c.ink}" stroke-width="5" transform="translate(0 4)">${head}</g>` +
        `<g fill="${c.tone.base}" stroke="${c.ink}" stroke-width="5">${head}</g>` +
        `<path d="M${n(x + 15)} 32L${n(x + 16)} 16L${n(x + 28)} 25Z M${n(x + 71)} 32L${n(x + 70)} 16L${n(x + 58)} 25Z" fill="${c.tone.soft}" stroke="${c.tone.soft}" stroke-width="3"/>` +
        `<ellipse cx="${n(cx)}" cy="66" rx="25" ry="22" fill="${c.paper}" opacity=".9"/>` +
        `<path d="M${n(x + 4)} 62H${n(x + 14)}M${n(x + 5)} 70L${n(x + 14)} 67M${n(x + 82)} 62H${n(x + 72)}M${n(x + 81)} 70L${n(x + 72)} 67" stroke="${c.ink}" stroke-width="2.5" stroke-linecap="round"/>` +
        `<ellipse cx="${n(x + 20)}" cy="40" rx="5" ry="3" transform="rotate(-30 ${n(x + 20)} 40)" fill="${c.paper}"/>` +
        inkDigit(d, cx, 60, 46, c.tone.deep, c, 13, 7) +
        '</g>'
      );
    },
  },
};

const RAINBOW: ToneName[] = ['sakura', 'peach', 'lemon', 'mint', 'sora', 'lavender'];

/** Normalises a value to its digit string (non-digits dropped, zero-padded). */
export function counterDigits(value: number | string | bigint, pad = 0): string {
  let s = typeof value === 'number' ? (Number.isFinite(value) && value > 0 ? Math.floor(value).toString() : '0') : String(value);
  if (/e/i.test(s)) s = '0';
  s = s.replace(/\D/g, '').replace(/^0+(?=\d)/, '') || '0';
  const p = Math.min(Math.max(0, Math.floor(pad) || 0), 32);
  return s.padStart(p, '0').slice(-Math.max(p, 32));
}

/** Renders a Moe-Counter style SVG string for `value`. Deterministic, DOM-free. */
export function renderCounter(value: number | string | bigint, opts: CounterOptions = {}): string {
  const themeName = (counterThemes as readonly string[]).includes(opts.theme ?? '') ? (opts.theme as CounterTheme) : 'mochi';
  const def = themes[themeName];
  const digits = counterDigits(value, opts.pad);
  const ink = esc(opts.ink ?? INK);
  const paper = esc(opts.paper ?? '#fff');
  const id = opts.idPrefix ?? `moec${hash(themeName + digits + JSON.stringify(opts.tone ?? '')).toString(36)}`;
  const margin = 6;
  const count = digits.length;
  const width = margin * 2 + count * def.w + (count - 1) * def.gap;
  const height = H + margin * 2;
  const baseTone = safeTone(resolveTone(opts.tone, def.tone));
  const cycle = opts.tones?.length ? opts.tones.map((t) => safeTone(resolveTone(t))) : RAINBOW.map((t) => tones[t]);

  let defs = '';
  let body = '';
  for (let i = 0; i < count; i++) {
    const tone = themeName === 'rainbow' && !opts.tone ? cycle[i % cycle.length]! : baseTone;
    const c: Ctx = { tone, ink, paper, id, i };
    if (i === 0 && def.defs) defs = def.defs(c);
    body += def.tile(digits[i]!, margin + i * (def.w + def.gap), c);
  }
  const size = opts.size ?? 64;
  const scale = size / height;
  const label = opts.label ?? digits.replace(/^0+(?=\d)/, '');
  const svg = svgDoc(
    width,
    height,
    `<title>${esc(label)}</title>${defs ? `<defs>${defs}</defs>` : ''}${body}`,
    `role="img" aria-label="${esc(label)}" class="moe-counter__svg" data-theme="${themeName}"`,
  );
  // scale the outer size while keeping the unit viewBox
  return svg.replace(/width="[^"]*" height="[^"]*"/, `width="${n(width * scale)}" height="${n(size)}"`);
}
