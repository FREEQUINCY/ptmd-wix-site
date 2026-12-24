// Source-linked pricing adapter for the native dynamic Services template.
// Wix custom elements can resize their published layout; Preview is verified separately.
// Uses only the existing live, verified sections; no copied package data.
(() => {
  const TAG = 'ptmd-dynamic-pricing';
  if (customElements.get(TAG)) return;
  const PAGES = 'https://freequincy.github.io';
  const LEARN = 'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev';
  const allowedParts = new Map([
    ['boat','packages'], ['rv','packages'], ['truck','packages'],
    ['fleet','packages'], ['ceramic','packages'], ['aircraft','quote'],
    ['collection','quote']
  ]);
  function resolve(value) {
    try {
      const url = new URL(value);
      if (url.origin === PAGES && url.pathname === '/section-flow-preview.html'
          && url.searchParams.get('section') === 'packages') return { url, kind: 'auto', origin: PAGES };
      const service = url.searchParams.get('service'), section = url.searchParams.get('section');
      if (url.origin === PAGES && url.pathname === '/service-embeds/section.html'
          && allowedParts.get(service) === section && section) return { url, kind: 'service', origin: PAGES, service, section };
      if (url.origin === LEARN && url.pathname === '/pricing/'
          && ['boat-ceramic-coating','camper-ceramic-coating'].includes(service)) return { url, kind: 'quote', origin: LEARN };
      return null;
    } catch (_) { return null; }
  }
  class PtmdDynamicPricing extends HTMLElement {
    static get observedAttributes() { return ['pricing-url']; }
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.frame = document.createElement('iframe');
      this.frame.title = 'Prime Time — pricing and booking options';
      this.frame.style.cssText = 'display:block;width:100%;height:100px;border:0;margin:0;padding:0;background:white';
      this.shadowRoot.append(this.frame);
      this.ask = () => {
        if (this.entry?.kind === 'auto' && window.origin === 'null') return;
        if (this.entry?.kind !== 'quote') this.frame.contentWindow?.postMessage({ type: 'ptmd-measure-section' }, this.entry?.origin || PAGES);
      };
      this.receive = ({ source, origin, data }) => {
        const e = this.entry;
        if (!e || source !== this.frame.contentWindow || origin !== e.origin || data?.type !== 'ptmd-resize') return;
        if (e.kind === 'auto' && data.source !== 'ptmd-section') return;
        if (e.kind === 'service' && (data.source !== 'ptmd-service-section' || data.service !== e.service || data.section !== e.section)) return;
        if (e.kind === 'quote' || !Number.isInteger(data.height) || data.height < 1 || data.height > 20000) return;
        this.size(data.height);
      };
      this.resize = new ResizeObserver(() => {
        if (this.entry?.kind === 'quote') this.size(this.getBoundingClientRect().width <= 600 ? 320 : 250);
        else this.ask();
      });
      this.frame.addEventListener('load', this.ask);
    }
    connectedCallback() {
      this.style.cssText = 'display:block;width:100%;height:100px;box-sizing:border-box;margin:0;padding:0;border:0;overflow-anchor:none';
      window.addEventListener('message', this.receive);
      this.resize.observe(this);
      this.update();
    }
    disconnectedCallback() { this.resize.disconnect(); window.removeEventListener('message', this.receive); }
    attributeChangedCallback() { if (this.isConnected) this.update(); }
    size(value) {
      const px = value + 'px';
      if (this.frame.style.height !== px) this.frame.style.height = px;
      if (this.style.height !== px) this.style.height = px;
    }
    update() {
      const entry = resolve(this.getAttribute('pricing-url'));
      if (!entry || this.frame.getAttribute('src') === entry.url.href) return;
      this.entry = entry;
      // The legacy marine quote guides have no resize bridge. Use a bounded
      // fallback only for those exact two quote-only URLs.
      this.size(entry.kind === 'quote' ? (this.getBoundingClientRect().width <= 600 ? 320 : 250) : 100);
      this.frame.src = entry.url.href;
    }
  }
  customElements.define(TAG, PtmdDynamicPricing);
})();
