// Mock home for the screenshots and the tests: a commute on a fixed clock (NOW), 8:03 in the home's time zone.
export const NOW = Date.parse("2026-12-16T08:03:00+01:00");
const at = (hour, minute) => new Date(Date.parse("2026-12-16T00:00:00+01:00") + (hour * 60 + minute) * 60000).toISOString();

export const MODES = [
  { type: "car", entity: "sensor.home_to_work", typical: 27 },
  { type: "transit", entity: "sensor.old_mill_stop", line: "C4", walk_before: 5, ride: 28, walk_after: 9 },
  { type: "bike", entity: "sensor.home_to_work_bike" },
];

export const PARK_RIDE = { type: "park_ride", car: "sensor.home_to_north_gate", parking: "sensor.north_gate_spaces", entity: "sensor.north_gate_metro", walk_before: 4, ride: 14, walk_after: 6 };

export const mockHass = ({ dark = false, dry = false, spaces = 142 } = {}) => {
  const duration = { device_class: "duration", unit_of_measurement: "min" };
  const departure = (hour, minute, more = {}) => ({ line: "C4", departure: at(hour, minute), realtime: true, delay: 0, ...more });
  const states = {
    "sensor.home_to_work": { state: "33", attributes: { ...duration, route: "Eastern ring road", distance: 9.6 } },
    "sensor.home_to_work_bike": { state: "31", attributes: { ...duration, distance: 7.8 } },
    "sensor.old_mill_stop": { state: at(8, 5), attributes: { departures: [departure(8, 5), departure(8, 15, { delay: 2 }), departure(8, 25), departure(8, 36, { realtime: false })] } },
    "sensor.home_to_north_gate": { state: "12", attributes: duration },
    "sensor.north_gate_spaces": { state: String(spaces), attributes: { name: "North Gate", capacity: 300, open: true } },
    "sensor.north_gate_metro": { state: at(8, 5), attributes: { departures: [8 * 60 + 5, 8 * 60 + 25, 8 * 60 + 29, 8 * 60 + 33, 8 * 60 + 37, 8 * 60 + 41].map((minute) => departure(0, minute, { line: "A" })) } },
    "sensor.car_range": { state: "312", attributes: { unit_of_measurement: "km" } },
    "weather.home": { state: "cloudy", attributes: {} },
  };
  for (const [id, state] of Object.entries(states)) state.entity_id = id;
  const rain = { 9: 0, 8: 1.2 };
  return {
    language: "en",
    locale: { language: "en", time_format: "24" },
    themes: { darkMode: dark },
    config: { time_zone: "Europe/Paris" },
    devices: {},
    entities: { "sensor.home_to_work": { entity_id: "sensor.home_to_work", platform: "waze_travel_time" } },
    states,
    formatEntityState: (st) => [st.state, st.attributes.unit_of_measurement].filter(Boolean).join(" "),
    connection: {
      subscribeMessage: async (cb) => {
        cb({ type: "hourly", forecast: [7, 8, 9, 10].map((hour) => ({ datetime: at(hour, 0), precipitation: dry ? 0 : (rain[hour] ?? 0) })) });
        return () => {};
      },
    },
  };
};
