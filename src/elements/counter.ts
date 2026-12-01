import { renderCounter, counterDigits, type CounterTheme } from '../svg/counter';
import type { Tone } from '../svg/palette';
import { MoeElement, reflect, cssTone, INK, PAPER, prefersReducedMotion } from './base';

/** Page-load guard so a storage-key counter only counts once even if re-attached. */
const counted = new Map<string, number>();
const RAINBOW = ['sakura', 'peach', 'lemon', 'mint', 'sora', 'lavender'] as const;

/** Tiles are pastel stickers in every theme (yoru's dark --moe-*-soft would look murky). */
function pastel(t: Tone): Tone {
  return { ...t, soft: `color-mix(in srgb, ${t.base} 24%, #fff)` };
}

function bump(key: string): number {
  const seen = counted.get(key);
  if (seen !== undefined) return seen;
  let v = 0;
  try {
    v = (parseInt(localStorage.getItem(key) ?? '0', 10) || 0) + 1;
    localStorage.setItem(key, String(v));
  } catch {
    v = 1; // storage blocked (private mode, sandboxed iframe…)
  }
  counted.set(key, v);
  return v;
}

/**
 * `<moe-counter value="1234" theme="mochi" pad="7" tone="sakura" size="48" animate storage-key="visits">`
 * A Moe-Counter style hit counter. `storage-key` turns it into a client-side
 * visit counter; `animate` rolls the digits up from 0 when scrolled into view
 * (attribute only — the `animate` property stays Element.prototype.animate).
 */
export class MoeCounter extends MoeElement {
  static observedAttributes = ['value', 'theme', 'pad', 'tone', 'size', 'animate', 'storage-key', 'label'];
  declare value: string | null;
  declare theme: CounterTheme | null;
  declare pad: number | null;
  declare tone: string | null;
  declare size: number | null;
  declare storageKey: string | null;
  declare label: string | null;

  #io: IntersectionObserver | null = null;
  #raf = 0;
  #shown: number | null = null; // value currently drawn during/after animation
  #played = false;

  /** The number this counter represents (after storage-key counting). */
  get count(): number {
    const key = this.getAttribute('storage-key');
    if (key) return bump(key);
    return Number(counterDigits(this.getAttribute('value') ?? '0')) || 0;
  }

  connectedCallback(): void {
    if (this.flag('animate') && !this.#played && !prefersReducedMotion()) {
      this.#shown = 0;
      this.#observe();
    }
    super.connectedCallback();
  }

  disconnectedCallback(): void {
    this.#io?.disconnect();
    this.#io = null;
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
    if (!this.#played) this.#shown = null;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.isConnected) return;
    if ((name === 'value' || name === 'storage-key') && this.flag('animate') && this.#played && !prefersReducedMotion()) {
      this.#tween(this.#shown ?? 0, this.count);
      return;
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  #observe(): void {
    if (typeof IntersectionObserver === 'undefined') {
      this.#shown = null;
      return;
    }
    this.#io?.disconnect();
    this.#io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        this.#io?.disconnect();
        this.#io = null;
        this.#played = true;
        this.#tween(0, this.count);
      }
    });
    this.#io.observe(this);
  }

  #tween(from: number, to: number): void {
    cancelAnimationFrame(this.#raf);
    const start = performance.now();
    const dur = Math.min(1400, 500 + String(to).length * 120);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      this.#shown = Math.round(from + (to - from) * e);
      this.render();
      this.#raf = t < 1 ? requestAnimationFrame(step) : 0;
    };
    this.#raf = requestAnimationFrame(step);
  }

  protected render(): void {
    const final = this.count;
    const theme = this.str('theme', 'mochi');
    const tone = this.getAttribute('tone');
    const rainbow = theme === 'rainbow' && !tone;
    this.innerHTML = renderCounter(this.#shown ?? final, {
      theme,
      // keep the width stable while rolling up
      pad: this.#shown === null ? this.num('pad', 0) : Math.max(this.num('pad', 0), String(final).length),
      size: this.num('size', 48),
      tone: rainbow ? undefined : pastel(cssTone(tone)),
      tones: rainbow ? RAINBOW.map((t) => pastel(cssTone(t))) : undefined,
      ink: INK,
      paper: PAPER,
      idPrefix: this.uid,
      label: this.getAttribute('label') ?? String(final),
    });
  }
}
reflect(MoeCounter, { value: 'string', theme: 'string', pad: 'number', tone: 'string', size: 'number', storageKey: 'string', label: 'string' });
