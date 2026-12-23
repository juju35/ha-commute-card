import { pickerDefine } from "./card-picker.js";

// ── Registration ─────────────────────────────────────────────────────────────
function register(type, Card, name, description) {
  if (customElements.get(type)) return;
  pickerDefine(type, Card);
  window.customCards = window.customCards || [];
  window.customCards.push({ type, name, description, preview: true, documentationURL: 'https://github.com/juju35/ha-commute-card' });
}
register('commute-card', CommuteCard, 'Commute Card', 'When to leave, by car, public transport, bike or on foot, with the traffic, the next departures and the rain');
register('commute-mini-card', CommuteMiniCard, 'Commute Mini Card', 'When to leave on one line, with a zoom to the full card');
if (!customElements.get('commute-card-editor')) customElements.define('commute-card-editor', CommuteCardEditor);
console.info(`%c COMMUTE-CARD %c v${VERSION} `, 'background:#1565c0;color:#fff;font-weight:700', '');
