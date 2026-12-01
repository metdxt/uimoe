/**
 * Kawaii HTTP status art for error pages: big bubbly code digits with the neko
 * sitting on top (mood picked from the code) and an EN title + JP message pill.
 */
import { ink as INK, resolveTone, type Tone, type ToneName } from './palette';
import { esc, hash, n, rng, sparklePath } from './util';
import { strokeDigit, textWidthEm, GLYPH_W, GLYPH_H } from './glyphs';
import { nekoArt, nekoColors, type NekoMood } from './neko';
import { DISPLAY_FONT } from './logo';
import { safeTone, styleBlock, FONT_WEIGHT } from './safe';

export interface StatusInfo {
  mood: NekoMood;
  title: string;
  jp: string;
}

const INFO: Record<number, StatusInfo> = {
  200: { mood: 'happy', title: 'Everything is okay!', jp: 'ぜんぶ順調だよ' },
  201: { mood: 'love', title: 'Made with love!', jp: 'できたよ！' },
  204: { mood: 'wink', title: "Nothing here, and that's okay", jp: 'なにもないよ' },
  301: { mood: 'wink', title: 'This page moved house', jp: 'おひっこししたよ' },
  302: { mood: 'wink', title: 'Be right back, over there!', jp: 'あっちにいるよ' },
  304: { mood: 'sleepy', title: 'Nothing changed~', jp: 'かわってないよ' },
  400: { mood: 'surprised', title: 'That request looks funny…', jp: 'リクエストがへんだよ' },
  401: { mood: 'smug', title: 'Who goes there? Please log in', jp: 'ログインしてね' },
  403: { mood: 'angry', title: 'No entry, nya!', jp: 'ここは入っちゃダメ' },
  404: { mood: 'cry', title: 'This page wandered off…', jp: 'ページが見つからないよ' },
  405: { mood: 'angry', title: "That's not allowed, nya", jp: 'そのやりかたはダメ' },
  408: { mood: 'sleepy', title: 'Waited too long… zzz', jp: 'まちくたびれた' },
  410: { mood: 'cry', title: 'Gone for good', jp: 'もういないよ' },
  418: { mood: 'love', title: "I'm a little teapot ♡", jp: 'わたしはティーポット' },
  429: { mood: 'surprised', title: 'Too fast! Take a breather', jp: 'ちょっと休憩しよ' },
  500: { mood: 'surprised', title: 'Something broke inside!', jp: 'サーバーがこわれちゃった' },
  502: { mood: 'cry', title: 'Bad gateway, bad!', jp: 'つながらないよ' },
  503: { mood: 'sleepy', title: 'Taking a little nap', jp: 'おやすみ中…' },
  504: { mood: 'sleepy', title: 'The server dozed off', jp: 'まってもこない…' },
};

const CLASS: Record<number, StatusInfo & { tone: ToneName }> = {
  1: { mood: 'happy', title: 'Hold on a moment…', jp: 'ちょっとまってね', tone: 'sora' },
  2: { mood: 'happy', title: 'All good!', jp: 'だいじょうぶ', tone: 'mint' },
  3: { mood: 'wink', title: 'Over this way!', jp: 'こっちだよ', tone: 'sora' },
  4: { mood: 'cry', title: 'Oops, something went wrong', jp: 'あれれ？', tone: 'sakura' },
  5: { mood: 'surprised', title: 'The server tripped over', jp: 'サーバーがころんだ', tone: 'lavender' },
};

/** Mood, English title and Japanese message for an HTTP status code. */
export function statusInfo(code: number | string): StatusInfo & { tone: ToneName } {
  const c = Math.floor(Number(code)) || 0;
  const cls = CLASS[Math.floor(c / 100)] ?? CLASS[4]!;
  const own = INFO[c];
  return own ? { ...own, tone: cls.tone } : cls;
}

export interface StatusOptions {
  /** Tone name, CSS colour or Tone (default depends on the status class). */
  tone?: string | Tone;
  /** Override the English title / Japanese message / neko mood. */
  title?: string;
  message?: string;
  mood?: NekoMood;
  /** Rendered width in px (default 480; height follows). */
  width?: number;
  /** Optional background fill (rounded card). Default transparent. */
  background?: string;
  ink?: string;
  /** Text colour (default ink). In the DOM pass `var(--moe-text)`. */
  text?: string;
  paper?: string;
  tear?: string;
  anger?: string;
  /** Font family for the texts (digits never need a font). */
  fontFamily?: string;
  /** Extra CSS embedded in the SVG (e.g. an @font-face data: URL for standalone files). */
  fontCss?: string;
  label?: string;
}

