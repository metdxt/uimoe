/** Shared bits for uimoe custom elements (light DOM, SSR-safe). */
import { tones, type Tone } from '../svg/palette';
import { uid } from '../svg/util';

/** `HTMLElement` when it exists, an empty class on the server, so importing never throws. */
const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;

type PropType = 'string' | 'number' | 'boolean';

/**
 * Light-DOM element base: re-renders (batched in a microtask) whenever an
 * observed attribute changes while connected.
 */
export abstract class MoeElement extends Base {
  #queued = false;
  /** Unique id prefix for this instance's <defs>. */
  protected readonly uid = uid('moe-');

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue !== newValue && this.isConnected) this.schedule();
  }

  protected schedule(): void {
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      if (this.isConnected) this.render();
    });
  }

  protected abstract render(): void;

  protected str(name: string, fallback = ''): string {
    return this.getAttribute(name) ?? fallback;
  }

  protected num(name: string, fallback: number): number {
    const v = this.getAttribute(name);
    if (v === null || v.trim() === '') return fallback;
    const x = Number(v);
    return Number.isFinite(x) ? x : fallback;
  }

  /** Boolean attribute; `="false"` counts as off for convenience. */
  protected flag(name: string): boolean {
    const v = this.getAttribute(name);
    return v !== null && v !== 'false';
  }
}

/** Defines reflected properties (camelCase prop ⇄ kebab-case attribute). */
export function reflect(cls: { prototype: object }, props: Record<string, PropType>): void {
  for (const [prop, type] of Object.entries(props)) {
    const attr = prop.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    Object.defineProperty(cls.prototype, prop, {
      configurable: true,
      enumerable: true,
      get(this: Element) {
        const v = this.getAttribute(attr);
        if (type === 'boolean') return v !== null && v !== 'false';
        if (type === 'number') return v === null || v === '' ? null : Number(v);
        return v;
      },
      set(this: Element, v: unknown) {
        if (type === 'boolean') this.toggleAttribute(attr, !!v);
        else if (v === null || v === undefined) this.removeAttribute(attr);
        else this.setAttribute(attr, String(v));
      },
    });
  }
}

const SEMANTIC: Record<string, string> = { success: 'mint', warning: 'lemon', info: 'sora' };

/**
 * Tone for inline SVG in the DOM: CSS variables so themes (yoru!) and
 * `.moe-tone-*` classes apply. No tone ⇒ the current --moe-primary trio.
 */
export function cssTone(tone?: string | null): Tone {
  const t = tone ? (SEMANTIC[tone] ?? tone) : '';
  if (!t) return { base: 'var(--moe-primary)', deep: 'var(--moe-primary-strong)', soft: 'var(--moe-primary-soft)' };
  if (t in tones) return { base: `var(--moe-${t})`, deep: `var(--moe-${t}-deep)`, soft: `var(--moe-${t}-soft)` };
  if (t === 'danger')
    return {
      base: 'var(--moe-danger)',
      deep: 'color-mix(in srgb, var(--moe-danger) 80%, var(--moe-outline))',
      soft: 'color-mix(in srgb, var(--moe-danger) 22%, var(--moe-surface))',
    };
  return { base: t, deep: t, soft: t }; // raw CSS colour
}

export const INK = 'var(--moe-outline)';
export const PAPER = '#fff';

export function prefersReducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
