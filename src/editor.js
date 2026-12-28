import { tr } from "./helpers.js";
import { DEFAULTS } from "./model.js";
import { cmPickers } from "./car-picker.js";

// ── Editor ───────────────────────────────────────────────────────────────────
export class CommuteCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  _update() {
    const hass = this._hass;
    if (!hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (field) => tr(this._hass, `ed_${field.name}`);
      this._form.addEventListener('value-changed', (event) => {
        const config = { ...event.detail.value };
        // A minimal YAML: nothing empty, nothing left at its default.
        for (const [key, value] of Object.entries(config)) if (value === '' || value == null || DEFAULTS[key] === value) delete config[key];
        this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
      });
      this.appendChild(this._form);
    }
    const themes = ['auto', 'day', 'night'].map((value) => ({ value, label: tr(hass, `ed_${value}`) }));
    this._form.hass = hass;
    this._form.schema = [
      ...editorFields(hass),
      { name: 'title', selector: { text: {} } },
      { name: 'illustration_theme', selector: { select: { mode: 'dropdown', options: themes } } },
    ];
    this._form.data = { ...DEFAULTS, ...this._config };
    // The car parked in the header: `model` in the YAML, `car` is the travel time by car.
    const { model, paint, ...rest } = this._config;
    const write = (value) => ({ ...rest, ...(value.car && { model: value.car }), ...(value.paint && { paint: value.paint }) });
    cmPickers(this, [{ value: model ? { car: model, ...(paint != null && { paint }) } : {}, write }], (key, vars) => tr(hass, key, vars), hass.locale?.language || hass.language);
  }
}
