/**
 * JS mirror of the CSS palette. SVG renderers must work as standalone
 * files (e.g. served as a README badge), so they cannot rely on CSS
 * variables. Inside the DOM you may still pass `var(--moe-primary)` etc.
 * as a colour — inline SVG resolves it.
 */
export interface Tone {
  base: string;
  deep: string;
  soft: string;
}

export const tones = {
  sakura: { base: '#ff8fbf', deep: '#ff4f9a', soft: '#ffe1ef' },
  mint: { base: '#5fd8b4', deep: '#1fb48a', soft: '#d8f8ee' },
  sora: { base: '#6ec3ff', deep: '#2f9bf0', soft: '#ddf1ff' },
  lemon: { base: '#ffd84d', deep: '#f0b400', soft: '#fff6cf' },
  lavender: { base: '#b99bff', deep: '#8a63f5', soft: '#efe7ff' },
  peach: { base: '#ffaa80', deep: '#ff7a45', soft: '#ffeadf' },
} as const satisfies Record<string, Tone>;

export type ToneName = keyof typeof tones;
export const toneNames = Object.keys(tones) as ToneName[];

export const ink = '#5b3a5e';
export const cream = '#fffaf5';

/** Accepts a tone name or a raw CSS colour; returns a Tone. */
export function resolveTone(input: string | Tone | undefined, fallback: ToneName = 'sakura'): Tone {
  if (!input) return tones[fallback];
  if (typeof input === 'object') return input;
  if (input in tones) return tones[input as ToneName];
  return { base: input, deep: input, soft: input };
}
