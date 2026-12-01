import { renderStatus, statusInfo } from '../svg/status';
import type { NekoMood } from '../svg/neko';
import { MoeElement, reflect, cssTone, INK, PAPER } from './base';

/**
 * `<moe-status code="404" tone="sakura" heading="…" message="…" mood="cry" width="480">`
 * Kawaii HTTP status art for error pages. (`heading` instead of `title` so the
 * global title tooltip is not triggered.)
 */
export class MoeStatus extends MoeElement {
  static observedAttributes = ['code', 'tone', 'heading', 'message', 'mood', 'width', 'label'];
  declare code: number | null;
  declare tone: string | null;
  declare heading: string | null;
  declare message: string | null;
  declare mood: NekoMood | null;
  declare width: number | null;
  declare label: string | null;

  protected render(): void {
    const code = this.str('code', '404');
    const tone = this.getAttribute('tone') ?? statusInfo(code).tone;
    this.innerHTML = renderStatus(code, {
      tone: cssTone(tone),
      title: this.getAttribute('heading') ?? undefined,
      message: this.getAttribute('message') ?? undefined,
      mood: (this.getAttribute('mood') as NekoMood | null) ?? undefined,
      width: this.num('width', 480),
      ink: INK,
      text: 'var(--moe-text)',
      paper: PAPER,
      tear: 'var(--moe-sora)',
      anger: 'var(--moe-danger)',
      label: this.getAttribute('label') ?? undefined,
    });
  }
}
reflect(MoeStatus, { code: 'number', tone: 'string', heading: 'string', message: 'string', mood: 'string', width: 'number', label: 'string' });
