import { ICONS } from "./core.js";
import { act, disc, esc, fmt, icon, locale, tag, tr } from "./helpers.js";
import { KINDS, MINUTE, boards, clock, crosses, zoneOf } from "./model.js";

// ── What the card shows ──────────────────────────────────────────────────────
export const editorFields = () => [
  { name: 'arrive', selector: { text: {} } },
  { name: 'margin', selector: { number: { min: 0, max: 60, mode: 'box' } } },
  { name: 'car', selector: { entity: { domain: 'sensor' } } },
  { name: 'transit', selector: { entity: { domain: 'sensor' } } },
  { type: 'grid', name: '', schema: ['ride', 'walk_to_stop', 'walk_from_stop'].map((name) => ({ name, selector: { number: { min: 0, max: 240, mode: 'box' } } })) },
  { name: 'bike', selector: { entity: { domain: 'sensor' } } },
  { name: 'walk', selector: { entity: { domain: 'sensor' } } },
  { name: 'weather', selector: { entity: { domain: 'weather' } } },
  { name: 'range', selector: { entity: { domain: 'sensor' } } },
  { name: 'timeline', selector: { boolean: {} } },
];

export const nameOf = (hass, o) => o.name || [tr(hass, o.type), o.type === 'transit' ? o.line : o.type === 'park_ride' ? hass.states?.[o.parking]?.attributes?.name : ''].filter(Boolean).join(' ');
export const pictogram = (o) => o.icon?.replace(/^mdi:/, '') || KINDS[o.type][0];
export const spell = (hass, n) => (n < 60 ? `${fmt(hass, n)} min` : `${fmt(hass, Math.floor(n / 60))} h ${String(n % 60).padStart(2, '0')}`);

export function verdict(hass, m) {
  const o = m.best;
  const share = Math.max(0, Math.min(1, m.wait / 60));
  const length = 2 * Math.PI * 46;
  const day = new Intl.DateTimeFormat(locale(hass), { weekday: 'long', timeZone: zoneOf(hass) }).format(o.leave);
  const [head, big] = o.park?.full ? [spaces(hass, o.park), clock(hass, o.leave)] : m.wait <= 0 ? [o.late ? tr(hass, 'late', { n: o.late }) : tr(hass, 'arrival', { t: clock(hass, o.arrive) }), tr(hass, 'leave_now')] : m.far || m.wait >= 120 ? [m.far ? day : tr(hass, 'leave'), clock(hass, o.leave)] : [tr(hass, 'leave_in'), spell(hass, m.wait)];
  const line = m.wait > 0 && !m.far && m.wait < 120 ? `${nameOf(hass, o)} · ${clock(hass, o.leave)}` : nameOf(hass, o);
  return `<div class="tl row sb ${m.level}" style="padding:12px 14px"><div class="col"><span class="sm">${esc(head)}</span><span class="xl ctx">${esc(big)}</span><span class="nm">${esc(line)}</span></div>
    <span class="dial"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="46" fill="none" stroke="var(--trk)" stroke-width="9"/><circle cx="56" cy="56" r="46" fill="none" stroke="var(--c)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${share ? (length * share).toFixed(1) : 0} ${length.toFixed(1)}" transform="rotate(-90 56 56)"${share ? '' : ' opacity="0"'}/></svg><span class="col">${icon(pictogram(o))}<b>${esc(spell(hass, o.minutes))}</b></span></span></div>`;
}

// The timeline: its first pixel of time, its width, the height of a row.
export const LEFT = 92;
export const WIDTH = 380;
export const ROW = 46;

