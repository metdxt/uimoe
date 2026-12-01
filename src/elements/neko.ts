import { renderNeko, type NekoMood } from '../svg/neko';
import { MoeElement, reflect, cssTone, INK, PAPER } from './base';

/** `<moe-neko mood="happy" tone="sakura" size="96">` — the uimoe blob-cat mascot. */
export class MoeNeko extends MoeElement {
  static observedAttributes = ['mood', 'tone', 'size', 'label'];
  declare mood: NekoMood | null;
  declare tone: string | null;
  declare size: number | null;
  declare label: string | null;

  protected render(): void {
    this.innerHTML = renderNeko({
      mood: this.str('mood', 'happy'),
      tone: cssTone(this.getAttribute('tone')),
      size: this.num('size', 96),
      ink: INK,
      paper: PAPER,
      tear: 'var(--moe-sora)',
      anger: 'var(--moe-danger)',
      label: this.getAttribute('label') ?? undefined,
    });
  }
}
reflect(MoeNeko, { mood: 'string', tone: 'string', size: 'number', label: 'string' });
