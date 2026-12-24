// Source-linked pricing adapter for the native dynamic Services template.
// Wix custom elements can resize their published layout; Preview is verified separately.
// Uses only the existing live, verified sections; no copied package data.
(() => {
  const TAG = 'ptmd-dynamic-pricing';
  if (customElements.get(TAG)) return;
  const PAGES = 'https://freequincy.github.io';
  const LEARN = 'https://ptmd-learn-more.smartforms-ptmd-frontend.pages.dev';
  const marineQuotes = Object.freeze({
    'boat-ceramic-coating': { text: 'Request a quote for the vessel and surfaces to be coated. The exterior wash rate does not apply.', label: 'Get a Specialty Quote', href: 'https://www.primetimemobiledetail.com/specialties-quote' },
    'camper-ceramic-coating': { text: 'Call or text with the camper type, length, and exterior condition.', label: 'Call for a quote', href: 'tel:+19194360143' }
  });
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
          && ['boat-ceramic-coating','camper-ceramic-coating'].includes(service)) return { url, kind: 'quote', origin: LEARN, quote: marineQuotes[service] };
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
      this.quote = document.createElement('section');
      this.quote.style.cssText='display:none;background:#f4f8fc;padding:26px 16px;box-sizing:border-box;font:14px/1.5 system-ui,sans-serif;color:#142235';
      this.shadowRoot.append(this.frame, this.quote);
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
        if (this.entry?.kind === 'quote') this.size(Math.ceil(this.quote.getBoundingClientRect().height));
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
      if (!entry || this.entry?.url.href === entry.url.href) return;
      this.entry = entry;
      if (entry.kind === 'quote') {
        // Exactly the quote-only copy from the existing pricing guide; links use
        // PTMD's established specialty quote/phone destination. No invented rates.
        this.frame.style.display = 'none';
        this.frame.removeAttribute('src');
        this.quote.replaceChildren();
        const text = document.createElement('p');
        text.textContent = entry.quote.text;
        text.style.cssText='margin:0 0 12px;line-height:1.55';
        const action = document.createElement('a');
        action.textContent = entry.quote.label + ' ↗';
        action.href = entry.quote.href;
        action.target = '_top';
        action.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-height:44px;background:#005bd7;color:white;text-decoration:none;padding:0 18px;font-size:13px;font-weight:700;border-radius:6px;box-sizing:border-box';
        this.quote.append(text,action);
        this.quote.style.display = 'block';
        this.size(Math.ceil(this.quote.getBoundingClientRect().height));
        return;
      }
      this.quote.style.display = 'none';
      this.frame.style.display = 'block';
      this.size(100);
      this.frame.src = entry.url.href;
    }
  }
  customElements.define(TAG, PtmdDynamicPricing);
})();
