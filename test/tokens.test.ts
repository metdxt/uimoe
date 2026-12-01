import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Token regression tests.
 *
 * These guard the dark theme against a class of bug we hit for real: a tone
 * class hard-coding a light "-soft" tint, which left light body text sitting on
 * a light background once `data-moe-theme="yoru"` flipped the text colour.
 */
const root = resolve(import.meta.dirname, '..');
const tokens = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8');
const themes = readFileSync(resolve(root, 'src/styles/themes.css'), 'utf8');

/** Declarations of a top-level rule whose selector contains `needle`. */
function ruleBlock(css: string, needle: string): string {
  const start = css.indexOf(needle);
  expect(start, `rule containing ${needle} not found`).toBeGreaterThan(-1);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  return css.slice(open + 1, close);
}

function decl(block: string, prop: string): string | undefined {
  return block.match(new RegExp(`${prop}\\s*:\\s*([^;]+);`))?.[1].trim();
}

function luminance(hex: string): number {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  expect(m, `not a hex colour: ${hex}`).toBeTruthy();
  let h = m![1];
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const toneNames = ['sakura', 'mint', 'sora', 'lemon', 'lavender', 'peach'];

describe('tone classes', () => {
  it('reference tokens instead of hard-coding fills', () => {
    for (const tone of toneNames) {
      const block = ruleBlock(themes, `.moe-tone-${tone} {`);
      for (const prop of ['--moe-primary', '--moe-primary-strong', '--moe-primary-soft']) {
        expect(decl(block, prop), `.moe-tone-${tone} ${prop}`).toMatch(/^var\(--moe-/);
      }
    }
  });

  it('also cover the semantic tones', () => {
    const semantic = { success: '--moe-success', warning: '--moe-warning', danger: '--moe-danger', info: '--moe-info' };
    for (const [tone, token] of Object.entries(semantic)) {
      const block = ruleBlock(themes, `.moe-tone-${tone} {`);
      expect(decl(block, '--moe-primary')).toContain(token);
    }
  });
});

describe('yoru (dark) theme', () => {
  const yoru = ruleBlock(themes, "[data-moe-theme='yoru'] {");

  it('overrides every pastel -soft tint with a dark one', () => {
    for (const tone of [...toneNames, 'danger']) {
      const soft = decl(yoru, `--moe-${tone}-soft`);
      expect(soft, `yoru --moe-${tone}-soft`).toBeTruthy();
      expect(luminance(soft!), `yoru --moe-${tone}-soft (${soft}) should be dark`).toBeLessThan(0.1);
    }
  });

  it('keeps text light enough against the surface', () => {
    const text = decl(yoru, '--moe-text')!;
    const surface = decl(yoru, '--moe-surface')!;
    expect(luminance(text)).toBeGreaterThan(0.6);
    expect(luminance(surface)).toBeLessThan(0.1);
  });
});

describe('semantic tokens', () => {
  it('expose a base / deep / soft trio that tones can reuse', () => {
    for (const name of ['success', 'warning', 'danger', 'info']) {
      for (const suffix of ['', '-deep', '-soft']) {
        expect(tokens, `--moe-${name}${suffix}`).toContain(`--moe-${name}${suffix}:`);
      }
    }
  });
});
