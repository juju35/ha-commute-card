// Every capture of screenshots/: the stills (stills.mjs) and the GIFs (animations.mjs), each with its dark twin. The
// screenshots test reads it to flag a file of screenshots/ that no script produces any more.
import { MODES } from "./mock.mjs";

const pair = (file, extra = {}) => [
  { file, theme: "light", ...extra },
  { file: `${file}-dark`, theme: "dark", ...extra },
];

export const FULL = 480;
export const MINI = 400;
const CONFIG = { title: "To work", modes: MODES, weather: "weather.home", range: "sensor.car_range" };
export const SHOTS = [
  ...pair("card", { tag: "commute-card", config: CONFIG }),
  // Four minutes left; no bus arrives on time any more.
  ...pair("card-soon", { tag: "commute-card", config: { ...CONFIG, arrive: "08:45" } }),
  ...pair("card-list", { tag: "commute-card", config: { ...CONFIG, timeline: false } }),
  ...pair("narrow", { tag: "commute-card", config: CONFIG, width: 300 }),
  ...pair("mini-card", { tag: "commute-mini-card", config: CONFIG, width: MINI }),
  ...pair("mini-card-zoom", { tag: "commute-mini-card", config: CONFIG, clicks: [".zoom"] }),
];

export const GIFS = [
  // It will rain on the way: a cloud comes over the town.
  { name: "banner-rain", tag: "commute-mini-card", width: 480, banner: true, config: CONFIG },
];
