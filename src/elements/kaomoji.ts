import { kaomoji, type KaomojiMood } from '../fx/kaomoji';
import { MoeElement, reflect } from './base';

/**
 * `<moe-kaomoji mood="happy" seed="3" reroll>` — renders a kaomoji of that mood
 * (random unless `seed` is set). With `reroll`, clicking picks another one.
 */
export class MoeKaomoji extends MoeElement {
  static observedAttributes = ['mood', 'seed'];
  declare mood: KaomojiMood | null;
  declare seed: number | null;
  declare reroll: boolean;

  #onClick = () => {
    if (!this.flag('reroll')) return;
    const prev = this.textContent;
    for (let i = 0; i < 6 && this.textContent === prev; i++) this.textContent = kaomoji(this.str('mood', 'happy'));
  };

  connectedCallback(): void {
    this.addEventListener('click', this.#onClick);
    super.connectedCallback();
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
  }

  protected render(): void {
    const mood = this.str('mood', 'happy');
    const seed = this.getAttribute('seed');
    this.textContent = kaomoji(mood, seed === null ? undefined : Number(seed) || 0);
    this.setAttribute('role', 'img');
    if (!this.hasAttribute('aria-label') || this.dataset.moeAutoLabel) {
      this.setAttribute('aria-label', `${mood} kaomoji`);
      this.dataset.moeAutoLabel = '1';
    }
  }
}
reflect(MoeKaomoji, { mood: 'string', seed: 'number', reroll: 'boolean' });
