import { known, locale, numeric, tr, } from "./helpers.js";

// ── The trip ─────────────────────────────────────────────────────────────────
export const MINUTE = 60000;
export const DAY = 24 * 60 * MINUTE;
// Under this many minutes before leaving, the card turns amber.
export const SOON = 10;
// The free spaces of a car park only count this many minutes before leaving: full or closed now says nothing of tomorrow.
export const PARKING_AHEAD = 60;
// Once full, a car park is proposed again from this many free spaces: the card does not go back and forth around zero.
export const FREE_AGAIN = 3;
// The ways of travelling: their pictogram, colour in the timeline and level at rest.
export const KINDS = { car: ['car', '#1565c0', 'in'], transit: ['bus', '#0e7a72', 'ok'], park_ride: ['parking', '#0e7a72', 'in'], bike: ['bike', '#4b6b2f', 'na'], walk: ['walk', '#6b7278', 'na'] };
export const TRAVEL = ['waze_travel_time', 'google_travel_time', 'here_travel_time'];
export const RAINY = ['rainy', 'pouring', 'lightning-rainy', 'snowy-rainy', 'hail', 'snowy'];

export const DEFAULTS = { illustration_theme: 'auto', animations: true, margin: 5, arrive: '09:00', timeline: true };

export const zoneOf = (hass) => (hass?.locale?.time_zone === 'local' ? undefined : hass?.config?.time_zone);
export const clock = (hass, ms) => new Intl.DateTimeFormat(locale(hass), { hour: 'numeric', minute: '2-digit', timeZone: zoneOf(hass), ...(hass?.locale?.time_format === '24' ? { hourCycle: 'h23' } : hass?.locale?.time_format === '12' ? { hour12: true } : {}) }).format(ms);

/** The year, month, day, hour and minute read on the home's clock. */
export function wall(hass, ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zoneOf(hass), year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(ms).map((p) => [p.type, Number(p.value)]));
  return [parts.year, parts.month, parts.day, parts.hour, parts.minute];
}

/** The moment the home's clock shows this. Found in two steps: the zone's offset can change in between. */
export function moment(hass, [y, mo, d, h, mi]) {
  const want = Date.UTC(y, mo - 1, d, h, mi);
  let ms = want;
  for (let i = 0; i < 2; i++) {
    const [a, b, c, e, f] = wall(hass, ms);
    ms += want - Date.UTC(a, b - 1, c, e, f);
  }
  return ms;
}

/** When to arrive: a time of the day (the next one to come), or an entity that holds a time, a date or an event. */
export function arrival(hass, value, now) {
  let text = String(value ?? '');
  if (/^[a-z_]+\.\w+$/.test(text)) {
    const state = hass.states?.[text];
    if (!known(state)) return null;
    text = text.startsWith('calendar.') ? String(state.attributes?.start_time || '') : state.state;
  }
  // YAML reads 9:00 as a number of minutes, or of seconds.
  if (/^\d{3,5}$/.test(text)) text = Number(text) < 1440 ? `${Math.floor(text / 60)}:${text % 60}` : `${Math.floor(text / 3600)}:${Math.floor((text % 3600) / 60)}`;
  const time = /^(\d{1,2}):(\d{1,2})(:\d{2})?$/.exec(text);
  if (time) {
    const today = wall(hass, now).slice(0, 3);
    const at = moment(hass, [...today, Number(time[1]), Number(time[2])]);
    // Past: tomorrow's. Half an hour late is still today's trip.
    if (at + 30 * MINUTE >= now) return at;
    const next = wall(hass, at + DAY).slice(0, 3);
    return moment(hass, [...next, Number(time[1]), Number(time[2])]);
  }
  const local = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(:\d{2})?$/.exec(text);
  const ms = local ? moment(hass, local.slice(1, 6).map(Number)) : Date.parse(text);
  return Number.isFinite(ms) ? ms : null;
}

/** The ways to go: the list `modes`, else the simple options of the editor, else the travel times found in the home. */
export function modesOf(hass, config) {
  if (Array.isArray(config.modes) && config.modes.length) return config.modes.filter((m) => m && KINDS[m.type]);
  const modes = [];
  if (config.car) modes.push({ type: 'car', entity: config.car });
  if (config.transit) modes.push({ type: 'transit', entity: config.transit, ride: config.ride, walk_before: config.walk_to_stop, walk_after: config.walk_from_stop });
  for (const type of ['bike', 'walk']) if (config[type]) modes.push({ type, entity: config[type] });
  if (modes.length) return modes;
  const found = Object.values(hass.entities || {}).find((e) => TRAVEL.includes(e.platform) && hass.states?.[e.entity_id]);
  return found ? [{ type: 'car', entity: found.entity_id }] : [];
}

/** A length in minutes: a number, or an entity that measures one. */
export function minutes(hass, value) {
  if (value == null || value === '') return null;
  if (Number.isFinite(Number(value))) return Number(value);
  const state = hass.states?.[value];
  const n = numeric(state);
  if (n == null) return null;
  return n * ({ s: 1 / 60, h: 60, d: 1440 }[state.attributes?.unit_of_measurement] ?? 1);
}