export function timeline(hass, m) {
  const quarter = 15 * MINUTE;
  const near = !m.far && m.wait < 180;
  const from = Math.floor(Math.min(...m.options.map((o) => o.leave - 5 * MINUTE), ...(near ? [m.now] : [])) / quarter) * quarter;
  const to = Math.ceil((Math.max(m.deadline, ...m.options.map((o) => o.arrive)) + 5 * MINUTE) / quarter) * quarter;
  const x = (ms) => +(LEFT + ((ms - from) / (to - from)) * WIDTH).toFixed(1);
  const step = [1, 2, 4, 8, 16].find((k) => (to - from) / (quarter * k) <= 6) || 32;
  const bottom = 44 + m.options.length * ROW;
  let s = '';
  for (let at = from; at <= to; at += quarter * step) s += `<path d="M${x(at)} 22V${bottom}" stroke="var(--dv)"/><text x="${Math.min(x(at), 466)}" y="14" font-size="12" fill="var(--mu)" text-anchor="middle">${esc(clock(hass, at))}</text>`;
  for (const [a, b] of m.rain) {
    const [left, right] = [Math.max(LEFT, x(a)), Math.min(LEFT + WIDTH, x(b))];
    if (right > left) s += `<rect class="wet" x="${left}" y="22" width="${(right - left).toFixed(1)}" height="${bottom - 22}"/>`;
  }
  m.options.forEach((o, i) => {
    const y = 48 + i * ROW;
    s += `<svg x="4" y="${y + 3}" width="24" height="24" viewBox="0 0 24 24"><path fill="var(--tx)" d="${ICONS[pictogram(o)] || ICONS[KINDS[o.type][0]]}"/></svg><text x="34" y="${y + 20}" font-size="13" font-weight="500" fill="var(--tx)">${esc(tr(hass, `${o.type}_s`))}</text>`;
    o.parts.forEach(([a, b, color, kind], k) => {
      const width = Math.max(2, x(b) - x(a) - 2);
      // The disc of the car park covers the end of the drive and the start of what follows.
      const hidden = o.park && a === o.parked ? 11 : 0;
      const room = width - hidden - (o.park && kind === 'drive' ? 11 : 0);
      const last = o.late && k === o.parts.length - 1;
      const long = kind ? [kind === 'ride' && boards(o) && o.line, spell(hass, Math.round((b - a) / MINUTE))].filter(Boolean).join(' · ') : String(Math.round((b - a) / MINUTE));
      const text = long.length * 7 + 6 < room ? long : long.replace(/ min$/, '');
      s += `<rect x="${x(a)}" y="${y}" width="${width.toFixed(1)}" height="30" rx="${Math.min(7, width / 2).toFixed(1)}" fill="${last ? '#a3241b' : color}"/>${room > text.length * 7 + (text === long ? 6 : 2) ? `<text x="${(x(a) + hidden + room / 2).toFixed(1)}" y="${y + 19}" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${esc(text)}</text>` : ''}`;
    });
    if (o.park) s += `<circle cx="${x(o.parked)}" cy="${y + 15}" r="11" fill="${{ ok: '#2e7d32', wa: '#8a5600', al: '#a3241b' }[o.park.level]}" stroke="var(--tl)" stroke-width="2.5"/><text x="${x(o.parked)}" y="${y + 20}" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">P</text>`;
  });
  if (m.now >= from && m.now <= to) {
    const at = x(m.now);
    const label = clock(hass, m.now);
    const width = label.length * 7 + 12;
    const left = at + width > LEFT + WIDTH || at > LEFT + width + 4 ? at - width + 1 : at - 1;
    s += `<path d="M${at} 22V${bottom}" stroke="var(--tx)" stroke-width="2"/><rect x="${left}" y="22" width="${width}" height="18" rx="4" fill="var(--tx)"/><text x="${left + width / 2}" y="35" font-size="11" font-weight="700" fill="var(--card-background-color, #fff)" text-anchor="middle">${esc(label)}</text>`;
  }
  s += `<path d="M${x(m.deadline)} 22V${bottom}" stroke="#2e8b3d" stroke-width="2.4" stroke-dasharray="5 4"/>`;
  const key = (cls, text) => `<span class="row" style="gap:5px"><i class="key ${cls}"></i>${esc(text)}</span>`;
  const legend = [key('goal', tr(hass, 'arrive')), m.options.some((o) => o.parts.some((p) => !p[3])) && key('foot', tr(hass, 'on_foot')), m.rain.some(([a, b]) => a < to && b > from) && key('wet', tr(hass, 'rain')), m.options.some((o) => o.late) && key('late', tr(hass, 'too_late'))].filter(Boolean);
  return `<div class="tl time"><svg class="line" viewBox="0 0 484 ${bottom + 4}" role="img" aria-label="${esc(m.options.map((o) => `${nameOf(hass, o)}: ${clock(hass, o.leave)} → ${clock(hass, o.arrive)}`).join(', '))}">${s}</svg><div class="row wrap sm" style="gap:6px 14px;padding-top:6px">${legend.join('')}<span class="gr"></span>${m.range ? `<span class="row" style="gap:4px">${icon('gas-station')}${esc(m.range)}</span>` : ''}</div></div>`;
}

