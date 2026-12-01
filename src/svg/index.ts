/**
 * uimoe/svg — DOM-free renderers that return SVG strings.
 * Safe in Node, Bun, Deno, workers and SSR.
 */
export { renderCounter, counterThemes, counterDigits } from './counter';
export type { CounterOptions, CounterTheme } from './counter';
export { renderLogo, logoSvg, logoDecos, DISPLAY_FONT } from './logo';
export type { LogoOptions, LogoDeco, LogoLayout } from './logo';
export { renderNeko, nekoArt, nekoColors, nekoMoods } from './neko';
export type { NekoOptions, NekoMood, NekoColors } from './neko';
export { renderStatus, statusInfo } from './status';
export type { StatusOptions, StatusInfo } from './status';
export { strokeDigits, pixelDigits, strokeDigit, advanceEm, textWidthEm, GLYPH_W, GLYPH_H } from './glyphs';
export type { StrokeGlyph, StrokeLayer } from './glyphs';
export { tones, toneNames, ink, cream, resolveTone } from './palette';
export type { Tone, ToneName } from './palette';
export { esc, n, rng, hash, uid, sparklePath, heartPath, starPath, svgDoc } from './util';
