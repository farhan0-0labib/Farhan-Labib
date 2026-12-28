import { normalize, renderAvatar } from './avatar.js';

/** Register a dependency-free Web Component for embedding generated avatars. */
export function defineHuimianAvatar(tagName = 'huimian-avatar') {
  if (!globalThis.customElements || !globalThis.HTMLElement) {
    throw new Error('HuimianAvatar requires a browser with Web Components support.');
  }
  if (!tagName.includes('-')) throw new TypeError('Custom-element names must contain a hyphen.');
  const registered = customElements.get(tagName);
  if (registered) return registered;

  customElements.define(tagName, class HuimianAvatar extends HTMLElement {
    static observedAttributes = ['alt', 'size'];
    #config = normalize();
    #url = '';
    #image = null;

    constructor() {
      super();
      const shadow = this.attachShadow({ mode: 'open' });
      const stylesheet = document.createElement('style');
      stylesheet.textContent = ':host{display:inline-block;vertical-align:middle;line-height:0;width:var(--huimian-avatar-size,220px);max-width:100%}img{display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:contain;border-radius:inherit}';
      this.#image = document.createElement('img');
      this.#image.alt = '绘面 · 二次元角色头像';
      this.#image.decoding = 'async';
      shadow.append(stylesheet, this.#image);
    }

    connectedCallback() { this.#update(); }

    disconnectedCallback() {
      if (this.#url) URL.revokeObjectURL(this.#url);
      this.#url = '';
    }

    attributeChangedCallback() { this.#update(); }

    get config() { return structuredClone(this.#config); }

    set config(value) {
      if (typeof value === 'string') {
        try { value = JSON.parse(value); }
        catch { throw new TypeError('HuimianAvatar.config must be valid JSON.'); }
      }
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new TypeError('HuimianAvatar.config must be a character configuration.');
      }
      this.#config = normalize(structuredClone(value));
      this.#update();
      this.dispatchEvent(new CustomEvent('huimian:change', {
        detail: this.config, bubbles: true, composed: true,
      }));
    }

    getSvg() { return renderAvatar(this.#config); }

    download(filename = 'my-avatar.svg') {
      const url = URL.createObjectURL(new Blob([this.getSvg()], { type: 'image/svg+xml;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      requestAnimationFrame(() => URL.revokeObjectURL(url));
    }

    #update() {
      if (!this.#image || !this.isConnected) return;
      const previous = this.#url;
      this.#url = URL.createObjectURL(new Blob([this.getSvg()], { type: 'image/svg+xml;charset=utf-8' }));
      this.#image.src = this.#url;
      this.#image.alt = this.getAttribute('alt') || '绘面 · 二次元角色头像';
      const size = this.getAttribute('size');
      if (size && CSS.supports('width', size)) this.style.setProperty('--huimian-avatar-size', size);
      if (previous) URL.revokeObjectURL(previous);
    }
  });
  return customElements.get(tagName);
}
