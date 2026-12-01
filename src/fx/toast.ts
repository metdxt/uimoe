/** Tiny toast notifications. Styling lives in elements.css (.moe-toaster / .moe-toast). */

export type ToastPosition = 'top' | 'bottom' | 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';

export interface ToastOptions {
  /** Tone class suffix: sakura, mint, sora, lemon, lavender, peach, success, warning, danger, info. */
  tone?: string;
  /** Leading glyph (default ♡). Pass '' for none. */
  icon?: string;
  /** Auto-dismiss after ms (default 3200). 0 keeps it until closed. */
  duration?: number;
  /** Where the stack lives (default bottom). */
  position?: ToastPosition;
  /** Show a close button (default true). */
  dismissible?: boolean;
}

export interface ToastHandle {
  el: HTMLElement | null;
  close(): void;
}

const MAX = 5;
const DEFAULT_ICON: Record<string, string> = { success: '✿', warning: '!', danger: '×', info: 'i' };

function toaster(pos: ToastPosition): HTMLElement {
  let box = document.querySelector<HTMLElement>(`.moe-toaster[data-pos="${pos}"]`);
  if (!box) {
    box = document.createElement('div');
    box.className = 'moe-toaster';
    box.dataset.pos = pos;
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Notifications');
    document.body.appendChild(box);
  }
  return box;
}

/** Shows a toast. Safe to import on the server: without a DOM it does nothing. */
export function toast(message: string | Node, opts: ToastOptions = {}): ToastHandle {
  if (typeof document === 'undefined' || !document.body) return { el: null, close() {} };
  const pos = opts.position ?? 'bottom';
  const box = toaster(pos);
  const el = document.createElement('div');
  el.className = 'moe-toast';
  if (opts.tone && /^[a-z-]+$/.test(opts.tone)) el.classList.add(`moe-tone-${opts.tone}`);
  el.setAttribute('role', opts.tone === 'danger' ? 'alert' : 'status');

  const icon = opts.icon ?? DEFAULT_ICON[opts.tone ?? ''] ?? '♡';
  if (icon) {
    const i = document.createElement('span');
    i.className = 'moe-toast__icon';
    i.setAttribute('aria-hidden', 'true');
    i.textContent = icon;
    el.appendChild(i);
  }
  const msg = document.createElement('div');
  msg.className = 'moe-toast__msg';
  if (typeof message === 'string') msg.textContent = message;
  else msg.appendChild(message);
  el.appendChild(msg);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    el.classList.add('is-leaving');
    const done = () => {
      el.remove();
      if (!box.childElementCount) box.remove();
    };
    el.addEventListener('animationend', done, { once: true });
    setTimeout(done, 450); // fallback when animations are disabled
  };

  if (opts.dismissible ?? true) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'moe-toast__close';
    b.setAttribute('aria-label', 'Dismiss');
    b.textContent = '×';
    b.addEventListener('click', close);
    el.appendChild(b);
  }

  const duration = opts.duration ?? 3200;
  const arm = () => {
    if (duration > 0 && !closed) timer = setTimeout(close, duration);
  };
  el.addEventListener('mouseenter', () => clearTimeout(timer));
  el.addEventListener('mouseleave', arm);
  el.addEventListener('focusin', () => clearTimeout(timer));
  el.addEventListener('focusout', arm);

  if (pos.startsWith('top')) box.prepend(el);
  else box.appendChild(el);
  // keep the stack short
  const items = box.querySelectorAll<HTMLElement>('.moe-toast:not(.is-leaving)');
  if (items.length > MAX) {
    const oldest = pos.startsWith('top') ? items[items.length - 1] : items[0];
    oldest?.classList.add('is-leaving');
    setTimeout(() => oldest?.remove(), 450);
  }
  arm();
  return { el, close };
}
