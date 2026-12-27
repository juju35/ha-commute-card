import { BADGE } from "./core.js";
import { esc, icon, tr } from "./helpers.js";
import { cardLeave, cardModel, cardSync } from "./model.js";
import { cardAct, cardBody, miniBody } from "./view.js";
import { groundSvg, sceneSvg } from "./scene.js";
import { STYLES } from "./styles.js";

// ── Header pill ──────────────────────────────────────────────────────────────
// The status pill's place, decided by measurement after each render and each new width (the same rule on every card): on
// the title row, right after the title, only when the whole title and the pill's whole label fit there; otherwise on its
// own line under the subtitle. When the label is still cut there, or the text leaves the banner, the pill keeps its dot
// alone (its label stays in title and aria-label).
export const textWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
export const placePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute('data-wrap');
  head.removeAttribute('data-dot');
  const chip = row.querySelector(':scope > .bpill');
  const text = chip?.querySelector('.bpt');
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector('.title');
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? textWidth(name) + gap : 0;
  if (title + chip.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute('data-wrap', '');
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (textWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute('data-wrap');
    head.setAttribute('data-dot', '');
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
export class CommuteCard extends HTMLElement {
  static mini = false;

  static getConfigElement() {
    return document.createElement('commute-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // What is open in the card: nothing to start with.
    this._ui = {};
    this._onOutside = (event) => {
      if (event.composedPath().includes(this) || (!this._zoomed && !Object.keys(this._ui).length)) return;
      this._fold();
    };
    this._onKey = (event) => {
      if (event.key === 'Escape' && Object.keys(this._ui).length) this._show({});
    };
  }

  setConfig(config) {
    this._config = { ...config };
    this._draw();
  }

  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    // Home Assistant sends every state of the home: only the ones the card shows are looked at.
    const same = before && this._ids && ['entities', 'devices', 'themes', 'locale', 'language', 'config', 'user'].every((key) => before[key] === hass[key]);
    if (same && this._ids.every((id) => before.states?.[id] === hass.states?.[id])) return;
    this._render();
  }

  getCardSize() {
    return this._compact ? 3 : 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    document.addEventListener('click', this._onOutside);
    window.addEventListener?.('keydown', this._onKey);
    if (this._hass) this._render();
    // The times shown ("in 9 days", "2 hours ago") move on.
    this._clock = setInterval(() => this._hass && this._render(), 60000);
    // The page's font can come after the first drawing: the title is wider with it, the pill is placed again.
    this._onFonts ??= () => this._fitPill();
    document.fonts?.addEventListener?.('loadingdone', this._onFonts);
    if (typeof ResizeObserver !== 'function') return;
    this._resize ??= new ResizeObserver((entries) => {
      const { width } = entries.at(-1).contentRect;
      if (width === this._width) return;
      this._width = width;
      cancelAnimationFrame(this._frame);
      this._frame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._onOutside);
    window.removeEventListener?.('keydown', this._onKey);
    document.fonts?.removeEventListener?.('loadingdone', this._onFonts);
    clearInterval(this._clock);
    this._resize?.disconnect();
    this._width = undefined;
    cardLeave(this);
    this._fold();
  }

  get _compact() {
    return this.constructor.mini && !this._zoomed;
  }

  _fold() {
    this._zoomed = false;
    this._show({});
  }

  /** Opens something in the card (`{}`: nothing). */
  _show(ui) {
    this._ui = ui;
    this._draw();
  }

  _night() {
    const theme = this._config.illustration_theme;
    return theme === 'night' || (theme !== 'day' && Boolean(this._hass.themes?.darkMode));
  }

  // After a drawing: Home Assistant's ha-card draws itself a moment after it is created, nothing has a size before.
  _fitDrawn() {
    const drawn = this.shadowRoot.querySelector?.('ha-card')?.updateComplete;
    if (drawn?.then) drawn.then(() => this._fitPill());
    else this._fitPill();
  }

  _fitPill() {
    for (const banner of this.shadowRoot.querySelectorAll?.('.banner') || []) placePill(banner, banner.querySelector('.trow'), banner.querySelector('.gnd'));
  }

  _draw() {
    this._sig = null;
    this._render();
  }

  // Writes the card, the same <ha-card> from one draw to the next: a new one stays empty until its own first render, a
  // moment later, and measuring the status pill or giving the focus back in between would lay the page out without the
  // card, which moves its scroll position.
  _fill(html) {
    const root = this.shadowRoot;
    const card = root.querySelector('ha-card');
    const next = card && document.createElement('template');
    if (next) next.innerHTML = html;
    const fresh = next?.content.querySelector('ha-card');
    if (!fresh) {
      root.innerHTML = html;
      return;
    }
    for (const { name } of [...card.attributes]) card.removeAttribute(name);
    for (const { name, value } of fresh.attributes) card.setAttribute(name, value);
    card.replaceChildren(...fresh.childNodes);
    const nodes = [...next.content.childNodes];
    for (const node of [...root.childNodes]) if (node !== card) node.remove();
    card.before(...nodes.slice(0, nodes.indexOf(fresh)));
    card.after(...nodes.slice(nodes.indexOf(fresh) + 1));
  }

  _render() {
    // A form being filled is not drawn again under the fingers.
    if (!this._config || !this._hass || (this._ui.form && this._sig)) return;
    if (this.isConnected) cardSync(this);
    const hass = this._hass;
    const model = cardModel(hass, this._config, this);
    this._ids = model.ids;
    const night = this._night();
    const dark = Boolean(hass.themes?.darkMode);
    const body = this._compact ? miniBody(hass, model, this._config) : model.empty ? `<div class="bod"><div class="hint">${esc(tr(hass, 'none'))}</div></div>` : cardBody(hass, model, this._config, this._ui);
    const html = `<style>${STYLES}</style><ha-card class="${dark ? 'dk' : 'lt'}">${this._banner(model, night)}${body}</ha-card>`;
    if (html === this._sig) return;
    this._sig = html;
    const active = this.shadowRoot.activeElement?.dataset?.k;
    this._fill(html);
    this._bind(active);
    this._fitDrawn();
  }

  _banner(model, night) {
    const hass = this._hass;
    const name = this._config.title || model.title || tr(hass, 'title');
    const label = esc(tr(hass, this._zoomed ? 'collapse' : 'expand'));
    const zoom = this.constructor.mini ? `<button class="zoom" title="${label}" aria-label="${label}" aria-expanded="${Boolean(this._zoomed)}" data-k="zoom">${icon(this._zoomed ? 'arrow-collapse' : 'arrow-expand')}</button>` : '';
    return `<div class="banner ${model.level}${night ? ' night' : ''}${(model.flags || []).map((flag) => ` f-${flag}`).join('')}"><svg class="gnd" viewBox="0 0 520 10" aria-hidden="true">${[0, -520, -1040].map((x) => `<g transform="translate(${x} 0)">${groundSvg(night)}</g>`).join('')}</svg><svg class="scene" viewBox="0 0 520 80" aria-hidden="true">${sceneSvg(night, (model.flags || []).includes('rain'))}</svg>
      <div class="head"><div class="badge">${icon(BADGE)}</div><div class="tt"><div class="trow"><div class="title">${esc(name)}</div><span class="bpill" title="${esc(model.status)}" aria-label="${esc(model.status)}"><span class="bdot"></span><span class="bpt">${esc(model.status)}</span></span></div>${model.sub ? `<div class="subt" title="${esc(model.sub)}">${esc(model.sub)}</div>` : ''}</div></div>${zoom}</div>`;
  }

  _bind(active) {
    const root = this.shadowRoot;
    for (const el of root.querySelectorAll?.('[data-act]') || []) el.addEventListener('click', (event) => this._act(el.dataset.act, el.dataset.arg, el, event));
    root.querySelector?.('.zoom')?.addEventListener('click', () => {
      this._zoomed = !this._zoomed;
      this._show({});
    });
    root.querySelector?.('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      this._act('submit', event.target.dataset.form, event.target, event);
    });
    if (active) root.querySelector?.(`[data-k="${CSS.escape(active)}"]`)?.focus({ preventScroll: true });
  }

  _act(name, arg, el, event) {
    if (name === 'more') this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: arg } }));
    else if (name === 'back') this._show({});
    else if (name === 'open') this._show(this._ui.open === arg ? {} : { open: arg });
    else cardAct(this, name, arg, el, event);
  }
}

export class CommuteMiniCard extends CommuteCard {
  static mini = true;
}
