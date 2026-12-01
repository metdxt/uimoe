import type { Tone } from './palette';
import { esc } from './util';

/** Attribute-escapes every colour of a tone so user input can't break out of SVG attributes. */
/**
 * Wraps user CSS (e.g. an `@font-face` with a data: URL) in a <style> block
 * that is valid in both XML and HTML parsing.
 */
export function styleBlock(css: string | undefined): string {
  if (!css) return '';
  return `<style><![CDATA[${css.replace(/]]>/g, ']] >').replace(/<\/style/gi, '<\\/style')}]]></style>`;
}

/** Font attributes: prefer bold fallbacks, but never fake-bold the display font. */
export const FONT_WEIGHT = 'font-weight="700" style="font-synthesis:none"';

export function safeTone(t: Tone): Tone {
  return { base: esc(t.base), deep: esc(t.deep), soft: esc(t.soft) };
}
