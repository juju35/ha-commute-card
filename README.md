# ha-commute-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-commute-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-commute-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-commute-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-commute-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-commute-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-commute-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-commute-card)](https://github.com/juju35/ha-commute-card/releases/latest)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/juju35/vehicle-images/badge)](https://www.jsdelivr.com/package/gh/juju35/vehicle-images)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-commute-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/icon.svg" alt="Commute Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-commute-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.waze.com"><img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/waze.png" alt="Waze" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.google.com/maps"><img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/google_maps.png" alt="Google Maps" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.here.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/here-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/here.png" alt="HERE" height="48"></picture></a>&nbsp;&nbsp;
  <a href="https://github.com/juju35/ha-public-transport"><img src="https://raw.githubusercontent.com/juju35/ha-public-transport/main/custom_components/public_transport/brand/icon.png" alt="Public Transport" height="48"></a>
</p>

**When should I leave?** A card for Home Assistant that answers it in one line: it takes the time you have to be there, the traffic, the next departures and the rain, and counts down to the moment to go, by car, public transport, bike or on foot.

It reads the travel time sensors and the departures you already have in Home Assistant: nothing to install besides the card.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-commute-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Commute](#commute) | `custom:commute-card` | The countdown, a timeline of every way to go against the time of arrival, then each of them with its details. |
| [Commute mini](#commute-mini) | `custom:commute-mini-card` | When to leave on the banner, the time of each way to go under it, with a zoom to the full card. |

| Card | Mini card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card.png" alt="19 minutes left, by car" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card.png" alt="Mini card" width="400"> |

## Features

- **The first way that arrives on time**, in the order you like them: car, public transport, bike or on foot
- **The time to arrive** is fixed, or read from an entity: a time helper, an alarm, the next event of a calendar
- Visual editor for both cards, 22 languages

### Commute

- **« Leave in 19 min »**: a countdown in blue, amber under 10 minutes, red when it is time to go
- **Timeline**: every way to go on the same scale (on a card of 340 px or more), with the walks, the hours of rain, the time it is and the time to arrive; what arrives too late is in red
- **Car, bike, on foot**: from any travel time sensor, with the route, the distance and the extra minutes of traffic
- **Public transport**: the last departure that arrives on time, in real time when the integration knows it, with its delay and the walks at both ends
- **Park and ride**: the drive to the car park, its free spaces with a gauge, then the metro or the bus; full or closed, the card turns to the next way
- **Rain**: from the hourly forecast of your weather entity, in the timeline and on the ways where you would get wet
- The range of the car, and a tap on a way to go for its sensor
- Illustrated header, by day or by night with a dark theme, where it rains when it will rain on you; `prefers-reduced-motion` honoured

### Commute mini

- When to leave on the banner, and the time of each way to go under it
- A button opens the full card

## Supported integrations

| Integration | What the card uses |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/waze.png" alt="" width="16"> [Waze Travel Time](https://www.home-assistant.io/integrations/waze_travel_time/) | The travel time, the route and the distance |
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/google_maps.png" alt="" width="16"> [Google Maps Travel Time](https://www.home-assistant.io/integrations/google_travel_time/) | The travel time and the distance |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/here-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/images/here.png" alt="" width="16"></picture> [HERE Travel Time](https://www.home-assistant.io/integrations/here_travel_time/) | The travel time |
| <img src="https://raw.githubusercontent.com/juju35/ha-public-transport/main/custom_components/public_transport/brand/icon.png" alt="" width="16"> [Public Transport](https://github.com/juju35/ha-public-transport) | The next departures of a stop or of a line, in real time, and the free spaces of a park and ride |
| [Weather](https://www.home-assistant.io/integrations/weather/) | The hourly forecast of any weather entity, for the rain |

Any other sensor works too: a **duration** for a travel time; for departures, a time in the state, or a list in the `departures` or `next_departures` attribute; for a car park, the number of free spaces, with its `capacity` attribute for the gauge.

## Prerequisites

- Home Assistant 2025.8 or later
- At least one travel time sensor, or one of departures

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-commute-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-commute-card` — Category: **Dashboard** (Lovelace)
3. Open **Commute Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-commute-card/commute-card.js`); the single file provides both cards.

### Manual

1. Download `commute-card.js` and the `commute-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-commute-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/commute-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| Commute | `custom:commute-card` |
| Commute mini | `custom:commute-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **Commute**. The ways to go, the time to arrive, the weather and the range are chosen there; only the detailed list `modes` is set in YAML. The mini card's editor has the same options, used by its opened view.

### Minimal

```yaml
type: custom:commute-card
arrive: "09:00"
car: sensor.home_to_work
```

```yaml
type: custom:commute-mini-card
arrive: "09:00"
car: sensor.home_to_work
```

### Full options

```yaml
type: custom:commute-card
title: To work
arrive: input_datetime.work_start
margin: 5
modes:
  - type: car
    entity: sensor.home_to_work
    typical: 27
  - type: transit
    entity: sensor.my_stop
    line: C4
    walk_before: 5
    ride: 28
    walk_after: 9
  - type: bike
    duration: 31
weather: weather.home
range: sensor.car_range
timeline: true
illustration_theme: auto
```

### Ways to go (`modes`)

| Key | Description |
|---|---|
| `type` | `car`, `transit`, `park_ride`, `bike` or `walk` |
| `entity` | The travel time sensor, or the one of the departures for `transit` and `park_ride` |
| `duration` | Minutes, or a sensor, instead of a travel time sensor |
| `ride` | `transit`, `park_ride`: minutes on board, or a sensor |
| `car` | `park_ride`: minutes by car to the car park, or a travel time sensor |
| `parking` | `park_ride`: the sensor of the free spaces |
| `line` | `transit`, `park_ride`: only this line, when the sensor has several |
| `walk_before`, `walk_after` | Minutes on foot before and after (to the stop, from the car park), or a sensor |
| `typical` | Minutes without traffic: the difference is shown (`park_ride`: of the drive) |
| `name`, `icon`, `color` | A name, an `mdi:` icon and a `#rrggbb` colour of your own |

The first way that arrives on time is the one the card counts down to: put your favourite first.

#### Park and ride

```yaml
modes:
  - type: park_ride
    car: sensor.home_to_north_gate
    parking: sensor.star_bikes_and_p_r_free_spaces_at_north_gate
    entity: sensor.star_north_gate_next_departure
    walk_before: 4
    ride: 14
    walk_after: 6
  - type: car
    entity: sensor.home_to_work
```

The gauge is green, amber under 10 % of free spaces (under 10 spaces without a `capacity`), red when the car park is full. Full or closed, the way goes last and the card counts down to the next one, until three spaces are free again: one car that leaves is not enough to change its mind. The spaces are those free **now**, not when you get there: they are only looked at in the hour before leaving. When the sensor has no data, the way stays, without its gauge.

### Options reference

| Option | Card | Type | Default | Description |
|---|---|---|---|---|
| `arrive` | both | string | `09:00` | When to be there: `HH:MM`, or an entity (`input_datetime`, a timestamp `sensor`, a `calendar`) |
| `margin` | both | number | `5` | Minutes to be early |
| `car` | both | string | the first travel time found | Travel time sensor of the car |
| `transit` | both | string | — | Sensor of the departures at your stop |
| `ride` | both | number | — | Minutes on board; needed with `transit` |
| `walk_to_stop` | both | number | `0` | Minutes from home to the stop |
| `walk_from_stop` | both | number | `0` | Minutes from the last stop to where you go |
| `bike` | both | string | — | Travel time sensor by bike |
| `walk` | both | string | — | Travel time sensor on foot |
| `modes` | both | list | — | **YAML only.** The ways to go in detail, in your order of preference; replaces the seven options above (see [Ways to go](#ways-to-go-modes)) |
| `weather` | both | string | — | Weather entity with an hourly forecast, for the rain |
| `range` | both | string | — | Sensor shown under the timeline: the range of the car |
| `timeline` | both | boolean | `true` | The timeline |
| `title` | both | string | `Commute`, translated | Title of the header |
| `illustration_theme` | both | string | `auto` | `auto` (night with a dark theme), `day` or `night` |
| `animations` | both | boolean | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `model` | both | string | — | The car parked in the header: a [car of the catalogue](#a-car-of-the-catalogue) (`car` is the travel time by car) |
| `paint` | both | string | the drawing's own | The paint of that car, a hex colour (`"#335688"`) |

"Both": the mini card uses the option in its opened view, and its visual editor offers it too.

### A car of the catalogue

The car parked in the header can be yours: one of the 456 cars of [juju35/vehicle-images](https://github.com/juju35/vehicle-images), in a factory paint or any other colour.

[Browse the catalogue](https://juju35.github.io/vehicle-images/) for its id and its paints, or [ask for a missing model](https://github.com/juju35/vehicle-images/issues/new?template=model_request.yml). The visual editor has it under the options, with a search, the brands and the paints.

```yaml
type: custom:commute-card
car: sensor.home_to_work    # the travel time by car, as before
model: renault-espace       # the car of the picture
paint: "#335688"            # optional: the drawing's own paint by default
```

The drawings are served by [jsDelivr](https://www.jsdelivr.com): the card loads the one it shows, the browser then keeps it. Without internet access the card draws its own car instead. A card without a chosen car never contacts jsDelivr.

## Screenshots

19 minutes left, by car:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card.png" alt="19 minutes left, by car" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-dark.png" alt="19 minutes left, by car, dark" width="400"> |

Time to leave, the bus is already too late:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-soon.png" alt="Time to leave, the bus is already too late" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-soon-dark.png" alt="Time to leave, the bus is already too late, dark" width="400"> |

Without the timeline (`timeline: false`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-list.png" alt="Without the timeline (`timeline: false`)" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-list-dark.png" alt="Without the timeline (`timeline: false`), dark" width="400"> |

On a narrow column:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/narrow.png" alt="On a narrow column" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/narrow-dark.png" alt="On a narrow column, dark" width="280"> |

Park and ride, with its free spaces:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-park-ride.png" alt="Park and ride, with its free spaces" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-park-ride-dark.png" alt="Park and ride, with its free spaces, dark" width="400"> |

The car park is full: the car instead:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-park-ride-full.png" alt="The car park is full: the car instead" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-park-ride-full-dark.png" alt="The car park is full: the car instead, dark" width="400"> |

**A car of the catalogue** (`model`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-catalogue.png" alt="A car of the catalogue in the header" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/card-catalogue-dark.png" alt="A car of the catalogue in the header, dark" width="400"> |

### Mini card

Mini card:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card.png" alt="Mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card-dark.png" alt="Mini card, dark" width="400"> |

Mini card opened:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card-zoom.png" alt="Mini card opened" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card-zoom-dark.png" alt="Mini card opened, dark" width="400"> |

Mini card with a park and ride:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card-park-ride.png" alt="Mini card with a park and ride" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/mini-card-park-ride-dark.png" alt="Mini card with a park and ride, dark" width="400"> |

### Animations

Rain on the way:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/banner-rain.gif" alt="Rain on the way" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-commute-card/main/screenshots/banner-rain-dark.gif" alt="Rain on the way, dark" width="400"> |

With `prefers-reduced-motion`, everything stays still.

## How it works

- The card counts back from the time to arrive, less the margin. A travel time is the one **now**: it moves with the traffic until you leave
- Past the time to arrive by half an hour, the card turns to the next day
- **Departures**: the last one that arrives on time is chosen. When the timetable known stops too early (the evening before), the time is estimated, and says so
- When no way arrives on time, the card shows the one that arrives first and how late it is
- Times are those of the home, whatever the clock of the device that shows them
- The names of the integrations belong to their owners; this project is not affiliated with any of them. The places and lines of the screenshots are fictional.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/commute-card.js and stamps the version of package.json
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests, and the browser layout tests (Chromium through Playwright)
npm run screenshots  # renders the cards with mock data (scripts/screenshots/mock.mjs) into screenshots/, and the animation GIFs (needs ffmpeg)
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from. The **Screenshots** workflow renders the captures again on every pull request that changes the sources and commits them to its branch.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-commute-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `commute-card.js` and its translation files

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-commute-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
