import { logoSvg, type LogoDeco } from '../svg/logo';
import { advanceEm } from '../svg/glyphs';
import { MoeElement, reflect, cssTone, INK, PAPER } from './base';

const RAINBOW = ['sakura', 'peach', 'lemon', 'mint', 'sora', 'lavender'] as const;

/**
 * `<moe-logo text="uimoe" sub="ゆいもえ" tone="sakura" deco="sparkle|heart|star|none" bounce rainbow size="64">`
 * KawaiiLogos-style lettering. Falls back to its text content when `text` is
 * missing. Letter widths are estimated first, then measured once the display
 * font has loaded and the layout is refined.
 */
export class MoeLogo extends MoeElement {
  static observedAttributes = ['text', 'sub', 'tone', 'deco', 'bounce', 'rainbow', 'size', 'label'];
  declare text: string | null;
  declare sub: string | null;
  declare tone: string | null;
  declare deco: LogoDeco | null;
  declare bounce: boolean;
  declare rainbow: boolean;
  declare size: number | null;
  declare label: string | null;

  #fallback: string | null = null;
  #measure: { key: string; advances: number[]; subWidth?: number } | null = null;
  #pending = '';

  get #text(): string {
    if (this.#fallback === null) this.#fallback = (this.textContent ?? '').trim();
    return this.getAttribute('text') ?? this.#fallback;
  }

  protected render(): void {
    const text = this.#text;
    const sub = this.getAttribute('sub') ?? '';
    const fs = this.num('size', 64);
    const key = `${fs}|${text}|${sub}`;
    const m = this.#measure?.key === key ? this.#measure : null;
    const rainbow = this.flag('rainbow');
    const { svg, layout } = logoSvg(text, {
      sub,
      fontSize: fs,
      tone: cssTone(this.getAttribute('tone')),
      rainbow,
      tones: rainbow ? RAINBOW.map((t) => cssTone(t)) : undefined,
      deco: this.str('deco', 'sparkle'),
      bounce: this.flag('bounce'),
      ink: INK,
      paper: PAPER,
      idPrefix: this.uid,
      advances: m?.advances,
      subWidth: m?.subWidth,
      label: this.getAttribute('label') ?? undefined,
    });
    this.innerHTML = svg;
    if (m) this.#fitViewBox(layout.width, layout.height, fs);
    else this.#scheduleMeasure(key, fs, text);
  }

  /** After fonts load: measure real glyph advances and re-render once. */
  #scheduleMeasure(key: string, fs: number, text: string): void {
    if (this.#pending === key || typeof document === 'undefined' || !document.fonts) return;
    this.#pending = key;
    const fonts = document.fonts;
    Promise.all([fonts.load(`${fs}px "Mochiy Pop One"`, text || 'a').catch(() => []), fonts.ready])
      .then(() => {
        if (!this.isConnected || this.#pending !== key) return;
        this.#pending = '';
        const svg = this.querySelector('svg');
        if (!svg) return;
        const chars = Array.from(text);
        const advances = chars.map((c) => advanceEm(c) * fs);
        svg.querySelectorAll<SVGTextContentElement>('.moe-logo__letters text[data-moe-i]').forEach((t) => {
          const i = Number(t.dataset.moeI);
          const w = t.getComputedTextLength();
          if (w > 0 && i < advances.length) advances[i] = w;
        });
        const st = svg.querySelector<SVGTextContentElement>('.moe-logo__subtext');
        const subWidth = st ? st.getComputedTextLength() || undefined : undefined;
        this.#measure = { key, advances, subWidth };
        this.render();
      })
      .catch(() => {
        this.#pending = '';
      });
  }

  /** Safety net: widen the viewBox if real glyphs overhang the computed layout. */
  #fitViewBox(w: number, h: number, fs: number): void {
    const svg = this.querySelector('svg');
    const g = svg?.querySelector<SVGGraphicsElement>('.moe-logo__letters');
    if (!svg || !g || typeof g.getBBox !== 'function') return;
    let b: DOMRect;
    try {
      b = g.getBBox();
    } catch {
      return;
    }
    // getBBox() is the advance box (wider than the ink), so only the visible sticker rim is added
    const margin = fs * 0.2;
    const x0 = Math.min(0, b.x - margin);
    const x1 = Math.max(w, b.x + b.width + margin);
    if (x0 < 0 || x1 > w) {
      svg.setAttribute('viewBox', `${x0} 0 ${x1 - x0} ${h}`);
      svg.setAttribute('width', String(x1 - x0));
    }
  }
}
reflect(MoeLogo, { text: 'string', sub: 'string', tone: 'string', deco: 'string', bounce: 'boolean', rainbow: 'boolean', size: 'number', label: 'string' });