/** The departures an entity knows: a list of them in its attributes, or the one its state is. */
export function departures(state, line) {
  const a = state?.attributes || {};
  const rows = [a.departures, a.next_departures].find(Array.isArray) || [];
  const all = rows
    .map((row) => (typeof row === 'string' ? { at: Date.parse(row) } : { at: Date.parse(row?.departure ?? row?.time ?? row?.expected), line: row?.line, delay: Number(row?.delay) || 0, realtime: row?.realtime === true }))
    .filter((d) => Number.isFinite(d.at) && (!line || d.line == null || String(d.line) === String(line)));
  if (!all.length && known(state) && Number.isFinite(Date.parse(state.state)) && /\d{4}-/.test(state.state)) all.push({ at: Date.parse(state.state), line: a.line, delay: Number(a.delay) || 0, realtime: a.realtime === true });
  return all.sort((x, y) => x.at - y.at);
}

/** The ways whose departures are on a timetable. */
export const boards = (mode) => mode.type === 'transit' || mode.type === 'park_ride';

/** The free spaces of a car park: null when its sensor says nothing, so that an outage never passes for a full one. */
export function carPark(state) {
  const closed = state?.attributes?.open === false && state.state !== 'unavailable';
  const free = numeric(state);
  if (free == null && !closed) return null;
  const total = Math.max(0, Number(state.attributes?.capacity) || 0);
  const full = closed || free <= 0;
  return { free, total, closed, full, level: full ? 'al' : free < (total ? total * 0.1 : 10) ? 'wa' : 'ok' };
}

/** Marks the car parks that were full and have hardly any space again; the card remembers them (`seen`) while it is on the page. */
export function holdFull(options, seen) {
  for (const { parking, park } of options) {
    if (!parking) continue;
    if (park?.full) seen.add(parking);
    else if (!park || park.free >= FREE_AGAIN) seen.delete(parking);
    else park.held = seen.has(parking);
  }
}

/** A car park that leads nowhere for now. */
export const noSpace = (o) => Boolean(o.park?.full || o.park?.held);

