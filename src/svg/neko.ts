/**
 * Original blob-cat mascot ("neko"). One chubby mochi body with ears, tail and
 * paws, plus a face per mood. Drawn in a 120 × 120 box with thick strokes so
 * it stays readable from 32px up to poster size.
 */
import { ink as INK, resolveTone, tones, type Tone } from './palette';
import { esc, heartPath, n, sparklePath } from './util';
import { safeTone } from './safe';

export const nekoMoods = ['happy', 'wink', 'sleepy', 'surprised', 'love', 'cry', 'smug', 'angry'] as const;
export type NekoMood = (typeof nekoMoods)[number];

export interface NekoColors {
  tone: Tone;
  ink: string;
  paper: string;
  /** tears / sleepy bubble */
  tear: string;
  /** anger mark */
  anger: string;
}

export interface NekoOptions {
  mood?: NekoMood | string;
  /** Tone name, CSS colour or Tone (default sakura). */
  tone?: string | Tone;
  /** Rendered size in px (default 96). */
  size?: number;
  ink?: string;
  paper?: string;
  tear?: string;
  anger?: string;
  /** Accessible label (default "neko (<mood>)"). Pass '' to mark decorative. */
  label?: string;
}

const TAIL = 'M96 101C111 103 117 92 116 81C115.5 74 110 72 107.5 76';

const MOUTH = {
  w: 'M52.5 79Q56.25 84.5 60 79Q63.75 84.5 67.5 79',
  smile: 'M52 78Q60 92 68 78Z',
  wail: 'M51 88Q60 72 69 88Z',
  pout: 'M54 85Q60 79 66 85',
  smirk: 'M52 80Q56 84 59.5 80.5Q64 85 70 76',
};

function dotEye(cx: number, cy: number, c: NekoColors, r = 5): string {
  return (
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 0.86)}" ry="${n(r)}" fill="${c.ink}"/>` +
    `<circle cx="${n(cx - r * 0.3)}" cy="${n(cy - r * 0.38)}" r="${n(r * 0.36)}" fill="${c.paper}"/>`
  );
}

