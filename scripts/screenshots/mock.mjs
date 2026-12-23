// Mock home for the screenshots and the tests: a commute on a fixed clock (NOW), 8:03 in the home's time zone.
export const NOW = Date.parse("2026-12-16T08:03:00+01:00");
const at = (hour, minute) => new Date(Date.parse("2026-12-16T00:00:00+01:00") + (hour * 60 + minute) * 60000).toISOString();

export const MODES = [
  { type: "car", entity: "sensor.home_to_work", typical: 27 },
  { type: "transit", entity: "sensor.old_mill_stop", line: "C4", walk_before: 5, ride: 28, walk_after: 9 },
  { type: "bike", entity: "sensor.home_to_work_bike" },
];

export const mockHass = ({ dark = false, dry = false } = {}) => {
  const duration = { device_class: "duration", unit_of_measurement: "min" };
  const departure = (hour, minute, more = {}) => ({ line: "C4", departure: at(hour, minute), realtime: true, delay: 0, ...more });
  const states = {
    "sensor.home_to_work": { state: "33", attributes: { ...duration, route: "Eastern ring road", distance: 9.6 } },
    "sensor.home_to_work_bike": { state: "31", attributes: { ...duration, distance: 7.8 } },
    "sensor.old_mill_stop": { state: at(8, 5), attributes: { departures: [departure(8, 5), departure(8, 15, { delay: 2 }), departure(8, 25), departure(8, 36, { realtime: false })] } },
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