/** What a car park has left, in words. */
export const spaces = (hass, park, short) => (park.closed ? tr(hass, 'closed') : park.full ? tr(hass, 'full') : tr(hass, park.total && !short ? 'spaces' : 'free', { n: fmt(hass, park.free), t: fmt(hass, park.total) }));

/** The gauge of a car park: six segments, one at least while a space is left; the words alone without its capacity. */
export function gauge(hass, park) {
  const on = park.full ? 0 : Math.max(1, Math.min(6, Math.round((park.free / park.total) * 6)));
  const bar = park.total ? `<span class="segs">${[1, 2, 3, 4, 5, 6].map((k) => `<i${k <= on ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
  return `<span class="row wrap ${park.level}" style="gap:0 10px;padding-top:2px">${bar}<span class="sm ctx" style="font-weight:500">${esc(spaces(hass, park))}</span></span>`;
}

export function way(hass, m, o) {
  const distance = o.distance == null ? '' : Number.isFinite(Number(o.distance)) ? `${fmt(hass, Number(o.distance), 1)} km` : String(o.distance);
  const wet = ['bike', 'walk'].includes(o.type) && crosses(m.rain, o.leave, o.arrive);
  const start = o.parts.find((p) => p[3] !== 'drive' && p[3])[0];
  const facts = [
    boards(o) && !o.estimated && `${o.type === 'park_ride' && o.line ? tr(hass, 'line_at', { l: o.line, t: clock(hass, start) }) : clock(hass, start)}${o.realtime ? ` (${tr(hass, 'realtime')})` : ''}`,
    o.estimated && tr(hass, 'estimated'),
    o.delay > 0 && tr(hass, 'delay', { n: Math.round(o.delay) }),
    hass.states?.[o.entity]?.attributes?.route,
    distance,
    o.traffic > 0 && tr(hass, 'traffic', { n: o.traffic }),
    wet && tr(hass, 'rain_way'),
    o.late > 0 && tr(hass, 'late', { n: o.late }),
  ];
  const level = o.late || o.park?.full ? 'al' : o === m.best ? (m.level === 'al' ? 'al' : m.level) : KINDS[o.type][2];
  return `<button class="tl row ${level}${o === m.best ? ' tlo' : ''}" ${act('more', (o.park && o.parking) || o.entity || '')}>${disc(pictogram(o), level)}<span class="col gr"><span class="nm">${esc(nameOf(hass, o))}</span><span class="sm">${esc(facts.filter(Boolean).join(' · '))}</span>${o.park ? gauge(hass, o.park) : ''}</span><span class="col" style="align-items:flex-end;flex:none"><span class="hour">${esc(clock(hass, o.leave))}</span><span class="sm">${esc(tr(hass, 'arrival', { t: clock(hass, o.arrive) }))}</span></span></button>`;
}

export function cardBody(hass, m, config) {
  if (!m.best) return `<div class="bod"><div class="hint">${esc(tr(hass, 'no_data'))}</div></div>`;
  return `<div class="bod">${verdict(hass, m)}${config.timeline === false ? '' : timeline(hass, m)}${m.options.map((o) => way(hass, m, o)).join('')}${m.missing.map((o) => `<div class="tl row">${disc(pictogram(o))}<span class="nm gr">${esc(nameOf(hass, o))}</span>${tag(tr(hass, 'no_data'))}</div>`).join('')}</div>`;
}

export function miniBody(hass, m) {
  if (!m.best) return '';
  const first = Math.min(...m.options.map((o) => o.leave));
  const rain = m.rain.find(([a, b]) => a < m.deadline && b > first);
  const wet = rain ? tag(rain[0] <= first ? tr(hass, 'rain') : tr(hass, 'rain_at', { t: clock(hass, rain[0]) }), 'in') : '';
  return `<div class="mi wrap" style="gap:4px 14px">${m.options.map((o) => `<span class="row nm ${o.late || o.park?.full ? 'al' : KINDS[o.type][2]}" style="gap:6px"><span class="ctx row">${icon(pictogram(o))}</span><span${o.late ? ' class="ctx"' : ''}>${esc(clock(hass, o.leave))}</span>${o.park ? tag(spaces(hass, o.park, true), o.park.level) : ''}</span>`).join('')}<span class="gr"></span>${wet}</div>`;
}

export function cardAct() {}