function stroke(d: string, color: string, w = 4): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function face(mood: NekoMood, c: NekoColors): { eyes: string; mouth: string; deco: string; blush: number } {
  const L = 44;
  const R = 76;
  const Y = 70;
  const mouthFill = (d: string) => `<path d="${d}" fill="${c.tone.deep}" stroke="${c.ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
  switch (mood) {
    case 'wink':
      return {
        eyes: dotEye(L, Y, c, 5.5) + stroke(`M${R - 6} ${Y + 2}Q${R} ${Y - 7} ${R + 6} ${Y + 2}`, c.ink),
        mouth: `<path d="M56.5 81Q60 90 63.5 81Z" fill="${c.tone.deep}" stroke="${c.ink}" stroke-width="2.5" stroke-linejoin="round"/>` + stroke(MOUTH.w, c.ink, 3.5),
        deco: `<path d="${sparklePath(97, 50, 8)}" fill="${c.paper}" stroke="${c.ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="${sparklePath(106, 36, 4.5)}" fill="${c.tone.base}" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"/>`,
        blush: 0.7,
      };
    case 'sleepy':
      return {
        eyes: stroke(`M${L - 6} ${Y}Q${L} ${Y + 5.5} ${L + 6} ${Y}`, c.ink) + stroke(`M${R - 6} ${Y}Q${R} ${Y + 5.5} ${R + 6} ${Y}`, c.ink),
        mouth: stroke('M55.5 80Q57.75 83 60 80Q62.25 83 64.5 80', c.ink, 3.2) +
          `<circle cx="70" cy="80" r="5.5" fill="${c.paper}" fill-opacity=".75" stroke="${c.tear}" stroke-width="2"/><circle cx="68.4" cy="78.4" r="1.4" fill="${c.paper}"/>`,
        deco: stroke('M96 22H105L96 31H105', c.ink, 3.4) + stroke('M108 6H114L108 12H114', c.ink, 2.8),
        blush: 0.55,
      };
    case 'surprised':
      return {
        eyes: dotEye(L, Y - 1, c, 7.5) + dotEye(R, Y - 1, c, 7.5) +
          `<circle cx="${L + 2.5}" cy="${Y + 2}" r="1.3" fill="${c.paper}"/><circle cx="${R + 2.5}" cy="${Y + 2}" r="1.3" fill="${c.paper}"/>`,
        mouth: `<ellipse cx="60" cy="84" rx="3.6" ry="4.4" fill="${c.tone.deep}" stroke="${c.ink}" stroke-width="3"/>`,
        deco: stroke('M8 34L14 39M5 46L13 47M112 34L106 39M115 46L107 47', c.ink, 3) +
          `<path d="M101 56Q105 62 101 65Q97 62 101 56Z" fill="${c.tear}" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"/>`,
        blush: 0.45,
      };
    case 'love':
      return {
        eyes: `<g fill="${c.tone.deep}" stroke="${c.ink}" stroke-width="2.8" stroke-linejoin="round"><path d="${heartPath(L, Y, 7.5)}"/><path d="${heartPath(R, Y, 7.5)}"/></g>` +
          `<circle cx="${L - 3}" cy="${Y - 3}" r="1.6" fill="${c.paper}"/><circle cx="${R - 3}" cy="${Y - 3}" r="1.6" fill="${c.paper}"/>`,
        mouth: mouthFill(MOUTH.smile),
        deco: `<g fill="${c.tone.deep}" stroke="${c.ink}" stroke-width="2.4" stroke-linejoin="round"><path d="${heartPath(98, 24, 8)}"/><path d="${heartPath(109, 41, 4.8)}"/><path d="${heartPath(14, 30, 4.5)}"/></g>`,
        blush: 0.85,
      };
    case 'cry':
      return {
        eyes: stroke(`M${L - 6} ${Y - 6}L${L + 5} ${Y}L${L - 6} ${Y + 6}`, c.ink) + stroke(`M${R + 6} ${Y - 6}L${R - 5} ${Y}L${R + 6} ${Y + 6}`, c.ink) +
          `<g fill="none" stroke="${c.tear}" stroke-width="5.5" stroke-linecap="round" opacity=".9"><path d="M${L - 1} ${Y + 8}Q${L - 4} ${Y + 18} ${L - 2} ${Y + 28}"/><path d="M${R + 1} ${Y + 8}Q${R + 4} ${Y + 18} ${R + 2} ${Y + 28}"/></g>`,
        mouth: mouthFill(MOUTH.wail),
        deco: `<g fill="${c.tear}" stroke="${c.ink}" stroke-width="2" stroke-linejoin="round"><path d="M20 50Q12 54 13 60Q19 61 20 50Z"/><path d="M100 50Q108 54 107 60Q101 61 100 50Z"/></g>`,
        blush: 0.6,
      };
    case 'smug':
      return {
        eyes: `<g fill="${c.ink}"><path d="M${L - 6.5} ${Y - 1}A6.5 6.5 0 0 0 ${L + 6.5} ${Y - 1}Z"/><path d="M${R - 6.5} ${Y - 1}A6.5 6.5 0 0 0 ${R + 6.5} ${Y - 1}Z"/></g>` +
          stroke(`M${L - 8} ${Y - 2}H${L + 8}M${R - 8} ${Y - 2}H${R + 8}`, c.ink, 4) +
          stroke(`M${L - 7} ${Y - 11}Q${L} ${Y - 14} ${L + 6} ${Y - 10}M${R - 6} ${Y - 9}L${R + 7} ${Y - 9}`, c.ink, 3),
        mouth: stroke(MOUTH.smirk, c.ink, 3.5),
        deco: `<path d="${sparklePath(100, 30, 7)}" fill="${c.paper}" stroke="${c.ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
        blush: 0.6,
      };
    case 'angry':
      return {
        eyes: dotEye(L + 1, Y + 1, c, 4.6) + dotEye(R - 1, Y + 1, c, 4.6) + stroke(`M${L - 8} ${Y - 11}L${L + 6} ${Y - 5}M${R + 8} ${Y - 11}L${R - 6} ${Y - 5}`, c.ink, 4),
        mouth: stroke(MOUTH.pout, c.ink, 3.5),
        deco: stroke('M89 27Q94 27 94 22M107 27Q102 27 102 22M89 33Q94 33 94 38M107 33Q102 33 102 38', c.anger, 4),
        blush: 1,
      };
    case 'happy':
    default:
      return {
        eyes: stroke(`M${L - 6} ${Y + 2}Q${L} ${Y - 7} ${L + 6} ${Y + 2}`, c.ink) + stroke(`M${R - 6} ${Y + 2}Q${R} ${Y - 7} ${R + 6} ${Y + 2}`, c.ink),
        mouth: mouthFill(MOUTH.smile),
        deco: '',
        blush: 0.75,
      };
  }
}

/** The neko drawing (no <svg> wrapper) in a 0 0 120 120 box (strokes spill ≈2 units). */
export function nekoArt(mood: NekoMood | string, c: NekoColors): string {
  const m: NekoMood = (nekoMoods as readonly string[]).includes(mood) ? (mood as NekoMood) : 'happy';
  const f = face(m, c);
  const ears = '<path d="M21 60L25 15L57 34Z"/><path d="M99 60L95 15L63 34Z"/>';
  const body = '<path d="M60 28C94 28 111 50 111 77C111 101 93 108 60 108C27 108 9 101 9 77C9 50 26 28 60 28Z"/>';
  return (
    `<ellipse cx="60" cy="111" rx="42" ry="5" fill="${c.ink}" opacity=".16"/>` +
    `<g class="moe-neko__tail">${stroke(TAIL, c.ink, 11)}${stroke(TAIL, c.tone.base, 4.5)}</g>` +
    `<g fill="${c.tone.base}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round">${ears}</g>` +
    `<path d="M28 50L30.5 25L47 35Z M92 50L89.5 25L73 35Z" fill="${c.tone.deep}" stroke="${c.tone.deep}" stroke-width="3" stroke-linejoin="round" opacity=".55"/>` +
    `<g fill="${c.tone.base}" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round">${body}</g>` +
    `<ellipse cx="60" cy="99" rx="26" ry="8" fill="${c.paper}" opacity=".45"/>` +
    `<ellipse cx="34" cy="46" rx="8" ry="4.2" transform="rotate(-38 34 46)" fill="${c.paper}" opacity=".9"/><circle cx="45" cy="38" r="2.4" fill="${c.paper}" opacity=".9"/>` +
    `<g fill="${c.paper}" stroke="${c.ink}" stroke-width="3.5"><ellipse cx="45" cy="106" rx="9" ry="5.5"/><ellipse cx="75" cy="106" rx="9" ry="5.5"/></g>` +
    stroke('M42.5 103.5V106M47.5 103.5V106M72.5 103.5V106M77.5 103.5V106', c.ink, 2) +
    `<g fill="${c.tone.deep}" opacity="${n(f.blush * 0.6)}"><ellipse cx="31" cy="83" rx="7.5" ry="4.5"/><ellipse cx="89" cy="83" rx="7.5" ry="4.5"/></g>` +
    stroke('M13 76L23 78M14 86L23 84M107 76L97 78M106 86L97 84', c.ink, 2.4) +
    `<g class="moe-neko__eyes">${f.eyes}</g>` +
    `<g class="moe-neko__mouth">${f.mouth}</g>` +
    (f.deco ? `<g class="moe-neko__deco">${f.deco}</g>` : '')
  );
}

export function nekoColors(opts: Pick<NekoOptions, 'tone' | 'ink' | 'paper' | 'tear' | 'anger'> = {}): NekoColors {
  return {
    tone: safeTone(resolveTone(opts.tone, 'sakura')),
    ink: esc(opts.ink ?? INK),
    paper: esc(opts.paper ?? '#fff'),
    tear: esc(opts.tear ?? tones.sora.base),
    anger: esc(opts.anger ?? '#ff4f6d'),
  };
}

/** Renders the neko mascot as a standalone SVG string. Deterministic, DOM-free. */
export function renderNeko(opts: NekoOptions = {}): string {
  const mood = (nekoMoods as readonly string[]).includes(opts.mood ?? '') ? (opts.mood as NekoMood) : 'happy';
  const size = opts.size ?? 96;
  const label = opts.label ?? `neko (${mood})`;
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n(size)}" height="${n(size)}" viewBox="-2 -2 124 124" ${a11y} class="moe-neko__svg" data-mood="${mood}">` +
    (label ? `<title>${esc(label)}</title>` : '') +
    nekoArt(mood, nekoColors(opts)) +
    '</svg>'
  );
}
