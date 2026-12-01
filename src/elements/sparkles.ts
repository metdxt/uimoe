import { hash, rng, sparklePath, heartPath, starPath } from '../svg/util';
import { MoeElement, reflect, cssTone } from './base';

const SHAPES: Record<string, string> = {
  sparkle: sparklePath(0, 0, 11),
  heart: heartPath(0, 0, 10),
  star: starPath(0, 0, 11, 0.5),
};

/**
 * `<moe-sparkles count="6" tone="lemon" shape="sparkle|heart|star|mix">…children…</moe-sparkles>`
 * Wraps its children and sprinkles twinkling decorations around them.
 * The decoration layer is aria-hidden; children are left untouched.
 */
export class MoeSparkles extends MoeElement {
  static observedAttributes = ['count', 'tone', 'shape', 'seed'];
  declare count: number | null;
  declare tone: string | null;
  declare shape: string | null;
  declare seed: number | null;

  disconnectedCallback(): void {
    this.querySelector(':scope > .moe-sparkles__layer')?.remove();
  }

  protected render(): void {
    this.querySelector(':scope > .moe-sparkles__layer')?.remove();
    const count = Math.max(0, Math.min(24, Math.round(this.num('count', 6))));
    const shape = this.str('shape', 'sparkle');
    const r = rng(this.num('seed', hash(this.textContent ?? '') + count));
    const tone = this.getAttribute('tone');
    const colors = tone ? [cssTone(tone).base, '#fff', cssTone(tone).deep] : ['var(--moe-primary)', 'var(--moe-lemon)', '#fff', 'var(--moe-sora)'];
    const kinds = shape === 'mix' ? ['sparkle', 'heart', 'star'] : [SHAPES[shape] ? shape : 'sparkle'];

    const layer = document.createElement('span');
    layer.className = 'moe-sparkles__layer';
    layer.setAttribute('aria-hidden', 'true');
    let html = '';
    for (let i = 0; i < count; i++) {
      // walk around the perimeter so sparkles hug the edges
      const t = (i + r() * 0.6) / count;
      const side = Math.floor(t * 4);
      const u = (t * 4) % 1;
      const out = -6 + r() * 14; // % outside (negative = inside)
      const [x, y] =
        side === 0 ? [u * 100, -out] : side === 1 ? [100 + out, u * 100] : side === 2 ? [100 - u * 100, 100 + out] : [-out, 100 - u * 100];
      const size = 13 + r() * 13;
      const d = SHAPES[kinds[i % kinds.length]!]!;
      html +=
        `<svg class="moe-sparkles__s" viewBox="-14 -14 28 28" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--s:${size.toFixed(0)}px;--d:${(r() * 2.4).toFixed(2)}s;--t:${(1.6 + r() * 1.6).toFixed(2)}s">` +
        `<path d="${d}" fill="${colors[i % colors.length]}" stroke="var(--moe-outline)" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    }
    layer.innerHTML = html;
    this.appendChild(layer);
  }
}
reflect(MoeSparkles, { count: 'number', tone: 'string', shape: 'string', seed: 'number' });
