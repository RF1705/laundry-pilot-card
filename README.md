<p align="center"><img src="images/logo.png" width="128" height="128" alt="Laundry Pilot"></p>

# Laundry Pilot Card

[![Validate](https://github.com/RF1705/laundry-pilot-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/RF1705/laundry-pilot-card/actions/workflows/hacs.yml)
[![GitHub release](https://img.shields.io/github/v/release/RF1705/laundry-pilot-card)](https://github.com/RF1705/laundry-pilot-card/releases/latest)
[![GitHub Downloads](https://img.shields.io/github/downloads/RF1705/laundry-pilot-card/total)](https://github.com/RF1705/laundry-pilot-card/releases)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-rf1705-ffdd00?logo=buy-me-a-coffee&logoColor=000000)](https://buymeacoffee.com/rf1705)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Deutsche Anleitung](README.de.md)

A dashboard card for washing machines in Home Assistant. Pick a program, get a recommendation for what is in the drum, and follow the cycle on an animated drum.

![Recommendation, program selection and running cycle](images/overview.png)

- **Set up in the visual editor.** Choose your washing machine and the card finds its entities, whatever language your Home Assistant uses.
- **Program recommendation.** Tell the card what you are washing. It suggests a program your machine really has. This runs locally in your browser.
- **Live view.** Phase, remaining time, finish time and progress, with pause, resume and cancel.
- **English and German**, light and dark themes, reduced motion supported.

<!-- ha-marketplace:exclude-start -->
## Installation

[![Open Laundry Pilot Card in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=RF1705&repository=laundry-pilot-card&category=plugin)

### Marketplace

Until the card is listed in the catalog, add it from its link:

1. Open **Settings > Marketplace** and choose **Add from link**. In Home Assistant before 2026.11, open HACS and choose **Custom repositories**.
2. Enter `https://github.com/RF1705/laundry-pilot-card` with the type **Dashboard**.
3. Download **Laundry Pilot Card** and reload the browser.

### Manual

Download `laundry-pilot-card.js` from the [latest release](https://github.com/RF1705/laundry-pilot-card/releases/latest), copy it to `config/www/` and add `/local/laundry-pilot-card.js` as a **JavaScript module** under **Settings > Dashboards > Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

Add the card to a dashboard, search for **Laundry Pilot Card** and select your washing machine.

![Visual editor](images/editor.png)

| Option | Type | Description |
| --- | --- | --- |
| `device` | device ID | Your LocalThings washing machine. The editor fills this in. |
| `title` | text | Card title. Defaults to the device name. |
| `entities` | mapping | Replaces single entities, or sets up another machine. |
| `programs` | mapping of lists | Programs for each kind of laundry, by their raw value. YAML only. |
| `prefix` | text | Shared start of the entity IDs, such as `samsung_washer`. Only works with English entity IDs. Use `device` instead. |

### Other washing machines

Set at least the entity for the program, the machine state or the phase, in the editor or in YAML:

```yaml
type: custom:laundry-pilot-card
title: Washing machine
entities:
  cycle: select.washer_program
  running: binary_sensor.washer_running
  phase: sensor.washer_phase
  finish: sensor.washer_finish
  start: button.washer_start
```

| Role | Entity | Notes |
| --- | --- | --- |
| `cycle` | select | Program |
| `temperature`, `spin`, `rinses`, `soil` | select | Shown if available |
| `prewash`, `intensive`, `bubble` | switch | Shown if available |
| `operation` | sensor | Running: `active`, `run`, `running`, `in_use`. Paused: `pause`, `paused`. Done: `finish`, `finished`, `end`, `complete`, `done` |
| `running` | binary sensor | Alternative to `operation` |
| `phase` | sensor | Drives the animation, for example `wash`, `rinse`, `spin` |
| `finish` | sensor | Finish time as a timestamp |
| `remaining` | sensor | Remaining time in `s`, `min` or `h` |
| `progress` | sensor | 0 to 100 |
| `remote` | binary sensor | Controls are locked while it is off |
| `start`, `pause`, `resume`, `stop` | button | Shown if available |

If your machine uses other state values, put a template sensor in between.

### Choosing the recommended programs

The card knows the Samsung programs and recognises those of other machines by name. If a suggestion does not fit, list the raw values yourself. You find them in the `options` attribute of the program entity under **Developer tools > States**.

```yaml
programs:
  daily: [mixed]
  cotton: [cottons]
  wool: ["22"]
```

Categories: `daily`, `cotton`, `denim`, `sports`, `towels`, `bedding`, `outdoor`, `delicates` and `wool`. Put values such as `"01"` in quotes.

## Good to know

- A recommendation never starts the machine. You apply the program and press **Start** yourself. Always check the care labels.
- Samsung machines only accept commands while **Smart Control** is turned on at the machine.

## Support

Found a bug or is your machine missing? [Open an issue](https://github.com/RF1705/laundry-pilot-card/issues). If you like the card, you can [buy me a coffee](https://buymeacoffee.com/rf1705).

## License

[MIT](LICENSE)
