/**
 * uimoe custom elements (light DOM). Importing this module registers them
 * when `customElements` exists; on the server it is a harmless no-op.
 */
import { MoeCounter } from './counter';
import { MoeLogo } from './logo';
import { MoeNeko } from './neko';
import { MoeStatus } from './status';
import { MoeSparkles } from './sparkles';
import { MoeKaomoji } from './kaomoji';

export { MoeCounter, MoeLogo, MoeNeko, MoeStatus, MoeSparkles, MoeKaomoji };
export { MoeElement, cssTone } from './base';

export const elements = {
  'moe-counter': MoeCounter,
  'moe-logo': MoeLogo,
  'moe-neko': MoeNeko,
  'moe-status': MoeStatus,
  'moe-sparkles': MoeSparkles,
  'moe-kaomoji': MoeKaomoji,
} as const;

/** Registers every uimoe element (skips tags that are already defined). */
export function defineAll(registry: CustomElementRegistry | undefined = typeof customElements === 'undefined' ? undefined : customElements): void {
  if (!registry) return;
  for (const [tag, cls] of Object.entries(elements)) {
    if (!registry.get(tag)) registry.define(tag, cls as unknown as CustomElementConstructor);
  }
}

if (typeof customElements !== 'undefined') defineAll();

declare global {
  interface HTMLElementTagNameMap {
    'moe-counter': MoeCounter;
    'moe-logo': MoeLogo;
    'moe-neko': MoeNeko;
    'moe-status': MoeStatus;
    'moe-sparkles': MoeSparkles;
    'moe-kaomoji': MoeKaomoji;
  }
}
