/**
 * Built-in, font-independent glyph sets for digits, plus font metrics used
 * to estimate the width of display text without a DOM.
 */
import { n } from './util';

/**
 * Stroke digits: centre-line paths in a 36 × 56 box. Render them with
 * round caps/joins and a thick stroke (≈ 8–14 units) for a chubby, bubbly look.
 * `hi` is a point on the stroke (upper-left) where a gloss dot looks natural.
 */
export interface StrokeGlyph {
  d: string;
  hi: [number, number];
}

export const GLYPH_W = 36;
export const GLYPH_H = 56;

export const strokeDigits: Record<string, StrokeGlyph> = {
  '0': { d: 'M18 6C27 6 30 15 30 28C30 41 27 50 18 50C9 50 6 41 6 28C6 15 9 6 18 6Z', hi: [8.4, 17] },
  '1': { d: 'M11 14L20 6V50', hi: [20, 14] },
  '2': { d: 'M7 16C7 9.5 12 6 18 6C25 6 30 10 30 17C30 26 21 33 7 50H30', hi: [9, 11] },
  '3': { d: 'M7 11C10 7.5 14 6 18 6C25 6 29 10 29 16C29 22.5 24 27 16 27C25 27 30 32 30 39C30 46 25 50 18 50C13 50 9 48 6 45', hi: [11, 7.6] },
  '4': { d: 'M24 50V6L6 36H31', hi: [24, 13] },
  '5': { d: 'M29 6H11L8.5 25C11 23 14 22 18 22C25 22 30 27.5 30 36C30 45 25 50 17.5 50C12 50 8.5 48 6 45', hi: [16, 6] },
  '6': { d: 'M27 8C24.5 6.5 22 6 19.5 6C10 6 6 16 6 30C6 43 10 50 18 50C25 50 30 45 30 37C30 29 25 24 18 24C12 24 7.5 28 6 33', hi: [8.6, 17] },
  '7': { d: 'M6 6H30C22 18 17.5 32 15.5 50', hi: [12, 6] },
  '8': { d: 'M18 27C11 27 7.5 23 7.5 16.5C7.5 10 12 6 18 6C24 6 28.5 10 28.5 16.5C28.5 23 25 27 18 27C10.5 27 6 32 6 38.5C6 45 11 50 18 50C25 50 30 45 30 38.5C30 32 25.5 27 18 27Z', hi: [9.5, 11] },
  '9': { d: 'M9 48C11.5 49.5 14 50 16.5 50C26 50 30 40 30 26C30 13 26 6 18 6C11 6 6 11 6 19C6 27 11 32 18 32C24 32 28.5 28 30 23', hi: [8.5, 12] },
};

/** 5 × 7 pixel digits ('1' = filled). */
export const pixelDigits: Record<string, string[]> = {
  '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  '1': ['00100', '01100', '10100', '00100', '00100', '00100', '11111'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
};

/** One stroke layer: colour and stroke width in glyph units (box 36 × 56). */
export type StrokeLayer = [color: string, width: number];

/**
 * Draws a stroke digit centred on (cx, cy) with glyph height `h`, painting the
 * layers in order (widest first ⇒ outline effect). Optional gloss dot.
 */
export function strokeDigit(
  ch: string,
  cx: number,
  cy: number,
  h: number,
  layers: StrokeLayer[],
  gloss?: string,
): string {
  const g = strokeDigits[ch] ?? strokeDigits['0']!;
  const s = h / GLYPH_H;
  const tx = cx - (GLYPH_W / 2) * s;
  const ty = cy - (GLYPH_H / 2) * s;
  let out = `<g transform="translate(${n(tx)} ${n(ty)}) scale(${n(s)})" fill="none" stroke-linecap="round" stroke-linejoin="round">`;
  for (const [color, w] of layers) out += `<path d="${g.d}" stroke="${color}" stroke-width="${n(w)}"/>`;
  if (gloss) {
    const inner = layers.length ? layers[layers.length - 1]![1] : 8;
    out += `<circle cx="${n(g.hi[0])}" cy="${n(g.hi[1])}" r="${n(Math.max(1.1, inner * 0.2))}" fill="${gloss}"/>`;
  }
  return out + '</g>';
}

/**
 * Mochiy Pop One advance widths for ASCII 32‥126, in 1/100 em
 * (measured once in Chromium). Used for width estimation in pure renderers.
 */
const ASCII_ADV = [
  23, 39, 50, 98, 71, 94, 85, 32, 45, 43, 48, 93, 27, 47, 29, 39, // ' ' … '/'
  76, 67, 74, 76, 75, 77, 71, 75, 75, 77, // 0-9
  29, 29, 61, 90, 59, 93, 103, // : ; < = > ? @
  87, 83, 89, 79, 84, 84, 92, 88, 29, 73, 85, 83, 98, 91, 92, 82, 91, 86, 79, 89, 82, 89, 98, 94, 93, 86, // A-Z
  42, 39, 42, 62, 67, 60, // [ \ ] ^ _ `
  73, 68, 66, 66, 69, 56, 62, 66, 26, 58, 63, 46, 91, 67, 69, 71, 69, 50, 66, 59, 69, 71, 91, 76, 73, 72, // a-z
  36, 34, 35, 94, // { | } ~
];

/** Estimated advance (in em) of one character in the display font. */
export function advanceEm(ch: string): number {
  const c = ch.codePointAt(0) ?? 32;
  if (c >= 32 && c <= 126) return ASCII_ADV[c - 32]! / 100;
  // CJK, kana, full-width forms, emoji: one em
  if (c >= 0x2e80) return 1;
  // Latin-1 / extended Latin / Greek / Cyrillic: approximate a capital-ish width
  if (c >= 0xc0 && c < 0x2000) return 0.78;
  // symbols (♡ ✦ ☆ …)
  return 0.9;
}

/** Estimated width (in em) of a string in the display font. */
export function textWidthEm(s: string): number {
  let w = 0;
  for (const ch of s) w += advanceEm(ch);
  return w;
}
