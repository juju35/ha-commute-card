// Card tests: the bundle runs in a VM with minimal DOM stand-ins, then its rendered HTML is checked.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { source as SOURCE } from './source.mjs';

function load() {
  const registry = new Map();
  class HTMLElement {
    attachShadow() {
      this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
      return this.shadowRoot;
    }
    dispatchEvent() {}
  }
  const context = {
    HTMLElement,
    CustomEvent: class {},
    customElements: { define: (name, cls) => registry.set(name, cls), get: (name) => registry.get(name) },
    document: { addEventListener() {}, removeEventListener() {}, createElement: () => ({ addEventListener() {} }) },
    console: { info() {} },
    getComputedStyle: () => ({}),
    Intl,
    Date,
    setInterval: () => 0,
    clearInterval() {},
    CSS: { escape: (s) => s },
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(SOURCE, context);
  return { context, registry };
}

import { MODES, mockHass, NOW, PARK_RIDE } from '../scripts/screenshots/mock.mjs';

const T = 60000;
const CONFIG = { modes: MODES, range: 'sensor.car_range' };
const hass = (states = {}, { language = 'en', dark = false } = {}) => {
  const h = mockHass({ dark });
  return { ...h, locale: { ...h.locale, language }, states: { ...h.states, ...states } };
};
// The card's clock stands at the mock's NOW, or `later` minutes after.
function render(h, { type = 'commute-card', config = {}, later = 0, forecast } = {}) {
  const { context, registry } = load();
  vm.runInContext(`Date.now = () => ${NOW + later * T}`, context);
  const card = new (registry.get(type))();
  card.setConfig({ ...CONFIG, ...config });
  card._forecast = forecast;
  card.hass = h;
  card.context = context;
  return card;
}
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, '');
const status = (card) => html(card).match(/class="banner (\w+).*?class="bpill" title="([^"]*)"/s).slice(1);

test('every language has every string, with the same placeholders', () => {
  const strings = vm.runInContext('STRINGS', load().context);
  const keys = Object.keys(strings.en).sort();
  for (const lang of ['fr', 'de', 'es', 'it', 'nl', 'pt', 'pl', 'sr', 'sr-Latn', 'ro', 'da', 'sv', 'bg', 'ru', 'uk', 'hu', 'sk', 'cs', 'sl', 'lv', 'el']) {
    assert.deepEqual(Object.keys(strings[lang]).sort(), keys, lang);
    for (const key of keys) {
      assert.ok(strings[lang][key].trim(), `${lang}.${key}`);
      assert.deepEqual((strings[lang][key].match(/\{\w+\}/g) || []).sort(), (strings.en[key].match(/\{\w+\}/g) || []).sort(), `${lang}.${key}`);
    }
  }
});

test('both cards are offered in the card picker, with a preview', () => {
  const { context } = load();
  assert.deepEqual(JSON.parse(JSON.stringify(context.customCards.map((card) => [card.type, card.preview]))), [['commute-card', true], ['commute-mini-card', true]]);
});

test('charter: no filled button', () => {
  const styles = vm.runInContext('STYLES', load().context);
  for (const [, selector, body] of styles.matchAll(/([^{}]*\.bt[^{}]*)\{([^}]*)\}/g)) if (!/:hover/.test(selector)) assert.doesNotMatch(body, /background(-color)?:(?!\s*(none|transparent))/, selector);
});

test('no entity yet, a title of your own, night with a dark theme or forced', () => {
  assert.match(html(render({ states: {}, entities: {} }, { config: { modes: undefined } })), /class="hint"/);
  assert.match(html(render(hass(), { config: { title: '<b>Mine</b>' } })), /&lt;b&gt;Mine/);
  assert.match(html(render(hass({}, { dark: true }))), /class="banner [^"]*night/);
  assert.doesNotMatch(html(render(hass({}, { dark: true }), { config: { illustration_theme: 'day' } })), /class="banner [^"]*night/);
});