/** Renders a status illustration (SVG string). Deterministic, DOM-free. */
export function renderStatus(code: number | string, opts: StatusOptions = {}): string {
  const codeStr = String(code).replace(/\D/g, '').slice(0, 4) || '0';
  const info = statusInfo(codeStr);
  const tone = safeTone(resolveTone(opts.tone, info.tone));
  const ink = esc(opts.ink ?? INK);
  const paper = esc(opts.paper ?? '#fff');
  const textColor = esc(opts.text ?? ink);
  const font = opts.fontFamily ?? DISPLAY_FONT;
  const title = opts.title ?? info.title;
  const jp = opts.message ?? info.jp;
  const mood = opts.mood ?? info.mood;
  const r = rng(hash('status' + codeStr));

  const titleFs = 26;
  const jpFs = 15;
  const dh = 112; // digit glyph height
  const s = dh / GLYPH_H;
  const step = GLYPH_W * s + 8;
  const digitsW = step * codeStr.length;
  const W = Math.max(480, textWidthEm(title) * titleFs + 64, digitsW + 120);
  const cy = 180;
  const x0 = (W - digitsW) / 2 + step / 2;

  let digits = '';
  for (let i = 0; i < codeStr.length; i++) {
    const cx = x0 + i * step;
    const ch = codeStr[i]!;
    const dy = i % 2 ? 4 : -4;
    digits += strokeDigit(ch, cx, cy + dy + 6, dh, [[ink, 24]]).replace('<g ', '<g opacity=".18" ');
    digits += strokeDigit(ch, cx, cy + dy, dh, [[paper, 26], [ink, 15], [tone.base, 8]], paper);
  }

  // sparkles around the digits
  let deco = '';
  const spots: [number, number, number][] = [
    [x0 - step * 0.85, cy - 46, 13],
    [x0 - step * 0.7, cy + 28, 7],
    [x0 + step * (codeStr.length - 0.2), cy - 52, 9],
    [x0 + step * (codeStr.length - 0.35), cy + 40, 12],
  ];
  spots.forEach(([x, y, rr], i) => {
    const jx = (r() - 0.5) * 10;
    const d = sparklePath(x + jx, y, rr);
    deco += `<path d="${d}" fill="${i % 2 ? tone.base : paper}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  });

  // neko sitting on top of the digits
  const ns = 1.12;
  const nekoX = W / 2 - 60 * ns;
  const nekoY = cy - dh / 2 + 10 - 104 * ns;
  const neko = `<g class="moe-status__neko" transform="translate(${n(nekoX)} ${n(nekoY)}) scale(${ns})">${nekoArt(mood, nekoColors({ tone: resolveTone(opts.tone, info.tone), ink: opts.ink, paper: opts.paper, tear: opts.tear, anger: opts.anger }))}</g>`;

  const titleY = cy + dh / 2 + 46;
  const jpW = textWidthEm(jp) * jpFs + jpFs * 2.2;
  const jpY = titleY + 16;
  const H = jpY + jpFs * 1.9 + 14;
  const texts =
    `<text x="${n(W / 2)}" y="${n(titleY)}" font-family="${esc(font)}" font-size="${titleFs}" ${FONT_WEIGHT} text-anchor="middle" fill="${textColor}" class="moe-status__title">${esc(title)}</text>` +
    (jp
      ? `<g class="moe-status__msg"><rect x="${n(W / 2 - jpW / 2)}" y="${n(jpY)}" width="${n(jpW)}" height="${n(jpFs * 1.9)}" rx="${n(jpFs * 0.95)}" fill="${tone.soft}" stroke="${ink}" stroke-width="2.5"/>` +
        `<text x="${n(W / 2)}" y="${n(jpY + jpFs * 1.32)}" font-family="${esc(font)}" font-size="${jpFs}" ${FONT_WEIGHT} text-anchor="middle" fill="${textColor}">${esc(jp)}</text></g>`
      : '');

  const bg = opts.background ? `<rect x="1.5" y="1.5" width="${n(W - 3)}" height="${n(H - 3)}" rx="28" fill="${esc(opts.background)}" stroke="${ink}" stroke-width="3"/>` : '';
  const label = opts.label ?? `${codeStr} — ${title}`;
  const width = opts.width ?? W;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n((H * width) / W)}" viewBox="0 0 ${n(W)} ${n(H)}" role="img" aria-label="${esc(label)}" class="moe-status__svg" data-code="${codeStr}">` +
    `<title>${esc(label)}</title>${styleBlock(opts.fontCss)}${bg}${deco}<g class="moe-status__code">${digits}</g>${neko}${texts}</svg>`
  );
}
