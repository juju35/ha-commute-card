import { STRINGS } from "./i18n/strings.js";
import { ICONS } from "./core.js";

// ── Helpers ──────────────────────────────────────────────────────────────────
export const LANGUAGES = Object.keys(STRINGS);

export function cardLanguage(hass) {
  const language = hass?.locale?.language || hass?.language || 'en';
  const base = language.split('-')[0];
  return STRINGS[language] ? language : LANGUAGES.includes(base) ? base : 'en';
}

export function tr(hass, key, vars = {}) {
  const text = STRINGS[cardLanguage(hass)][key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export const icon = (name) => (ICONS[name] ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>` : `<ha-icon icon="mdi:${esc(name)}"></ha-icon>`);

// ── Numbers and dates ────────────────────────────────────────────────────────
// Bare "pt" is Brazilian for Intl, European Portuguese for Home Assistant.
export const locale = (hass) => (cardLanguage(hass) === 'pt' ? 'pt-PT' : cardLanguage(hass));

export function fmt(hass, value, digits = 0) {
  return new Intl.NumberFormat(locale(hass), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

export function zone(hass) {
  return hass?.locale?.time_zone === 'local' ? undefined : hass?.config?.time_zone;
}

export const known = (state) => Boolean(state) && !['unknown', 'unavailable'].includes(state.state);
export const numeric = (state) => (known(state) && Number.isFinite(Number(state.state)) ? Number(state.state) : null);

// ── Pieces ───────────────────────────────────────────────────────────────────
export const tag = (text, level = 'na') => `<span class="pl ${level}"><span>${esc(text)}</span></span>`;
export const disc = (name, level = 'na', dot = false) => `<span class="ci ${level}">${icon(name)}${dot ? '<b></b>' : ''}</span>`;
export const act = (name, arg = '') => `data-act="${name}" data-arg="${esc(arg)}" data-k="${esc(`${name}-${arg}`)}"`;
