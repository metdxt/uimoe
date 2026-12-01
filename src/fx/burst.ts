/** Particle burst (hearts, stars, sparkles) from an element, pointer event or point. */
import { heartPath, sparklePath, starPath } from '../svg/util';

export type BurstShape = 'heart' | 'star' | 'sparkle' | 'circle';

export interface BurstOptions {
  shapes?: BurstShape[];
  /** Number of particles (default 14). */
  count?: number;
  /** Tone name: particles use var(--moe-<tone>). Default: a pastel mix around --moe-primary. */
  tone?: string;
  /** Explicit CSS colours (override tone). */
  colors?: string[];
  /** Travel distance in px (default 90). */
  spread?: number;
  /** Particle size in px (default 22). */
  size?: number;
  /** Animation length in ms (default 900). */
  duration?: number;
}

export type BurstTarget = Element | { clientX: number; clientY: number; target?: EventTarget | null } | { x: number; y: number };

const PATHS: Record<BurstShape, string> = {
  heart: heartPath(0, 0, 10),
  star: starPath(0, 0, 11, 0.5),
  sparkle: sparklePath(0, 0, 11),
  circle: 'M0 -7A7 7 0 1 1 0 7A7 7 0 1 1 0 -7Z',
};

function origin(t: BurstTarget): { x: number; y: number } {
  if (typeof Element !== 'undefined' && t instanceof Element) {
    const r = t.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  if ('clientX' in t) {
    // keyboard-triggered clicks report 0,0: fall back to the target's centre
    if (t.clientX === 0 && t.clientY === 0 && t.target && typeof Element !== 'undefined' && t.target instanceof Element) return origin(t.target);
    return { x: t.clientX, y: t.clientY };
  }
  const p = t as { x: number; y: number };
  return { x: p.x, y: p.y };
}

let layer: HTMLElement | null = null;

/** Fires a burst. Resolves when every particle has finished. No-op without a DOM. */
export function burst(target: BurstTarget, opts: BurstOptions = {}): Promise<void> {
  if (typeof document === 'undefined' || !document.body) return Promise.resolve();
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { x, y } = origin(target);
  const shapes = opts.shapes?.length ? opts.shapes : (['heart', 'star', 'sparkle'] as BurstShape[]);
  const count = Math.min(reduced ? 6 : (opts.count ?? 14), 80);
  const spread = (opts.spread ?? 90) * (reduced ? 0.4 : 1);
  const size = opts.size ?? 22;
  const duration = opts.duration ?? 900;
  const colors = opts.colors?.length
    ? opts.colors
    : opts.tone
      ? [`var(--moe-${opts.tone})`, `var(--moe-${opts.tone}-deep)`, '#fff']
      : ['var(--moe-primary)', 'var(--moe-lemon)', 'var(--moe-sora)', 'var(--moe-mint)', 'var(--moe-lavender)', '#fff'];

  if (!layer || !layer.isConnected) {
    layer = document.createElement('div');
    layer.className = 'moe-burst';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  const host = layer;
  const jobs: Promise<unknown>[] = [];
  for (let i = 0; i < count; i++) {
    const shape = shapes[i % shapes.length]!;
    const color = colors[i % colors.length]!;
    const el = document.createElement('span');
    el.className = 'moe-burst__p';
    const s = size * (0.6 + Math.random() * 0.7);
    el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px`;
    el.innerHTML = `<svg viewBox="-14 -14 28 28" width="100%" height="100%"><path d="${PATHS[shape]}" fill="${color}" stroke="var(--moe-outline)" stroke-width="2" stroke-linejoin="round"/></svg>`;
    host.appendChild(el);
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const dist = spread * (0.55 + Math.random() * 0.6);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - spread * 0.25;
    const rot = reduced ? 0 : (Math.random() - 0.5) * 120;
    if (typeof el.animate !== 'function') {
      el.remove();
      continue;
    }
    const anim = el.animate(
      [
        { transform: 'translate(0,0) scale(0.2)', opacity: 1 },
        { transform: `translate(${dx * 0.8}px,${dy * 0.8}px) scale(1.1) rotate(${rot * 0.7}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px,${dy + spread * 0.35}px) scale(0.6) rotate(${rot}deg)`, opacity: 0 },
      ],
      { duration: duration * (0.8 + Math.random() * 0.4), easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' },
    );
    jobs.push(anim.finished.catch(() => undefined).then(() => el.remove()));
  }
  return Promise.all(jobs).then(() => {
    if (host.isConnected && !host.childElementCount) {
      host.remove();
      if (layer === host) layer = null;
    }
  });
}
