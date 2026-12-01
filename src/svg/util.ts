/** Small, DOM-free helpers shared by every SVG renderer. */

export function esc(s: unknown): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Number formatting that keeps SVG output short and deterministic. */
export function n(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '');
}

/** Tiny deterministic PRNG (mulberry32) so renders are reproducible from a seed. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash a string into a 32-bit seed. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Unique-ish id prefix so multiple inline SVGs don't clash on <defs> ids. */
let counter = 0;
export function uid(prefix = 'moe'): string {
  counter = (counter + 1) % 1e6;
  return `${prefix}${counter.toString(36)}`;
}

/** Path for a rounded 4-point sparkle centred on (cx, cy) with radius r. */
export function sparklePath(cx: number, cy: number, r: number): string {
  const k = r * 0.18;
  return (
    `M${n(cx)} ${n(cy - r)}` +
    `C${n(cx + k)} ${n(cy - k)} ${n(cx + k)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}` +
    `C${n(cx + k)} ${n(cy + k)} ${n(cx + k)} ${n(cy + k)} ${n(cx)} ${n(cy + r)}` +
    `C${n(cx - k)} ${n(cy + k)} ${n(cx - k)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}` +
    `C${n(cx - k)} ${n(cy - k)} ${n(cx - k)} ${n(cy - k)} ${n(cx)} ${n(cy - r)}Z`
  );
}

/** Path for a heart whose bounding box is centred on (cx, cy), width ≈ 2r. */
export function heartPath(cx: number, cy: number, r: number): string {
  const top = cy - r * 0.55;
  return (
    `M${n(cx)} ${n(cy + r * 0.85)}` +
    `C${n(cx - r * 1.35)} ${n(cy)} ${n(cx - r * 0.95)} ${n(top - r * 0.75)} ${n(cx)} ${n(top)}` +
    `C${n(cx + r * 0.95)} ${n(top - r * 0.75)} ${n(cx + r * 1.35)} ${n(cy)} ${n(cx)} ${n(cy + r * 0.85)}Z`
  );
}

/** Path for a 5-point star with rounded feel (inner radius ratio 0.5). */
export function starPath(cx: number, cy: number, r: number, inner = 0.5): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += `${i === 0 ? 'M' : 'L'}${n(cx + Math.cos(a) * rad)} ${n(cy + Math.sin(a) * rad)}`;
  }
  return d + 'Z';
}

export function svgDoc(width: number, height: number, body: string, attrs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}"${attrs ? ' ' + attrs : ''}>${body}</svg>`;
}