/** One way to go: when to leave at the latest, when it arrives, its parts, and how late it is. */
export function option(hass, mode, i, now, deadline, margin) {
  const target = deadline - margin * MINUTE;
  const state = hass.states?.[mode.entity];
  const out = { ...mode, i, entity: typeof mode.entity === 'string' ? mode.entity : null, parts: [] };
  const before = (minutes(hass, mode.walk_before) || 0) * MINUTE;
  const after = (minutes(hass, mode.walk_after) || 0) * MINUTE;
  const ride = minutes(hass, boards(mode) ? mode.ride : (mode.duration ?? mode.entity));
  // Park and ride: the drive to the car park comes first.
  const road = mode.type === 'park_ride' ? minutes(hass, mode.car) : 0;
  if (ride == null || road == null) return { ...out, missing: true };
  const drive = Math.round(road) * MINUTE;
  const length = Math.round(ride) * MINUTE;
  let start = target - after - length;
  if (boards(mode)) {
    const list = departures(state, mode.line);
    out.lines = mode.line || list[0]?.line || '';
    const open = list.filter((d) => d.at - before - drive >= now - MINUTE);
    const fits = open.filter((d) => d.at <= start);
    // The timetable known stops before the right one (the evening before): counted backwards instead.
    const short = !list.length || (list.at(-1).at < start - 30 * MINUTE && !open.some((d) => d.at > start));
    const chosen = short ? null : fits.at(-1) || open[0];
    if (chosen) {
      start = chosen.at;
      Object.assign(out, { realtime: chosen.realtime, delay: chosen.delay, line: chosen.line ?? mode.line });
    } else out.estimated = true;
  }
  // Counted backwards from the arrival, and too late for it: from now on. A known departure keeps its time.
  if ((!boards(mode) || out.estimated) && start - before - drive < now) start = now + before + drive;
  const leave = start - before - drive;
  const end = start + length + after;
  const color = KINDS[mode.type][1];
  if (mode.type === 'park_ride') {
    out.parked = leave + drive;
    if (leave - now <= PARKING_AHEAD * MINUTE) out.park = carPark(hass.states?.[mode.parking]);
    out.parts.push([leave, out.parked, KINDS.car[1], 'drive']);
  }
  if (before) out.parts.push([leave + drive, start, KINDS.walk[1], '']);
  out.parts.push([start, start + length, mode.color && /^#[0-9a-f]{3,8}$/i.test(mode.color) ? mode.color : color, 'ride']);
  if (after) out.parts.push([start + length, end, KINDS.walk[1], '']);
  const typical = minutes(hass, mode.typical);
  return { ...out, leave, arrive: end, minutes: mode.type === 'park_ride' ? Math.round((end - leave) / MINUTE) : Math.round(ride), late: Math.max(0, Math.round((end - deadline) / MINUTE)), traffic: typical == null ? 0 : Math.round((mode.type === 'park_ride' ? road : ride) - typical), distance: state?.attributes?.distance };
}

/** Where rain is forecast, as [from, to]. */
export function rainWindows(forecast) {
  const hours = (forecast || []).map((f) => [Date.parse(f.datetime), Number(f.precipitation) > 0 || (f.precipitation == null && RAINY.includes(f.condition))]).filter(([at]) => Number.isFinite(at));
  const windows = [];
  hours.forEach(([at, wet], i) => {
    if (!wet) return;
    const to = hours[i + 1]?.[0] ?? at + 60 * MINUTE;
    if (windows.at(-1)?.[1] === at) windows.at(-1)[1] = to;
    else windows.push([at, to]);
  });
  return windows;
}

export const crosses = (windows, from, to) => windows.some(([a, b]) => a < to && b > from);

export function cardModel(hass, config, card) {
  const now = Date.now();
  const modes = modesOf(hass, config);
  const margin = Math.max(0, Number(config.margin ?? DEFAULTS.margin) || 0);
  const wanted = config.arrive ?? DEFAULTS.arrive;
  const deadline = arrival(hass, wanted, now);
  const ids = [wanted, config.weather, config.range, ...modes.flatMap((m) => [m.entity, m.car, m.parking, m.duration, m.ride, m.typical, m.walk_before, m.walk_after])].filter((v) => typeof v === 'string' && v.includes('.'));
  const base = { ids, now, margin, deadline, options: [], flags: [], level: 'na', status: '—', sub: '' };
  if (!modes.length) return { ...base, empty: true };
  if (deadline == null) return { ...base, status: tr(hass, 'no_data') };
  const all = modes.map((mode, i) => option(hass, mode, i, now, deadline, margin));
  const options = all.filter((o) => !o.missing);
  if (card) holdFull(options, (card._wasFull ??= new Set()));
  // The first way of the list that is on time; else the one that arrives first. A full car park leads nowhere.
  const possible = options.filter((o) => !noSpace(o));
  const best = possible.find((o) => !o.late) || [...(possible.length ? possible : options)].sort((a, b) => a.arrive - b.arrive)[0];
  const rain = rainWindows(card?._forecast);
  const wait = best ? Math.round((best.leave - now) / MINUTE) : 0;
  const range = hass.states?.[config.range];
  const wet = best && crosses(rain, Math.min(...options.map((o) => o.leave)), deadline);
  return {
    ...base,
    options: [...options].sort((a, b) => Boolean(a.late || noSpace(a)) - Boolean(b.late || noSpace(b))),
    missing: all.filter((o) => o.missing),
    best,
    rain,
    wait,
    // More than half a day away: the day is said too.
    far: best && best.leave - now > DAY / 2,
    range: known(range) ? formatState(hass, range) : '',
    flags: wet ? ['rain'] : [],
    level: !best ? 'na' : best.late || best.park?.full || wait <= 0 ? 'al' : wait <= SOON ? 'wa' : 'in',
    status: !best ? tr(hass, 'no_data') : best.park?.full ? tr(hass, best.park.closed ? 'closed' : 'full') : wait <= 0 ? tr(hass, 'leave_now') : tr(hass, 'leave_at', { t: clock(hass, best.leave) }),
    sub: [tr(hass, 'arrive_at', { t: clock(hass, deadline) }), margin && tr(hass, 'margin', { n: margin })].filter(Boolean).join(' · '),
  };
}

export function formatState(hass, state) {
  try {
    if (typeof hass.formatEntityState === 'function') return hass.formatEntityState(state);
  } catch {
    // The bare state below.
  }
  return [state.state, state.attributes?.unit_of_measurement].filter(Boolean).join(' ');
}

/** The hourly forecast of the weather entity, subscribed to while the card is on the page. */
export function cardSync(card) {
  const entity = card._config?.weather;
  const connection = card._hass?.connection;
  if (card._weather === entity || !connection?.subscribeMessage || Date.now() < (card._retry || 0)) return;
  cardLeave(card);
  card._weather = entity;
  if (!entity) return;
  const token = {};
  card._token = token;
  connection
    .subscribeMessage(
      (event) => {
        if (card._token !== token) return;
        card._forecast = event?.forecast;
        card._render();
      },
      { type: 'weather/subscribe_forecast', forecast_type: 'hourly', entity_id: entity },
    )
    .then(
      (unsubscribe) => {
        if (card._token === token) card._stop = unsubscribe;
        else unsubscribe();
      },
      // No hourly forecast there, or not yet (Home Assistant starting): without the rain, and asked again in a minute.
      () => {
        if (card._token !== token) return;
        card._weather = undefined;
        card._retry = Date.now() + MINUTE;
      },
    );
}

export function cardLeave(card) {
  card._token = null;
  card._weather = undefined;
  card._forecast = undefined;
  card._retry = 0;
  card._stop?.();
  card._stop = undefined;
}
