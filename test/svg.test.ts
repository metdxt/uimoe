import { describe, expect, it } from 'vitest';
import {
  renderCounter,
  counterThemes,
  counterDigits,
  renderLogo,
  renderNeko,
  nekoMoods,
  renderStatus,
  statusInfo,
  strokeDigits,
  pixelDigits,
} from '../src/svg/index';
import { kaomoji, kaomojiMoods, kaomojiSets } from '../src/fx/kaomoji';

/** Minimal XML well-formedness check: balanced tags, quoted attributes, no raw '<' or '&' in text. */
function assertWellFormed(svg: string): void {
  expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
  expect(svg.endsWith('</svg>')).toBe(true);
  const stack: string[] = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|([^<]+)/g;
  let consumed = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    if (m.index !== consumed) throw new Error(`unparseable markup near: ${svg.slice(consumed, consumed + 60)}`);
    consumed = re.lastIndex;
    const [, close, name, , self, text] = m;
    if (text !== undefined) {
      expect(text).not.toMatch(/&(?!(amp|lt|gt|quot|#39);)/);
      continue;
    }
    if (self) continue;
    if (close) {
      const open = stack.pop();
      if (open !== name) throw new Error(`mismatched </${name}> (open: ${open})`);
    } else stack.push(name!);
  }
  expect(consumed).toBe(svg.length);
  expect(stack).toEqual([]);
}

describe('glyph sets', () => {
  it('cover every digit', () => {
    for (let d = 0; d <= 9; d++) {
      expect(strokeDigits[String(d)]).toBeDefined();
      expect(pixelDigits[String(d)]).toHaveLength(7);
    }
  });
});

describe('renderCounter', () => {
  it('exports the documented themes', () => {
    for (const t of ['mochi', 'pixel', 'heart', 'star', 'candy', 'bubble']) expect(counterThemes).toContain(t);
  });

  it.each(counterThemes.map((t) => [t]))('theme %s renders every digit 0-9 as well-formed SVG', (theme) => {
    for (let d = 0; d <= 9; d++) {
      const svg = renderCounter(String(d), { theme });
      assertWellFormed(svg);
      expect(svg).toContain(`aria-label="${d}"`);
    }
    const all = renderCounter('1234567890', { theme, pad: 12 });
    assertWellFormed(all);
    expect(all).toContain('aria-label="1234567890"');
  });

  it('is deterministic', () => {
    for (const theme of counterThemes) expect(renderCounter(9042, { theme, pad: 7 })).toBe(renderCounter(9042, { theme, pad: 7 }));
  });

  it('pads, strips non-digits and clamps bad numbers', () => {
    expect(counterDigits(42, 7)).toBe('0000042');
    expect(counterDigits('1,234')).toBe('1234');
    expect(counterDigits(-5)).toBe('0');
    expect(counterDigits(Number.NaN)).toBe('0');
    expect(counterDigits('abc')).toBe('0');
    expect(counterDigits(12345, 2)).toBe('12345');
  });

  it('scales width with digit count and honours size', () => {
    const one = renderCounter(1, { size: 50 });
    const four = renderCounter(1234, { size: 50 });
    const w = (s: string) => Number(/width="([\d.]+)"/.exec(s)![1]);
    expect(one).toContain('height="50"');
    expect(w(four)).toBeGreaterThan(w(one) * 3);
  });

  it('escapes user-supplied colours and labels', () => {
    const svg = renderCounter(7, { tone: '"><script>alert(1)</script>', label: '<b>hi</b>', ink: 'red" onload="x' });
    expect(svg).not.toContain('<script>');
    expect(svg).not.toContain('<b>');
    expect(svg).not.toMatch(/ onload="/);
    assertWellFormed(svg);
  });

  it('falls back to mochi for unknown themes', () => {
    expect(renderCounter(1, { theme: 'nope' })).toContain('data-theme="mochi"');
  });
});

describe('renderLogo', () => {
  it('renders well-formed, deterministic SVG', () => {
    const a = renderLogo('uimoe', { sub: 'ゆいもえ', tone: 'mint', bounce: true });
    assertWellFormed(a);
    expect(a).toBe(renderLogo('uimoe', { sub: 'ゆいもえ', tone: 'mint', bounce: true }));
    expect(a).toContain('ゆいもえ');
    expect(a).toContain('paint-order="stroke"');
  });

  it('escapes user text', () => {
    const svg = renderLogo('<img src=x onerror=alert(1)>&', { sub: '"quoted" & <b>' });
    expect(svg).not.toContain('<img');
    expect(svg).not.toContain('<b>');
    assertWellFormed(svg);
  });

  it('supports every deco, rainbow and empty text', () => {
    for (const deco of ['sparkle', 'heart', 'star', 'none']) assertWellFormed(renderLogo('Hi', { deco }));
    assertWellFormed(renderLogo('Rainbow', { rainbow: true }));
    assertWellFormed(renderLogo(''));
  });

  it('gets wider for longer text and uses measured advances', () => {
    const w = (s: string) => Number(/width="([\d.]+)"/.exec(s)![1]);
    expect(w(renderLogo('abcdefgh'))).toBeGreaterThan(w(renderLogo('ab')));
    expect(w(renderLogo('ab', { advances: [200, 200] }))).toBeGreaterThan(w(renderLogo('ab')));
  });
});

describe('renderNeko', () => {
  it.each(nekoMoods.map((m) => [m]))('mood %s renders', (mood) => {
    const svg = renderNeko({ mood, size: 32 });
    assertWellFormed(svg);
    expect(svg).toContain(`data-mood="${mood}"`);
    expect(svg).toContain('width="32"');
  });

  it('moods differ and are deterministic', () => {
    const set = new Set(nekoMoods.map((mood) => renderNeko({ mood })));
    expect(set.size).toBe(nekoMoods.length);
    expect(renderNeko({ mood: 'love', tone: 'mint' })).toBe(renderNeko({ mood: 'love', tone: 'mint' }));
  });

  it('can be decorative', () => {
    expect(renderNeko({ label: '' })).toContain('aria-hidden="true"');
  });
});

describe('renderStatus', () => {
  it.each([[404], [500], [403], [418], [200], [301], [599], [0]])('code %s renders', (code) => {
    const svg = renderStatus(code);
    assertWellFormed(svg);
    expect(svg).toBe(renderStatus(code));
  });

  it('picks a mood per code and allows overrides', () => {
    expect(statusInfo(404).mood).toBe('cry');
    expect(statusInfo(403).mood).toBe('angry');
    expect(statusInfo(418).mood).toBe('love');
    expect(statusInfo(451).mood).toBe('cry');
    const svg = renderStatus(404, { title: '<oops>', message: 'まって & ね' });
    expect(svg).toContain('&lt;oops&gt;');
    expect(svg).toContain('まって &amp; ね');
    assertWellFormed(svg);
  });
});

describe('kaomoji', () => {
  it('returns a kaomoji for every mood, deterministic with a seed', () => {
    for (const m of kaomojiMoods) {
      expect((kaomojiSets[m] as readonly string[]).includes(kaomoji(m))).toBe(true);
      expect(kaomoji(m, 3)).toBe(kaomoji(m, 3));
    }
    expect(kaomojiSets.happy as readonly string[]).toContain(kaomoji('unknown-mood'));
  });
});

describe('SSR safety', () => {
  it('element + fx modules import without a DOM', async () => {
    const el = await import('../src/elements/index');
    expect(typeof el.defineAll).toBe('function');
    el.defineAll(); // no customElements: no-op
    const fx = await import('../src/fx/index');
    expect(fx.toast('hi').el).toBeNull();
    await expect(fx.burst({ x: 0, y: 0 })).resolves.toBeUndefined();
  });
});
