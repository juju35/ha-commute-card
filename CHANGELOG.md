# Changelog

## 1.3.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.0 - 2026-12-28

### Features
- **Header**: the car of the picture can be yours, one of the 456 cars of the catalogue, in a factory paint or any other colour, picked in the visual editor (search, brands, paints) or in YAML (`model` and `paint`). The drawings are served by jsDelivr and loaded only when a car is chosen; without a choice nothing changes.

## 1.1.2 - 2026-12-27

### Fixes
- **Header**: the car of the picture is a new, more detailed green one.
- **Header**: the whole picture is redrawn with more detail, by day and by night: the house, a bus and its stop, a cyclist, the station and the town. When it will rain on the way, the clouds, the drops and the puddles come with it.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.1.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.
- The keyboard focus stays on its button when the card is drawn again.

## 1.1.0 - 2026-12-24

### Features

- **Park and ride** (`type: park_ride` in `modes`): the drive to the car park, then the metro or the bus, on the timeline and in the list. A gauge shows the free spaces: green, amber under 10 %, red when full. Full or closed, the card turns to the next way.
- Mini card: the free spaces of the park and ride next to its time.
- Timeline: a part too short for « 14 min » shows « 14 » instead of nothing.

## 1.0.0 - 2026-12-23

### Features

- **Commute Card** (`custom:commute-card`): when to leave to be on time, by car, public transport, bike or on foot, from the travel times and the departures of Home Assistant.
- Timeline of every way to go, with the walks, the rain, the time it is and the time to arrive.
- Time to arrive fixed or read from an entity: a time helper, a timestamp, a calendar.
- Departures in real time, with the walks at both ends; the extra minutes of traffic; the range of the car.
- **Commute Mini Card** (`custom:commute-mini-card`), with a zoom to the full card.
- Visual editors, illustrated header where it rains when it will rain on you, night with a dark theme, 22 languages each loaded on demand.