test('mini card: zoomed it is the full card, folded again by a click elsewhere', () => {
  const card = render(hass(), { type: 'commute-mini-card' });
  assert.doesNotMatch(html(card), /class="(?:bod|list)"/);
  card._zoomed = true;
  card._show({});
  assert.match(html(card), /class="(?:bod|list)"/);
  card._onOutside({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /class="(?:bod|list)"/);
});

test('another entity of the home does not redraw the card, one of its own does', () => {
  const first = hass();
  const card = render(first);
  card._sig = 'kept';
  card.hass = { ...first, states: { ...first.states, 'light.kitchen': { state: 'on', attributes: {} } } };
  assert.equal(card._sig, 'kept');
  const id = Object.keys(first.states)[0];
  card.hass = { ...first, states: { ...first.states, [id]: { ...first.states[id] } } };
  assert.notEqual(card._sig, 'kept');
});

test('the editor names every field, and keeps the YAML minimal', () => {
  const { context, registry } = load();
  const strings = vm.runInContext('STRINGS', context);
  const editor = new (registry.get('commute-card-editor'))();
  let form;
  context.document.createElement = (tag) => {
    const element = { listeners: {}, addEventListener(type, handler) { this.listeners[type] = handler; } };
    if (tag === 'ha-form') form = element;
    return element;
  };
  editor.appendChild = () => {};
  let sent;
  context.CustomEvent = class { constructor(_type, init) { sent = init.detail.config; } };
  editor.setConfig({ type: 'custom:commute-card' });
  editor.hass = hass();
  const names = (schema) => schema.flatMap((field) => (field.schema ? names(field.schema) : [field.name]));
  for (const name of names(form.schema)) assert.ok(strings.en[`ed_${name}`], name);
  form.listeners['value-changed']({ detail: { value: { ...form.data, title: '' } } });
  assert.deepEqual(JSON.parse(JSON.stringify(sent)), { type: 'custom:commute-card' });
});

test('counts back from the time to arrive: the first way on time, its countdown, every way in a row', () => {
  const card = render(hass());
  assert.deepEqual(status(card), ['in', 'Leave at 08:22']);
  const h = html(card);
  assert.match(h, /Arrive at 09:00 · 5 min margin/);
  assert.match(h, /Leave in<\/span><span class="xl ctx">19 min<\/span><span class="nm">Car · 08:22/);
  assert.match(h, /Eastern ring road · 9\.6 km · \+6 min of traffic.*08:22.*arrive 08:55/s);
  // The 8:15 bus: five minutes on foot before, nine after.
  assert.match(h, /Public transport C4.*08:15 \(real time\) · 2 min delay.*08:10.*arrive 08:52/s);
  assert.match(h, /Bike.*08:24.*arrive 08:55/s);
  assert.match(h, /312 km/);
});

test('amber under ten minutes, red when it is time; late, the first to arrive', () => {
  assert.deepEqual(status(render(hass(), { later: 10 })), ['wa', 'Leave at 08:22']);
  assert.deepEqual(status(render(hass(), { config: { modes: [MODES[0]] }, later: 19 })), ['al', 'Leave now']);
  // Inside the margin: still on time.
  assert.doesNotMatch(html(render(hass(), { config: { modes: [MODES[0]] }, later: 22 })), /min late/);
  const late = html(render(hass(), { config: { modes: [MODES[0]] }, later: 30 }));
  assert.match(late, /6 min late/);
  assert.match(late, /Too late/);
});

test('a late favourite leaves its place to the next way on time', () => {
  const card = render(hass({ 'sensor.home_to_work': { state: '70', attributes: {} } }));
  assert.match(html(card), /class="nm">Public transport C4 · 08:10/);
  // The late one goes last.
  assert.ok(html(card).lastIndexOf('>Car<') > html(card).lastIndexOf('>Bike<'));
});

test('the next day once the time is well past, and across the change of hour', () => {
  assert.match(html(render(hass(), { later: 90 })), /Thursday.*08:22/s);
  const { context } = render(hass());
  const arrival = (now, value = '09:00') => vm.runInContext(`arrival({ locale: {}, config: { time_zone: 'Europe/Paris' }, states: {} }, ${JSON.stringify(value)}, ${Date.parse(now)})`, context);
  assert.equal(arrival('2026-12-16T09:20:00+01:00'), Date.parse('2026-12-16T09:00:00+01:00'));
  assert.equal(arrival('2026-12-16T09:40:00+01:00'), Date.parse('2026-12-17T09:00:00+01:00'));
  assert.equal(arrival('2026-03-28T20:00:00+01:00'), Date.parse('2026-03-29T09:00:00+02:00'));
  assert.equal(arrival('2026-10-24T20:00:00+02:00'), Date.parse('2026-10-25T09:00:00+01:00'));
  // Unquoted in YAML: minutes since midnight.
  assert.equal(arrival('2026-12-16T08:00:00+01:00', 540), Date.parse('2026-12-16T09:00:00+01:00'));
});

test('the time to arrive from an entity: a helper, a timestamp, a calendar', () => {
  const at = (id, state, attributes = {}) => status(render(hass({ [id]: { state, attributes } }), { config: { arrive: id, modes: [MODES[0]] } }))[1];
  assert.equal(at('input_datetime.work', '09:30:00'), 'Leave at 08:52');
  assert.equal(at('input_datetime.work', '2026-12-16 09:30:00'), 'Leave at 08:52');
  assert.equal(at('sensor.alarm', '2026-12-16T08:30:00+00:00'), 'Leave at 08:52');
  assert.equal(at('calendar.work', 'off', { start_time: '2026-12-16 09:30:00' }), 'Leave at 08:52');
  assert.equal(at('sensor.alarm', 'unavailable'), 'No data');
});

test('departures: another line, plain times, a timetable that stops too early', () => {
  const stop = (attributes, state = 'x') => html(render(hass({ 'sensor.old_mill_stop': { state, attributes } }), { config: { modes: [MODES[1]] } }));
  const at = (time) => `2026-12-16T${time}:00+01:00`;
  assert.match(stop({ departures: [{ line: 'C4', departure: at('08:12') }, { line: 'B', departure: at('08:16') }] }), /C4 · 08:07/);
  assert.match(stop({ next_departures: [at('08:14'), at('08:30')] }), /C4 · 08:09/);
  assert.match(stop({}, at('08:13')), /C4 · 08:08/);
  // Nothing known: counted backwards.
  assert.match(stop({ departures: [] }, 'unknown'), /estimated/);
  // Every bus left is too late.
  assert.match(stop({ departures: [{ line: 'C4', departure: at('08:40') }] }), /17 min late/);
});

test('a sensor in hours or without data; no sensor at all', () => {
  assert.match(html(render(hass({ 'sensor.home_to_work': { state: '0.5', attributes: { unit_of_measurement: 'h' } } }), { config: { modes: [MODES[0]] } })), /Car · 08:25/);
  const h = html(render(hass({ 'sensor.home_to_work': { state: 'unavailable', attributes: {} } })));
  assert.match(h, />Car<\/span><span class="pl na"><span>No data/);
  assert.match(html(render({ ...hass(), entities: {} }, { config: { modes: undefined } })), /Choose a travel time sensor/);
});

test('the simple options of the editor, or the first travel time found', () => {
  const flat = { modes: undefined, car: 'sensor.home_to_work', transit: 'sensor.old_mill_stop', ride: 28, walk_to_stop: 5, walk_from_stop: 9 };
  assert.match(html(render(hass(), { config: flat })), /Public transport C4.*08:10/s);
  assert.match(html(render(hass(), { config: { modes: undefined } })), /Car · 08:22/);
});

test('rain: in the timeline, on the way by bike, over the town', () => {
  const forecast = [{ datetime: '2026-12-16T08:00:00+01:00', precipitation: 1 }, { datetime: '2026-12-16T09:00:00+01:00', precipitation: 0 }];
  const wet = html(render(hass(), { forecast }));
  assert.match(wet, /f-rain/);
  assert.match(wet, /class="wet"/);
  assert.match(wet, /7\.8 km · rain on the way/);
  const dry = html(render(hass(), { forecast: [{ datetime: '2026-12-16T08:00:00+01:00', precipitation: 0, condition: 'rainy' }] }));
  assert.doesNotMatch(dry, /f-rain|class="wet"/);
});

test('the forecast is subscribed to once, and left with the page', async () => {
  const h = hass();
  let [on, off] = [0, 0];
  h.connection = { subscribeMessage: async () => {
    on++;
    return () => off++;
  } };
  const card = render(h, { config: { weather: 'weather.home' } });
  card.isConnected = true;
  card.connectedCallback();
  card._render();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual([on, off], [1, 0]);
  card.isConnected = false;
  card.disconnectedCallback();
  assert.deepEqual([on, off], [1, 1]);
});

test('names and colours of the configuration are escaped', () => {
  const h = html(render(hass(), { config: { modes: [{ ...MODES[0], name: '<img src=x>', color: '"><script>', icon: 'mdi:"><b>' }] } }));
  assert.doesNotMatch(h, /<img|<script>|<b>[^\d]/);
});

test('timeline: false leaves the countdown and the list', () => {
  assert.doesNotMatch(html(render(hass(), { config: { timeline: false } })), /class="line"/);
});

const PARK = { modes: [PARK_RIDE, ...MODES] };
const lot = (state, attributes = { capacity: 300 }) => hass({ 'sensor.north_gate_spaces': { state, attributes } });

test('park and ride: the drive, the free spaces, the metro and the walks', () => {
  const h = html(render(hass(), { config: PARK }));
  // 12 min by car, 4 on foot, the 8:33 metro for 14 min, 6 on foot.
  assert.match(h, /Leave in<\/span><span class="xl ctx">14 min<\/span><span class="nm">P\+R North Gate · 08:17/);
  assert.match(h, /<b>36 min<\/b>/);
  assert.match(h, /line A at 08:33 \(real time\).*142 free of 300.*08:17.*arrive 08:53/s);
  assert.equal(h.match(/<i class="on">/g).length, 3);
  assert.match(h, /data-arg="sensor\.north_gate_spaces"/);
  assert.match(html(render(hass(), { config: PARK, type: 'commute-mini-card' })), /08:17<\/span><span class="pl ok"><span>142 free/);
});

test('park and ride: amber when little is left, the next way when full or closed', () => {
  const low = html(render(lot('18'), { config: PARK }));
  assert.match(low, /P\+R · 08:17/);
  assert.match(low, /row wrap wa".*18 free of 300/s);
  for (const [state, attributes, word] of [['0', { capacity: 300 }, 'Full'], ['20', { capacity: 300, open: false }, 'Closed'], ['unknown', { open: false }, 'Closed']]) {
    const h = html(render(lot(state, attributes), { config: PARK }));
    assert.match(h, /class="nm">Car · 08:22/, word);
    assert.match(h, new RegExp(`class="row wrap al"[^>]*>(?:<span class="segs">(?:<i></i>){6}</span>)?<span[^>]*>${word}<`));
    // It goes last.
    assert.ok(h.lastIndexOf('>P+R<') > h.lastIndexOf('>Bike<'), word);
  }
  // Nowhere else to go: the card says why.
  const alone = render(lot('0'), { config: { modes: [PARK_RIDE] } });
  assert.deepEqual(status(alone), ['al', 'Full']);
  assert.match(html(alone), /<span class="sm">Full<\/span><span class="xl ctx">08:17/);
});

test('park and ride: a car park full or closed now does not rule out the trip of tomorrow', () => {
  for (const attributes of [{ capacity: 300 }, { capacity: 300, open: false }]) {
    const h = html(render(lot('0', attributes), { config: PARK, later: 120 }));
    assert.match(h, /class="nm">P\+R</);
    assert.doesNotMatch(h, /class="segs"|Full|Closed/);
  }
});

test('park and ride: a car park that was full comes back from three free spaces, not at the first one', () => {
  const card = render(lot('0'), { config: PARK });
  const next = (state) => {
    card.hass = lot(state);
    return html(card).match(/class="xl ctx">[^<]*<\/span><span class="nm">([^<]*)/)[1];
  };
  assert.equal(next('1'), 'Car · 08:22');
  // Its spaces are told all the same.
  assert.match(html(card), /1 free of 300/);
  assert.equal(next('0'), 'Car · 08:22');
  assert.equal(next('2'), 'Car · 08:22');
  assert.equal(next('3'), 'P+R · 08:17');
  // Never full since: its last spaces count.
  assert.equal(next('1'), 'P+R · 08:17');
});

test('park and ride: the traffic is the one of the drive', () => {
  const traffic = (typical) => html(render(hass(), { config: { modes: [{ ...PARK_RIDE, typical }] } }));
  assert.match(traffic(9), /\+3 min of traffic/);
  assert.doesNotMatch(traffic(12), /of traffic/);
});

test('park and ride: an outage of the car park is not a full one; no drive, no way', () => {
  const h = html(render(lot('unavailable'), { config: PARK }));
  assert.match(h, /P\+R · 08:17/);
  assert.doesNotMatch(h, /class="segs"|free|Full/);
  // Without its capacity: the number alone.
  const bare = html(render(lot('42', {}), { config: PARK }));
  assert.match(bare, />42 free</);
  assert.doesNotMatch(bare, /class="segs"/);
  assert.match(html(render(hass({ 'sensor.home_to_north_gate': { state: 'unavailable', attributes: {} } }), { config: PARK })), />P\+R North Gate<\/span><span class="pl na"><span>No data/);
});

test('park and ride: a metro that leaves before the car can be parked is not taken', () => {
  // 8:25: the drive and the walk lead to the platform at 8:41 at the earliest.
  assert.match(html(render(hass(), { config: { modes: [PARK_RIDE] }, later: 22 })), /line A at 08:41/);
});

test('mini card: the time of each way, and the rain', () => {
  const h = html(render(hass(), { type: 'commute-mini-card', forecast: [{ datetime: '2026-12-16T08:30:00+01:00', precipitation: 1 }] }));
  assert.match(h, /08:22.*08:10.*08:24.*Rain at 08:30/s);
});

test('a bus without a timetable, too late to be on time, leaves now', () => {
  const modes = [{ type: 'transit', entity: 'sensor.none', ride: 28, walk_before: 5 }];
  const card = render(hass(), { config: { modes, arrive: '09:00' }, later: 40 });
  assert.match(html(card), /class="hour">08:43<.*arrive 09:16/s);
  assert.match(html(card), /16 min late/);
});

test('a refused forecast is asked for again a minute later, once', async () => {
  const card = render(hass(), { config: { weather: 'weather.home' } });
  let asked = 0;
  const refuse = async () => {
    asked++;
    throw new Error('not ready');
  };
  card._hass = { ...card._hass, connection: { subscribeMessage: refuse } };
  card.isConnected = true;
  const draw = async (later) => {
    vm.runInContext(`Date.now = () => ${NOW + later * T}`, card.context);
    card._render();
    await new Promise(setImmediate);
  };
  for (const later of [0, 0.5, 0.9]) await draw(later);
  assert.equal(asked, 1);
  await draw(1);
  assert.equal(asked, 2);
});

test('the header: with and without rain, by day and by night', () => {
  const { context } = load();
  const draw = (night, rain) => vm.runInContext(`sceneSvg(${night}, ${rain})`, context);
  const all = [draw(false, false), draw(false, true), draw(true, false), draw(true, true)];
  assert.equal(new Set(all).size, 4);
  // No id nor text in the drawing: several cards share a page, and no line of the network is made up.
  for (const svg of all) assert.doesNotMatch(svg, / id="|<text|NaN|undefined/);
  assert.deepEqual(all.map((svg) => /class="drop"/.test(svg)), [false, true, false, true]);
});
